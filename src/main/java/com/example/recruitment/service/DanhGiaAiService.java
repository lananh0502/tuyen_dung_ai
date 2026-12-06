package com.example.recruitment.service;

import com.example.recruitment.dto.DanhGiaAiResponse;
import com.example.recruitment.dto.TaoDanhGiaAiRequest;
import com.example.recruitment.model.DanhGiaAi;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.repository.DanhGiaAiRepository;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class DanhGiaAiService {

    private final DanhGiaAiRepository danhGiaRepository;
    private final HoSoUngTuyenRepository hoSoRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final ObjectMapper objectMapper;

    public DanhGiaAiService(
            DanhGiaAiRepository danhGiaRepository,
            HoSoUngTuyenRepository hoSoRepository,
            NguoiDungRepository nguoiDungRepository,
            ObjectMapper objectMapper) {

        this.danhGiaRepository = danhGiaRepository;
        this.hoSoRepository = hoSoRepository;
        this.nguoiDungRepository = nguoiDungRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public DanhGiaAiResponse taoYeuCau(
            TaoDanhGiaAiRequest request,
            String idNguoiDung,
            boolean laQuanTri) {

        Long idNguoiYeuCau = Long.valueOf(idNguoiDung);

        HoSoUngTuyen hoSo = hoSoRepository
                .findById(request.idHoSoUngTuyen())
                .orElseThrow(() -> new RuntimeException(
                        "Khong tim thay ho so ung tuyen"));

        Long idNguoiPhuTrach = hoSo.getTinTuyenDung()
                .getNhanVienTuyenDung()
                .getIdNguoiDung();

        if (!laQuanTri && !idNguoiYeuCau.equals(idNguoiPhuTrach)) {
            throw new AccessDeniedException(
                    "Ban khong phu trach tin tuyen dung nay");
        }

        String noiDungCv = hoSo.getCv().getNoiDungTrichXuat();

        if (noiDungCv == null || noiDungCv.isBlank()) {
            throw new RuntimeException(
                    "CV chua co noi dung trich xuat");
        }

        String banChupTin = hoSo.getBanChupTinTuyenDung();

        if (banChupTin == null || banChupTin.isBlank()) {
            throw new RuntimeException(
                    "Ho so chua co ban chup tin tuyen dung");
        }

        NguoiDung nguoiYeuCau = nguoiDungRepository
                .findById(idNguoiYeuCau)
                .orElseThrow(() -> new RuntimeException(
                        "Khong tim thay nguoi yeu cau"));

        Map<String, Object> dauVao = new LinkedHashMap<>();
        dauVao.put("idHoSoUngTuyen", hoSo.getIdHoSoUngTuyen());
        dauVao.put("idCv", hoSo.getCv().getIdCv());
        dauVao.put("noiDungCv", noiDungCv);

        String jsonDauVao;

        try {
            dauVao.put(
                    "tinTuyenDung",
                    objectMapper.readTree(banChupTin));

            jsonDauVao = objectMapper.writeValueAsString(dauVao);
        } catch (JsonProcessingException e) {
            throw new RuntimeException(
                    "Khong the tao ban chup dau vao AI", e);
        }

        DanhGiaAi danhGia = new DanhGiaAi();
        danhGia.setHoSoUngTuyen(hoSo);
        danhGia.setNguoiYeuCau(nguoiYeuCau);
        danhGia.setTrangThai(DanhGiaAi.TrangThai.CHO_XU_LY);
        danhGia.setBanChupDauVao(jsonDauVao);
        danhGia.setPhienBanCauLenh("v1");

        DanhGiaAi daLuu = danhGiaRepository.save(danhGia);

        return new DanhGiaAiResponse(
                daLuu.getIdDanhGiaAi(),
                hoSo.getIdHoSoUngTuyen(),
                daLuu.getTrangThai(),
                daLuu.getNgayTao());
    }

    @Transactional(readOnly = true)
    public List<KetQuaDanhGiaAiResponse> layTheoHoSo(
            Long idHoSo,
            String idNguoiDung,
            boolean laQuanTri) {

        HoSoUngTuyen hoSo = hoSoRepository.findById(idHoSo)
                .orElseThrow(() -> new RuntimeException(
                        "Khong tim thay ho so ung tuyen"));

        Long idHienTai = Long.valueOf(idNguoiDung);

        Long idPhuTrach = hoSo.getTinTuyenDung()
                .getNhanVienTuyenDung()
                .getIdNguoiDung();

        if (!laQuanTri && !idHienTai.equals(idPhuTrach)) {
            throw new AccessDeniedException(
                    "Ban khong co quyen xem danh gia AI cua ho so nay");
        }

        return danhGiaRepository
                .findByHoSoUngTuyenIdHoSoUngTuyenOrderByNgayTaoDesc(idHoSo)
                .stream()
                .map(danhGia -> new KetQuaDanhGiaAiResponse(
                        danhGia.getIdDanhGiaAi(),
                        idHoSo,
                        danhGia.getTrangThai(),
                        danhGia.getDiemPhuHop(),
                        danhGia.getDiemPhuHopChiTiet(),
                        danhGia.getDiemConThieu(),
                        danhGia.getThongBaoLoi(),
                        danhGia.getNgayHoanThanh()))
                .toList();
    }
}