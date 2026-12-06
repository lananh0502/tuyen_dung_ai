package com.example.recruitment.service;

import com.example.recruitment.dto.HoSoUngTuyenResponse;
import com.example.recruitment.dto.TaoHoSoUngTuyenRequest;
import com.example.recruitment.model.Cv;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.CvRepository;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.HoSoUngVienRepository;
import com.example.recruitment.repository.TinTuyenDungRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import com.example.recruitment.model.LichSuTrangThai;
import com.example.recruitment.repository.LichSuTrangThaiRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.List;
import java.time.LocalDateTime;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import com.example.recruitment.dto.TaiXuongCvResponse;
import org.springframework.core.io.FileSystemResource;
import org.springframework.security.access.AccessDeniedException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class HoSoUngTuyenService {
        private final com.example.recruitment.repository.LichPhongVanRepository lichPhongVanRepository;
        private final LichSuTrangThaiRepository lichSuRepository;
        private final HoSoUngTuyenRepository hoSoRepository;
        private final TinTuyenDungRepository tinRepository;
        private final CvRepository cvRepository;
        private final HoSoUngVienRepository hoSoUngVienRepository;
        private final ObjectMapper objectMapper;

        public HoSoUngTuyenService(
                        HoSoUngTuyenRepository hoSoRepository,
                        TinTuyenDungRepository tinRepository,
                        CvRepository cvRepository,
                        HoSoUngVienRepository hoSoUngVienRepository,
                        ObjectMapper objectMapper,
                        LichSuTrangThaiRepository lichSuRepository,
                        com.example.recruitment.repository.LichPhongVanRepository lichPhongVanRepository) {
                this.hoSoRepository = hoSoRepository;
                this.tinRepository = tinRepository;
                this.cvRepository = cvRepository;
                this.hoSoUngVienRepository = hoSoUngVienRepository;
                this.objectMapper = objectMapper;
                this.lichSuRepository = lichSuRepository;
                this.lichPhongVanRepository = lichPhongVanRepository;
        }

        @Transactional(readOnly = true)
        public List<HoSoUngTuyenResponse> layDanhSach() {
                Authentication auth = xacThucNhanVien();
                List<HoSoUngTuyen> danhSach = laQuanTri(auth)
                                ? hoSoRepository.findAllByOrderByNgayNopDesc()
                                : hoSoRepository.findByTinTuyenDungNhanVienTuyenDungIdNguoiDungOrderByNgayNopDesc(
                                                Long.valueOf(auth.getName()));
                return danhSach.stream().map(this::chuyenResponse).toList();
        }

        @Transactional
        public HoSoUngTuyen taoHoSo(
                        TaoHoSoUngTuyenRequest request,
                        String idNguoiDung) {
                Long idUngVien = Long.valueOf(idNguoiDung);
                TinTuyenDung tin = tinRepository
                                .timDeCapNhat(request.getIdTinTuyenDung())
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay tin tuyen dung"));
                if (tin.getTrangThai() != TinTuyenDung.TrangThai.DANG_MO) {
                        throw new IllegalArgumentException("Tin tuyen dung hien khong dang mo");
                }
                if (tin.getHanNopHoSo() == null
                                || !tin.getHanNopHoSo().isAfter(LocalDateTime.now())) {
                        throw new IllegalArgumentException("Tin tuyen dung da het han nop ho so");
                }
                HoSoUngVien ungVien = hoSoUngVienRepository
                                .findById(idUngVien)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay ho so ung vien"));
                Cv cv = cvRepository
                                .findById(request.getIdCv())
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay CV"));
                if (!cv.getHoSoUngVien()
                                .getIdUngVien()
                                .equals(idUngVien)) {
                        throw new AccessDeniedException("CV khong thuoc ve ung vien nay");
                }
                if (cv.getNgayAn() != null) {
                        throw new IllegalArgumentException("CV da bi an, vui long chon CV khac");
                }
                boolean daUngTuyen = hoSoRepository
                                .existsByTinTuyenDungIdTinTuyenDungAndUngVienIdUngVien(
                                                request.getIdTinTuyenDung(),
                                                idUngVien);
                if (daUngTuyen) {
                        throw new IllegalArgumentException("Ung vien da nop tin tuyen dung nay");
                }
                HoSoUngTuyen hoSo = new HoSoUngTuyen();
                hoSo.setTinTuyenDung(tin);
                hoSo.setUngVien(ungVien);
                hoSo.setCv(cv);
                hoSo.setThuGioiThieu(
                                request.getThuGioiThieu());
                hoSo.setTrangThai(
                                HoSoUngTuyen.TrangThai.DA_NOP);
                Map<String, Object> banChup = new LinkedHashMap<>();
                banChup.put("tieuDe", tin.getTieuDe());
                banChup.put("moTa", tin.getMoTa());
                banChup.put("yeuCau", tin.getYeuCau());
                banChup.put("quyenLoi", tin.getQuyenLoi());
                banChup.put("diaDiem", tin.getDiaDiem());
                banChup.put("soLuongTuyen", tin.getSoLuongTuyen());
                try {
                        String jsonBanChup = objectMapper.writeValueAsString(banChup);
                        hoSo.setBanChupTinTuyenDung(jsonBanChup);
                } catch (JsonProcessingException e) {
                        throw new RuntimeException(
                                        "Khong the tao ban chup tin tuyen dung",
                                        e);
                }
                return hoSoRepository.save(hoSo);
        }

        @Transactional
        public HoSoUngTuyen capNhatTrangThai(
                        Long idHoSo,
                        HoSoUngTuyen.TrangThai trangThaiMoi,
                        String lyDo,
                        String idNguoiThayDoi) {
                HoSoUngTuyen hoSo = hoSoRepository
                                .timDeCapNhat(idHoSo)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay ho so ung tuyen"));
                kiemTraQuyenHoSo(hoSo, idNguoiThayDoi);
                if (trangThaiMoi == null) {
                        throw new IllegalArgumentException("Vui long chon trang thai moi");
                }
                HoSoUngTuyen.TrangThai trangThaiCu = hoSo.getTrangThai();
                if (trangThaiCu == trangThaiMoi) {
                        throw new IllegalArgumentException("Ho so da o trang thai nay");
                }
                if (!duocChuyenTrangThai(trangThaiCu, trangThaiMoi)) {
                        throw new IllegalArgumentException(
                                        "Khong duoc chuyen tu "
                                                        + trangThaiCu
                                                        + " sang "
                                                        + trangThaiMoi);
                }
                if (trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI) {
                        huyLichConLai(hoSo.getIdHoSoUngTuyen());
                }
                if (trangThaiMoi == HoSoUngTuyen.TrangThai.DE_NGHI_TUYEN
                                && !lichPhongVanRepository.findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(
                                                idHoSo,
                                                com.example.recruitment.model.LichPhongVan.TrangThai.DA_LEN_LICH)
                                                .isEmpty()) {
                        throw new IllegalArgumentException("Can hoan thanh hoac huy cac lich phong van truoc");
                }
                hoSo.setTrangThai(trangThaiMoi);
                hoSoRepository.save(hoSo);
                LichSuTrangThai lichSu = new LichSuTrangThai();
                lichSu.setIdHoSoUngTuyen(hoSo.getIdHoSoUngTuyen());
                lichSu.setTrangThaiCu(trangThaiCu);
                lichSu.setTrangThaiMoi(trangThaiMoi);
                lichSu.setIdNguoiThayDoi(Long.valueOf(idNguoiThayDoi));
                lichSu.setLyDo(lyDo);
                lichSuRepository.save(lichSu);
                return hoSo;
        }

        @Transactional(readOnly = true)
        public List<LichSuTrangThai> layLichSu(Long idHoSo) {
                Authentication auth = xacThucNhanVien();
                HoSoUngTuyen hoSo = hoSoRepository.findById(idHoSo)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND, "Khong tim thay ho so ung tuyen"));
                kiemTraQuyenHoSo(hoSo, auth.getName());
                return lichSuRepository
                                .findByIdHoSoUngTuyenOrderByNgayTaoDescIdLichSuTrangThaiDesc(idHoSo);
        }

        @Transactional(readOnly = true)
        public List<HoSoUngTuyenResponse> layHoSoCuaToi(
                        String idNguoiDung) {
                Long idUngVien = Long.valueOf(idNguoiDung);
                return hoSoRepository
                                .findByUngVienIdUngVienOrderByNgayNopDesc(idUngVien)
                                .stream()
                                .map(hoSo -> new HoSoUngTuyenResponse(
                                                hoSo.getIdHoSoUngTuyen(),
                                                hoSo.getTinTuyenDung().getIdTinTuyenDung(),
                                                hoSo.getUngVien().getIdUngVien(),
                                                hoSo.getCv().getIdCv(),
                                                hoSo.getTinTuyenDung().getTieuDe(),
                                                hoSo.getThuGioiThieu(),
                                                hoSo.getTrangThai(),
                                                hoSo.getNgayNop()))
                                .toList();
        }

        @Transactional
        public void rutHoSo(Long idHoSo, String idNguoiDung) {
                Long idUngVien = Long.valueOf(idNguoiDung);
                HoSoUngTuyen hoSo = hoSoRepository
                                .timDeCapNhat(idHoSo)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay ho so ung tuyen"));
                // Kiem tra ho so thuoc ung vien dang dang nhap
                if (!hoSo.getUngVien().getIdUngVien().equals(idUngVien)) {
                        throw new AccessDeniedException("Ban khong duoc rut ho so cua nguoi khac");
                }
                HoSoUngTuyen.TrangThai trangThaiCu = hoSo.getTrangThai();
                boolean duocRut = trangThaiCu == HoSoUngTuyen.TrangThai.DA_NOP
                                || trangThaiCu == HoSoUngTuyen.TrangThai.SANG_LOC
                                || trangThaiCu == HoSoUngTuyen.TrangThai.PHONG_VAN
                                || trangThaiCu == HoSoUngTuyen.TrangThai.DE_NGHI_TUYEN;
                if (!duocRut) {
                        throw new IllegalArgumentException("Khong the rut ho so o trang thai hien tai");
                }
                huyLichConLai(idHoSo);
                hoSo.setTrangThai(HoSoUngTuyen.TrangThai.DA_RUT);
                hoSoRepository.save(hoSo);
                LichSuTrangThai lichSu = new LichSuTrangThai();
                lichSu.setIdHoSoUngTuyen(hoSo.getIdHoSoUngTuyen());
                lichSu.setTrangThaiCu(trangThaiCu);
                lichSu.setTrangThaiMoi(HoSoUngTuyen.TrangThai.DA_RUT);
                lichSu.setIdNguoiThayDoi(idUngVien);
                lichSu.setLyDo("Ung vien chu dong rut ho so");
                lichSuRepository.save(lichSu);
        }

        private boolean duocChuyenTrangThai(
                        HoSoUngTuyen.TrangThai trangThaiCu,
                        HoSoUngTuyen.TrangThai trangThaiMoi) {
                if (trangThaiCu == null || trangThaiMoi == null) {
                        return false;
                }
                return switch (trangThaiCu) {
                        case DA_NOP ->
                                trangThaiMoi == HoSoUngTuyen.TrangThai.SANG_LOC
                                                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
                        case SANG_LOC ->
                                trangThaiMoi == HoSoUngTuyen.TrangThai.PHONG_VAN
                                                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
                        case PHONG_VAN ->
                                trangThaiMoi == HoSoUngTuyen.TrangThai.DE_NGHI_TUYEN
                                                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
                        case DE_NGHI_TUYEN ->
                                trangThaiMoi == HoSoUngTuyen.TrangThai.TRUNG_TUYEN
                                                || trangThaiMoi == HoSoUngTuyen.TrangThai.TU_CHOI;
                        case TRUNG_TUYEN, TU_CHOI, DA_RUT -> false;
                };
        }

        @Transactional(readOnly = true)
        public TaiXuongCvResponse taiXuongCvHoSo(
                        Long idHoSo,
                        String idNguoiDung,
                        boolean laQuanTri) {
                HoSoUngTuyen hoSo = hoSoRepository.findById(idHoSo)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                                "Khong tim thay ho so ung tuyen"));
                Long idNhanVien = Long.valueOf(idNguoiDung);
                Long idNguoiDangTin = hoSo.getTinTuyenDung()
                                .getNhanVienTuyenDung()
                                .getIdNguoiDung();
                if (!laQuanTri && !idNhanVien.equals(idNguoiDangTin)) {
                        throw new AccessDeniedException(
                                        "Ban khong phu trach tin tuyen dung nay");
                }
                // Lay dung CV ung vien da chon khi nop ho so
                Cv cv = hoSo.getCv();
                // Khong kiem tra ngayAn:
                // CV da an van duoc giu cho ho so da nop
                if (cv.getDuongDanLuuTru() == null
                                || cv.getDuongDanLuuTru().isBlank()) {
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "CV chua co file");
                }
                try {
                        Path thuMuc = Path.of("uploads", "cv").toRealPath();
                        Path duongDan = Path.of(cv.getDuongDanLuuTru())
                                        .toRealPath();
                        if (!duongDan.startsWith(thuMuc)) {
                                throw new IllegalArgumentException("Duong dan file CV khong hop le");
                        }
                        if (!Files.isRegularFile(duongDan)
                                        || !Files.isReadable(duongDan)) {
                                throw new IllegalArgumentException("Khong doc duoc file CV");
                        }
                        return new TaiXuongCvResponse(
                                        new FileSystemResource(duongDan),
                                        cv.getTenTepGoc(),
                                        Files.size(duongDan));
                } catch (java.nio.file.NoSuchFileException e) {
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                                        "File CV khong ton tai", e);
                } catch (IOException e) {
                        throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                                        "File CV khong ton tai hoac khong doc duoc", e);
                }
        }

        private Authentication xacThucNhanVien() {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth == null || !auth.isAuthenticated()
                                || "anonymousUser".equals(auth.getPrincipal())) {
                        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                                        "Vui long dang nhap");
                }
                boolean laNhanVien = auth.getAuthorities().stream()
                                .anyMatch(q -> "ROLE_NHAN_VIEN_TUYEN_DUNG".equals(q.getAuthority()));
                if (!laNhanVien && !laQuanTri(auth)) {
                        throw new AccessDeniedException("Ban khong co quyen truy cap");
                }
                return auth;
        }

        private boolean laQuanTri(Authentication auth) {
                return auth.getAuthorities().stream().anyMatch(q -> "ROLE_QUAN_TRI".equals(q.getAuthority()));
        }

        private void kiemTraQuyenHoSo(HoSoUngTuyen hoSo, String idNguoiDung) {
                Authentication auth = xacThucNhanVien();
                if (!auth.getName().equals(idNguoiDung)) {
                        throw new AccessDeniedException("Nguoi thuc hien khong hop le");
                }
                Long idPhuTrach = hoSo.getTinTuyenDung()
                                .getNhanVienTuyenDung().getIdNguoiDung();
                if (!laQuanTri(auth) && !idPhuTrach.equals(Long.valueOf(auth.getName()))) {
                        throw new AccessDeniedException("Ban khong phu trach tin tuyen dung nay");
                }
        }

        private HoSoUngTuyenResponse chuyenResponse(HoSoUngTuyen hoSo) {

                HoSoUngVien ungVien = hoSo.getUngVien();
                var nguoiDung = ungVien.getNguoiDung();

                return new HoSoUngTuyenResponse(
                                hoSo.getIdHoSoUngTuyen(),
                                hoSo.getTinTuyenDung().getIdTinTuyenDung(),
                                ungVien.getIdUngVien(),
                                hoSo.getCv().getIdCv(),
                                hoSo.getTinTuyenDung().getTieuDe(),
                                hoSo.getThuGioiThieu(),
                                hoSo.getTrangThai(),
                                hoSo.getNgayNop(),
                                nguoiDung.getHoTen(),
                                nguoiDung.getThuDienTu(),
                                nguoiDung.getSoDienThoai(),
                                ungVien.getDiaChi());
        }

        private void huyLichConLai(Long idHoSo) {
                var lich = lichPhongVanRepository.findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(
                                idHoSo, com.example.recruitment.model.LichPhongVan.TrangThai.DA_LEN_LICH);
                lich.forEach(l -> l.setTrangThai(com.example.recruitment.model.LichPhongVan.TrangThai.DA_HUY));
                lichPhongVanRepository.saveAll(lich);
        }

}
