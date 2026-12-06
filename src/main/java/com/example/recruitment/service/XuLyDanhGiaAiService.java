package com.example.recruitment.service;

import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import com.example.recruitment.model.DanhGiaAi;
import com.example.recruitment.repository.DanhGiaAiRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
public class XuLyDanhGiaAiService {

    private final DanhGiaAiRepository danhGiaRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;
    private final TransactionTemplate transaction;

    public XuLyDanhGiaAiService(
            DanhGiaAiRepository danhGiaRepository,
            GeminiService geminiService,
            ObjectMapper objectMapper,
            PlatformTransactionManager transactionManager) {

        this.danhGiaRepository = danhGiaRepository;
        this.geminiService = geminiService;
        this.objectMapper = objectMapper;
        this.transaction = new TransactionTemplate(transactionManager);
    }

    public KetQuaDanhGiaAiResponse xuLy(
            Long id,
            String idNguoiDung,
            boolean laQuanTri) {

        // Nhan xu ly trong transaction ngan.
        String dauVao = transaction.execute(status -> {
            DanhGiaAi danhGia = danhGiaRepository.timDeXuLy(id)
                    .orElseThrow(() -> new RuntimeException(
                            "Khong tim thay yeu cau AI"));

            Long idHienTai = Long.valueOf(idNguoiDung);

            Long idPhuTrach = danhGia.getHoSoUngTuyen()
                    .getTinTuyenDung()
                    .getNhanVienTuyenDung()
                    .getIdNguoiDung();

            if (!laQuanTri && !idHienTai.equals(idPhuTrach)) {
                throw new AccessDeniedException(
                        "Ban khong phu trach tin tuyen dung nay");
            }

            if (danhGia.getTrangThai() != DanhGiaAi.TrangThai.CHO_XU_LY
                    && danhGia.getTrangThai() != DanhGiaAi.TrangThai.THAT_BAI) {
                throw new RuntimeException(
                        "Yeu cau da xu ly hoac dang duoc xu ly");
            }

            danhGia.setTrangThai(DanhGiaAi.TrangThai.DANG_XU_LY);
            danhGia.setTenMoHinh(geminiService.getTenMoHinh());
            danhGia.setThongBaoLoi(null);
            danhGia.setNgayHoanThanh(null);

            return danhGia.getBanChupDauVao();
        });

        // Goi Gemini ngoai transaction, khong giu khoa database.
        JsonNode ketQua;

        try {
            String vanBan = geminiService.danhGia(dauVao);

            // Xu ly truong hop mo hinh van boc JSON trong Markdown.
            vanBan = vanBan.trim();
            if (vanBan.startsWith("```")) {
                vanBan = vanBan
                        .replaceFirst("^```[a-zA-Z]*\\s*", "")
                        .replaceFirst("\\s*```$", "")
                        .trim();
            }

            ketQua = objectMapper.readTree(vanBan);
            kiemTraKetQua(ketQua);

        } catch (Exception e) {
            return transaction.execute(status -> {
                DanhGiaAi danhGia = timTheoId(id);

                danhGia.setTrangThai(DanhGiaAi.TrangThai.THAT_BAI);
                danhGia.setThongBaoLoi(
                        e.getMessage() == null
                                ? "Xu ly Gemini that bai"
                                : e.getMessage());

                danhGiaRepository.save(danhGia);
                return chuyenResponse(danhGia);
            });
        }

        // Chi luu diem khi ket qua da qua kiem tra.
        return transaction.execute(status -> {
            DanhGiaAi danhGia = timTheoId(id);

            danhGia.setDiemPhuHop(
                    ketQua.get("diemPhuHop").decimalValue()
                            .setScale(2, RoundingMode.HALF_UP));

            danhGia.setDiemPhuHopChiTiet(
                    ketQua.get("diemPhuHopChiTiet").asText());

            danhGia.setDiemConThieu(
                    ketQua.get("diemConThieu").asText());

            danhGia.setDuLieuKetQua(ketQua.toString());
            danhGia.setTrangThai(DanhGiaAi.TrangThai.HOAN_THANH);
            danhGia.setThongBaoLoi(null);
            danhGia.setNgayHoanThanh(LocalDateTime.now());

            danhGiaRepository.save(danhGia);
            return chuyenResponse(danhGia);
        });
    }

    private void kiemTraKetQua(JsonNode ketQua) {
        if (ketQua == null || !ketQua.isObject()) {
            throw new RuntimeException(
                    "Gemini khong tra ve JSON object hop le");
        }

        JsonNode diem = ketQua.get("diemPhuHop");

        if (diem == null || !diem.isNumber()) {
            throw new RuntimeException(
                    "Ket qua AI thieu diemPhuHop dang so");
        }

        BigDecimal giaTri = diem.decimalValue();

        if (giaTri.compareTo(BigDecimal.ZERO) < 0
                || giaTri.compareTo(new BigDecimal("100")) > 0) {
            throw new RuntimeException(
                    "Diem AI phai nam trong khoang 0 den 100");
        }

        for (String truong : new String[] {
                "diemPhuHopChiTiet", "diemConThieu", "tomTat" }) {

            JsonNode noiDung = ketQua.get(truong);

            if (noiDung == null || !noiDung.isTextual()
                    || noiDung.asText().isBlank()) {
                throw new RuntimeException(
                        "Ket qua AI thieu noi dung: " + truong);
            }
        }
    }

    private DanhGiaAi timTheoId(Long id) {
        return danhGiaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Khong tim thay yeu cau AI"));
    }

    private KetQuaDanhGiaAiResponse chuyenResponse(DanhGiaAi danhGia) {
        return new KetQuaDanhGiaAiResponse(
                danhGia.getIdDanhGiaAi(),
                danhGia.getHoSoUngTuyen().getIdHoSoUngTuyen(),
                danhGia.getTrangThai(),
                danhGia.getDiemPhuHop(),
                danhGia.getDiemPhuHopChiTiet(),
                danhGia.getDiemConThieu(),
                danhGia.getThongBaoLoi(),
                danhGia.getNgayHoanThanh());
    }

    @Transactional(readOnly = true)
    public KetQuaDanhGiaAiResponse layKetQua(
            Long id,
            String idNguoiDung,
            boolean laQuanTri) {

        DanhGiaAi danhGia = timTheoId(id);

        Long idHienTai = Long.valueOf(idNguoiDung);

        Long idPhuTrach = danhGia.getHoSoUngTuyen()
                .getTinTuyenDung()
                .getNhanVienTuyenDung()
                .getIdNguoiDung();

        if (!laQuanTri && !idHienTai.equals(idPhuTrach)) {
            throw new AccessDeniedException(
                    "Ban khong co quyen xem ket qua AI nay");
        }

        return chuyenResponse(danhGia);
    }
}