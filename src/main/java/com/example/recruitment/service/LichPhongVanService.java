package com.example.recruitment.service;

import com.example.recruitment.dto.LichPhongVanResponse;
import com.example.recruitment.dto.TaoLichPhongVanRequest;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.LichPhongVan;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.LichPhongVanRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class LichPhongVanService {

        private final LichPhongVanRepository lichRepository;
        private final HoSoUngTuyenRepository hoSoRepository;
        private final NguoiDungRepository nguoiDungRepository;

        public LichPhongVanService(
                        LichPhongVanRepository lichRepository,
                        HoSoUngTuyenRepository hoSoRepository,
                        NguoiDungRepository nguoiDungRepository) {

                this.lichRepository = lichRepository;
                this.hoSoRepository = hoSoRepository;
                this.nguoiDungRepository = nguoiDungRepository;
        }

        @Transactional
        public LichPhongVanResponse taoLich(
                        TaoLichPhongVanRequest request,
                        String idNguoiDung,
                        boolean laQuanTri) {

                Long idNguoiTao = Long.valueOf(idNguoiDung);

                HoSoUngTuyen hoSo = hoSoRepository
                                .timDeCapNhat(request.idHoSoUngTuyen())
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay ho so ung tuyen"));

                Long idPhuTrach = hoSo.getTinTuyenDung()
                                .getNhanVienTuyenDung()
                                .getIdNguoiDung();

                if (!laQuanTri && !idNguoiTao.equals(idPhuTrach)) {
                        throw new AccessDeniedException(
                                        "Ban khong phu trach tin tuyen dung nay");
                }

                if (hoSo.getTrangThai() != HoSoUngTuyen.TrangThai.PHONG_VAN) {

                        throw new IllegalArgumentException("Ho so phai o trang thai PHONG_VAN");
                }

                if (!request.thoiGianKetThuc()
                                .isAfter(request.thoiGianBatDau())) {

                        throw new IllegalArgumentException("Thoi gian ket thuc phai sau thoi gian bat dau");
                }

                if (request.hinhThuc() == LichPhongVan.HinhThuc.TRUC_TUYEN
                                && (request.duongDanCuocHop() == null
                                                || request.duongDanCuocHop().isBlank())) {

                        throw new IllegalArgumentException("Phong van truc tuyen phai co link cuoc hop");
                }

                if (request.hinhThuc() == LichPhongVan.HinhThuc.TRUC_TIEP
                                && (request.diaDiem() == null
                                                || request.diaDiem().isBlank())) {

                        throw new IllegalArgumentException("Phong van truc tiep phai co dia diem");
                }

                boolean daCoLich = lichRepository
                                .existsByHoSoUngTuyenIdHoSoUngTuyenAndSoVong(
                                                request.idHoSoUngTuyen(),
                                                request.soVong());

                if (daCoLich) {
                        throw new IllegalArgumentException("Ho so da co lich cho vong nay");
                }

                NguoiDung nguoiPhongVan = nguoiDungRepository
                                .timDeCapNhat(request.idNguoiPhongVan())
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay nguoi phong van"));

                nguoiDungRepository.timDeCapNhat(hoSo.getUngVien().getIdUngVien())
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay ung vien"));
                String maVaiTro = nguoiPhongVan.getVaiTro().getMaVaiTro();
                if (nguoiPhongVan.getTrangThai() != NguoiDung.TrangThai.HOAT_DONG
                                || !("NHAN_VIEN_TUYEN_DUNG".equals(maVaiTro) || "QUAN_TRI".equals(maVaiTro))) {
                        throw new IllegalArgumentException(
                                        "Nguoi phong van phai la nhan vien hoac quan tri dang hoat dong");
                }
                if (lichRepository
                                .existsByNguoiPhongVanIdNguoiDungAndTrangThaiAndThoiGianBatDauLessThanAndThoiGianKetThucGreaterThan(
                                                nguoiPhongVan.getIdNguoiDung(), LichPhongVan.TrangThai.DA_LEN_LICH,
                                                request.thoiGianKetThuc(), request.thoiGianBatDau())
                                || lichRepository
                                                .existsByHoSoUngTuyenUngVienIdUngVienAndTrangThaiAndThoiGianBatDauLessThanAndThoiGianKetThucGreaterThan(
                                                                hoSo.getUngVien().getIdUngVien(),
                                                                LichPhongVan.TrangThai.DA_LEN_LICH,
                                                                request.thoiGianKetThuc(), request.thoiGianBatDau())) {
                        throw new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.CONFLICT,
                                        "Ung vien hoac nguoi phong van bi trung lich");
                }

                NguoiDung nguoiTao = nguoiDungRepository
                                .findById(idNguoiTao)
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay nguoi tao"));

                LichPhongVan lich = new LichPhongVan();
                lich.setHoSoUngTuyen(hoSo);
                lich.setNguoiPhongVan(nguoiPhongVan);
                lich.setNguoiTao(nguoiTao);
                lich.setSoVong(request.soVong());
                lich.setThoiGianBatDau(request.thoiGianBatDau());
                lich.setThoiGianKetThuc(request.thoiGianKetThuc());
                lich.setHinhThuc(request.hinhThuc());
                lich.setDuongDanCuocHop(request.duongDanCuocHop());
                lich.setDiaDiem(request.diaDiem());
                lich.setHuongDan(request.huongDan());
                lich.setTrangThai(LichPhongVan.TrangThai.DA_LEN_LICH);

                LichPhongVan daLuu = lichRepository.save(lich);

                return new LichPhongVanResponse(
                                daLuu.getIdLichPhongVan(),
                                hoSo.getIdHoSoUngTuyen(),
                                nguoiPhongVan.getIdNguoiDung(),
                                daLuu.getSoVong(),
                                daLuu.getThoiGianBatDau(),
                                daLuu.getThoiGianKetThuc(),
                                daLuu.getHinhThuc(),
                                daLuu.getDuongDanCuocHop(),
                                daLuu.getDiaDiem(),
                                daLuu.getHuongDan(),
                                daLuu.getTrangThai(),
                                daLuu.getNguoiTao().getIdNguoiDung());
        }

        @Transactional(readOnly = true)
        public List<LichPhongVanResponse> layDanhSach(
                        String idNguoiDung,
                        boolean laQuanTri,
                        boolean laNhanVien) {

                Long id = Long.valueOf(idNguoiDung);
                List<LichPhongVan> danhSach;

                if (laQuanTri) {
                        danhSach = lichRepository
                                        .findAllByOrderByThoiGianBatDauAsc();
                } else if (laNhanVien) {
                        danhSach = lichRepository
                                        .findByNguoiTaoIdNguoiDungOrNguoiPhongVanIdNguoiDungOrderByThoiGianBatDauAsc(
                                                        id, id);
                } else {
                        danhSach = lichRepository
                                        .findByHoSoUngTuyenUngVienIdUngVienOrderByThoiGianBatDauAsc(id);
                }

                return danhSach.stream()
                                .map(lich -> new LichPhongVanResponse(
                                                lich.getIdLichPhongVan(),
                                                lich.getHoSoUngTuyen().getIdHoSoUngTuyen(),
                                                lich.getNguoiPhongVan().getIdNguoiDung(),
                                                lich.getSoVong(),
                                                lich.getThoiGianBatDau(),
                                                lich.getThoiGianKetThuc(),
                                                lich.getHinhThuc(),
                                                lich.getDuongDanCuocHop(),
                                                lich.getDiaDiem(),
                                                lich.getHuongDan(),
                                                lich.getTrangThai(),
                                                lich.getNguoiTao().getIdNguoiDung()))
                                .toList();
        }

        @Transactional
        public void huyLich(
                        Long idLich,
                        String idNguoiDung,
                        boolean laQuanTri) {

                LichPhongVan lich = lichRepository.timDeCapNhat(idLich)
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay lich phong van"));

                Long idNguoiHienTai = Long.valueOf(idNguoiDung);

                if (!laQuanTri
                                && !lich.getNguoiTao().getIdNguoiDung()
                                                .equals(idNguoiHienTai)) {

                        throw new AccessDeniedException(
                                        "Ban khong co quyen huy lich nay");
                }

                if (lich.getTrangThai() != LichPhongVan.TrangThai.DA_LEN_LICH) {

                        throw new IllegalArgumentException("Chi duoc huy lich dang DA_LEN_LICH");
                }

                lich.setTrangThai(LichPhongVan.TrangThai.DA_HUY);
                lichRepository.save(lich);
        }

        @Transactional
        public void hoanThanhLich(
                        Long idLich,
                        String idNguoiDung,
                        boolean laQuanTri) {

                LichPhongVan lich = lichRepository.timDeCapNhat(idLich)
                                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay lich phong van"));

                Long idNguoiHienTai = Long.valueOf(idNguoiDung);

                if (!laQuanTri
                                && !lich.getNguoiPhongVan().getIdNguoiDung()
                                                .equals(idNguoiHienTai)) {
                        throw new AccessDeniedException(
                                        "Ban khong duoc phan cong phong van lich nay");
                }

                if (lich.getTrangThai() != LichPhongVan.TrangThai.DA_LEN_LICH) {
                        throw new IllegalArgumentException("Chi duoc hoan thanh lich dang DA_LEN_LICH");
                }

                if (java.time.LocalDateTime.now()
                                .isBefore(lich.getThoiGianKetThuc())) {
                        throw new IllegalArgumentException("Chua den thoi gian ket thuc phong van");
                }

                lich.setTrangThai(LichPhongVan.TrangThai.HOAN_THANH);
                lichRepository.save(lich);
        }

        @Transactional(readOnly = true)
        public List<java.util.Map<String, Object>> layNguoiPhongVan() {

                return nguoiDungRepository.findAll()
                                .stream()
                                .filter(nguoi -> {
                                        String vaiTro = nguoi.getVaiTro().getMaVaiTro();

                                        return nguoi.getTrangThai() == NguoiDung.TrangThai.HOAT_DONG
                                                        && ("NHAN_VIEN_TUYEN_DUNG".equals(vaiTro)
                                                                        || "QUAN_TRI".equals(vaiTro));
                                })
                                .sorted(java.util.Comparator.comparing(
                                                NguoiDung::getHoTen,
                                                String.CASE_INSENSITIVE_ORDER))
                                .map(nguoi -> {
                                        java.util.Map<String, Object> data = new java.util.LinkedHashMap<>();

                                        data.put("idNguoiDung", nguoi.getIdNguoiDung());
                                        data.put("hoTen", nguoi.getHoTen());

                                        return data;
                                })
                                .toList();
        }
}
