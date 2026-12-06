package com.example.recruitment.service;

import com.example.recruitment.dto.DanhGiaPhongVanResponse;
import com.example.recruitment.dto.TaoDanhGiaPhongVanRequest;
import com.example.recruitment.model.DanhGiaPhongVan;
import com.example.recruitment.model.LichPhongVan;
import com.example.recruitment.repository.DanhGiaPhongVanRepository;
import com.example.recruitment.repository.LichPhongVanRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import java.util.List;
import com.example.recruitment.dto.CongBoKetQuaRequest;
import com.example.recruitment.dto.KetQuaPhongVanUngVienResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;

@Service
public class DanhGiaPhongVanService {
        private final HoSoUngTuyenRepository hoSoRepository;
        private final DanhGiaPhongVanRepository danhGiaRepository;
        private final LichPhongVanRepository lichRepository;

        public DanhGiaPhongVanService(
                        DanhGiaPhongVanRepository danhGiaRepository,
                        LichPhongVanRepository lichRepository,
                        HoSoUngTuyenRepository hoSoRepository) {

                this.danhGiaRepository = danhGiaRepository;
                this.lichRepository = lichRepository;
                this.hoSoRepository = hoSoRepository;
        }

        @Transactional
        public DanhGiaPhongVanResponse taoDanhGia(
                        TaoDanhGiaPhongVanRequest request,
                        String idNguoiDung) {

                Long idNguoiDanhGia = Long.valueOf(idNguoiDung);

                LichPhongVan lich = lichRepository
                                .findById(request.idLichPhongVan())
                                .orElseThrow(() -> new RuntimeException(
                                                "Khong tim thay lich phong van"));

                if (!lich.getNguoiPhongVan().getIdNguoiDung()
                                .equals(idNguoiDanhGia)) {

                        throw new AccessDeniedException(
                                        "Ban khong duoc phan cong phong van lich nay");
                }

                if (lich.getTrangThai() != LichPhongVan.TrangThai.HOAN_THANH) {

                        throw new RuntimeException(
                                        "Chi duoc danh gia lich da HOAN_THANH");
                }

                boolean daDanhGia = danhGiaRepository
                                .existsByLichPhongVanIdLichPhongVanAndNguoiDanhGiaIdNguoiDung(
                                                lich.getIdLichPhongVan(),
                                                idNguoiDanhGia);

                if (daDanhGia) {
                        throw new RuntimeException(
                                        "Ban da danh gia lich phong van nay");
                }

                DanhGiaPhongVan danhGia = new DanhGiaPhongVan();
                danhGia.setLichPhongVan(lich);
                danhGia.setNguoiDanhGia(lich.getNguoiPhongVan());
                danhGia.setDiemChuyenMon(request.diemChuyenMon());
                danhGia.setDiemGiaoTiep(request.diemGiaoTiep());
                danhGia.setDiemThaiDo(request.diemThaiDo());
                danhGia.setNhanXet(request.nhanXet().trim());
                danhGia.setKetLuan(request.ketLuan());

                DanhGiaPhongVan daLuu = danhGiaRepository.save(danhGia);

                return chuyenResponse(daLuu);
        }

        @Transactional(readOnly = true)
        public List<DanhGiaPhongVanResponse> layTheoHoSo(
                        Long idHoSo,
                        String idNguoiDung,
                        boolean laQuanTri) {

                Long idNguoiHienTai = Long.valueOf(idNguoiDung);

                HoSoUngTuyen hoSo = hoSoRepository.findById(idHoSo)
                                .orElseThrow(() -> new RuntimeException(
                                                "Khong tim thay ho so ung tuyen"));

                Long idNguoiPhuTrach = hoSo.getTinTuyenDung()
                                .getNhanVienTuyenDung()
                                .getIdNguoiDung();

                List<DanhGiaPhongVan> danhSach;

                if (laQuanTri || idNguoiHienTai.equals(idNguoiPhuTrach)) {
                        danhSach = danhGiaRepository
                                        .findByLichPhongVanHoSoUngTuyenIdHoSoUngTuyenOrderByNgayTaoDesc(
                                                        idHoSo);
                } else {
                        danhSach = danhGiaRepository
                                        .findByLichPhongVanHoSoUngTuyenIdHoSoUngTuyenAndNguoiDanhGiaIdNguoiDungOrderByNgayTaoDesc(
                                                        idHoSo,
                                                        idNguoiHienTai);

                        if (danhSach.isEmpty()) {
                                throw new AccessDeniedException(
                                                "Ban khong co quyen xem danh gia cua ho so nay");
                        }
                }

                return danhSach.stream()
                                .map(this::chuyenResponse)
                                .toList();
        }

        @Transactional
        public DanhGiaPhongVanResponse congBoKetQua(
                        Long idDanhGia,
                        CongBoKetQuaRequest request,
                        String idNguoiDung,
                        boolean laQuanTri) {

                Long idHienTai = Long.valueOf(idNguoiDung);

                DanhGiaPhongVan danhGia = danhGiaRepository
                                .timDeCongBo(idDanhGia)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Khong tim thay danh gia phong van"));

                LichPhongVan lich = danhGia.getLichPhongVan();

                Long idNhanVienPhuTrach = lich.getHoSoUngTuyen()
                                .getTinTuyenDung()
                                .getNhanVienTuyenDung()
                                .getIdNguoiDung();

                if (!laQuanTri && !idHienTai.equals(idNhanVienPhuTrach)) {
                        throw new AccessDeniedException(
                                        "Ban khong phu trach tin tuyen dung nay");
                }

                if (lich.getTrangThai() != LichPhongVan.TrangThai.HOAN_THANH) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Chi duoc cong bo ket qua lich da HOAN_THANH");
                }

                if (danhGia.getNgayCongBo() != null) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Ket qua nay da duoc cong bo");
                }

                String loiNhan = request.loiNhanUngVien();

                if (loiNhan == null || loiNhan.isBlank()) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Vui long nhap loi nhan cho ung vien");
                }

                loiNhan = loiNhan.trim();

                if (loiNhan.length() > 5000) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Loi nhan khong duoc vuot qua 5000 ky tu");
                }

                danhGia.setLoiNhanUngVien(loiNhan);
                danhGia.setNgayCongBo(LocalDateTime.now());

                DanhGiaPhongVan daLuu = danhGiaRepository.save(danhGia);

                return chuyenResponse(daLuu);
        }

        @Transactional(readOnly = true)
        public List<KetQuaPhongVanUngVienResponse> layKetQuaCuaToi(
                        String idNguoiDung) {

                Long idUngVien = Long.valueOf(idNguoiDung);

                return danhGiaRepository
                                .findByLichPhongVanHoSoUngTuyenUngVienIdUngVienAndNgayCongBoIsNotNullOrderByNgayCongBoDesc(
                                                idUngVien)
                                .stream()
                                .map(danhGia -> {
                                        LichPhongVan lich = danhGia.getLichPhongVan();
                                        HoSoUngTuyen hoSo = lich.getHoSoUngTuyen();

                                        return new KetQuaPhongVanUngVienResponse(
                                                        danhGia.getIdDanhGiaPhongVan(),
                                                        hoSo.getIdHoSoUngTuyen(),
                                                        lich.getIdLichPhongVan(),
                                                        hoSo.getTinTuyenDung().getTieuDe(),
                                                        lich.getSoVong(),
                                                        lich.getThoiGianBatDau(),
                                                        danhGia.getKetLuan(),
                                                        danhGia.getLoiNhanUngVien(),
                                                        danhGia.getNgayCongBo());
                                })
                                .toList();
        }

        private DanhGiaPhongVanResponse chuyenResponse(
                        DanhGiaPhongVan danhGia) {

                return new DanhGiaPhongVanResponse(
                                danhGia.getIdDanhGiaPhongVan(),
                                danhGia.getLichPhongVan().getIdLichPhongVan(),
                                danhGia.getNguoiDanhGia().getIdNguoiDung(),
                                danhGia.getDiemChuyenMon(),
                                danhGia.getDiemGiaoTiep(),
                                danhGia.getDiemThaiDo(),
                                danhGia.getNhanXet(),
                                danhGia.getKetLuan(),
                                danhGia.getNgayTao(),
                                danhGia.getLoiNhanUngVien(),
                                danhGia.getNgayCongBo());
        }
}