package com.example.recruitment.service;

import com.example.recruitment.dto.DangTinRequest;
import com.example.recruitment.dto.TinTuyenDungResponse;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.PhongBan;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import com.example.recruitment.repository.PhongBanRepository;
import com.example.recruitment.repository.TinTuyenDungRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.annotation.Transactional;
// import java.net.HttpURLConnection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import jakarta.persistence.criteria.Predicate;

@Service
public class TinTuyenDungService {

        private final TinTuyenDungRepository tinRepository;
        private final PhongBanRepository phongBanRepository;
        private final NguoiDungRepository nguoiDungRepository;
        private final HoSoUngTuyenRepository hoSoUngTuyenRepository;

        public TinTuyenDungService(
                        TinTuyenDungRepository tinRepository,
                        PhongBanRepository phongBanRepository,
                        NguoiDungRepository nguoiDungRepository,
                        HoSoUngTuyenRepository hoSoUngTuyenRepository) {
                this.tinRepository = tinRepository;
                this.phongBanRepository = phongBanRepository;
                this.nguoiDungRepository = nguoiDungRepository;
                this.hoSoUngTuyenRepository = hoSoUngTuyenRepository;
        }

        @Transactional
        public TinTuyenDungResponse dangTin(
                        DangTinRequest request,
                        String idNguoiDung) {

                Long idNhanVien = Long.valueOf(idNguoiDung);

                NguoiDung nhanVien = nguoiDungRepository.findById(idNhanVien)
                                .orElseThrow(() -> new ResponseStatusException(
                                                org.springframework.http.HttpStatus.NOT_FOUND,
                                                "Khong tim thay nhan vien"));

                PhongBan phongBan = timPhongBan(request.getIdPhongBan());
                kiemTraPhongBanHoatDong(phongBan);

                TinTuyenDung tin = new TinTuyenDung();
                tin.setNhanVienTuyenDung(nhanVien);
                ganNoiDung(tin, request, phongBan);

                return chuyenResponse(tinRepository.save(tin));
        }

        /**
         * Sua noi dung tin (ban nhap hoac dang mo). Ho so da nop khong bi anh huong vi moi ho so
         * da luu ban chup tin tai thoi diem nop (ban_chup_tin_tuyen_dung).
         */
        @Transactional
        public TinTuyenDungResponse capNhatTin(
                        Long idTin,
                        DangTinRequest request,
                        String idNguoiDung,
                        boolean laQuanTri) {

                TinTuyenDung tin = timTinDuocQuanLy(idTin, idNguoiDung, laQuanTri);

                if (tin.getTrangThai() == TinTuyenDung.TrangThai.DA_DONG) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Tin da dong, khong the sua");
                }

                PhongBan phongBan = timPhongBan(request.getIdPhongBan());

                // Giu nguyen phong ban cu thi van sua duoc; chuyen sang phong khac thi phong do phai hoat dong
                if (!phongBan.getIdPhongBan().equals(tin.getPhongBan().getIdPhongBan())) {
                        kiemTraPhongBanHoatDong(phongBan);
                }

                ganNoiDung(tin, request, phongBan);

                return chuyenResponse(tinRepository.save(tin));
        }

        /**
         * Chi xoa han duoc ban nhap chua co ho so. Tin da dang dung "Dong tin" (xoa mem) de giu lich su
         * tuyen dung.
         */
        @Transactional
        public void xoaTin(
                        Long idTin,
                        String idNguoiDung,
                        boolean laQuanTri) {

                TinTuyenDung tin = timTinDuocQuanLy(idTin, idNguoiDung, laQuanTri);

                if (tin.getTrangThai() != TinTuyenDung.TrangThai.BAN_NHAP) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Chi xoa duoc tin ban nhap; tin da dang hay dong tin");
                }

                if (hoSoUngTuyenRepository.existsByTinTuyenDungIdTinTuyenDung(idTin)) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Tin da co ho so ung tuyen, khong the xoa");
                }

                tinRepository.delete(tin);
        }

        private TinTuyenDung timTinDuocQuanLy(Long idTin, String idNguoiDung, boolean laQuanTri) {
                // Khoa dong (SELECT ... FOR UPDATE) de sua/xoa khong chay xen voi dong/mo tin
                TinTuyenDung tin = tinRepository.timDeCapNhat(idTin)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Khong tim thay tin tuyen dung"));

                Long idHienTai = Long.valueOf(idNguoiDung);

                if (!laQuanTri && !idHienTai.equals(tin.getNhanVienTuyenDung().getIdNguoiDung())) {
                        throw new AccessDeniedException("Ban khong co quyen thay doi tin nay");
                }

                return tin;
        }

        private PhongBan timPhongBan(Long idPhongBan) {
                return phongBanRepository
                                .findById(idPhongBan)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Khong tim thay phong ban"));
        }

        /** Kiem tra va gan noi dung tin, dung chung cho tao moi va sua. */
        private static void ganNoiDung(TinTuyenDung tin, DangTinRequest request, PhongBan phongBan) {
                if (request.getLuongToiThieu() != null
                                && request.getLuongToiDa() != null
                                && request.getLuongToiThieu()
                                                .compareTo(request.getLuongToiDa()) > 0) {

                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Luong toi thieu khong duoc lon hon luong toi da");
                }
                tin.setPhongBan(phongBan);
                tin.setTieuDe(request.getTieuDe().trim());
                tin.setMoTa(request.getMoTa());
                tin.setYeuCau(request.getYeuCau());
                tin.setQuyenLoi(request.getQuyenLoi());
                tin.setDiaDiem(request.getDiaDiem().trim());
                tin.setHinhThucLamViec(request.getHinhThucLamViec());
                tin.setLuongToiThieu(request.getLuongToiThieu());
                tin.setLuongToiDa(request.getLuongToiDa());
                tin.setDonViTienTe(request.getDonViTienTe().toUpperCase(Locale.ROOT));
                tin.setHanNopHoSo(request.getHanNopHoSo());
                tin.setSoLuongTuyen(request.getSoLuongTuyen());
        }

        private static TinTuyenDungResponse chuyenResponse(TinTuyenDung tin) {
                return new TinTuyenDungResponse(
                                tin.getIdTinTuyenDung(),
                                tin.getTieuDe(),
                                tin.getDiaDiem(),
                                tin.getTrangThai(),
                                tin.getPhongBan().getIdPhongBan(),
                                tin.getNhanVienTuyenDung().getIdNguoiDung());
        }

        @Transactional(readOnly = true)
        public List<TinTuyenDungResponse> layDanhSachDangMo() {

                return tinRepository
                                .findByTrangThaiOrderByNgayTaoDesc(
                                                TinTuyenDung.TrangThai.DANG_MO)
                                .stream()
                                .map(tin -> new TinTuyenDungResponse(
                                                tin.getIdTinTuyenDung(),
                                                tin.getTieuDe(),
                                                tin.getDiaDiem(),
                                                tin.getTrangThai(),
                                                tin.getPhongBan().getIdPhongBan(),
                                                tin.getNhanVienTuyenDung().getIdNguoiDung()))
                                .toList();
        }

        @Transactional
        public void doiTrangThaiTin(
                        Long idTin,
                        String idNguoiDung,
                        boolean laQuanTri,
                        boolean moTin) {

                TinTuyenDung tin = tinRepository.timDeCapNhat(idTin)
                                .orElseThrow(() -> new RuntimeException(
                                                "Khong tim thay tin tuyen dung"));

                Long idHienTai = Long.valueOf(idNguoiDung);
                Long idNguoiDang = tin.getNhanVienTuyenDung()
                                .getIdNguoiDung();

                if (!laQuanTri && !idHienTai.equals(idNguoiDang)) {
                        throw new AccessDeniedException(
                                        "Ban khong co quyen thay doi tin nay");
                }

                java.time.LocalDateTime hienTai = java.time.LocalDateTime.now();

                if (moTin) {
                        if (tin.getTrangThai() == TinTuyenDung.TrangThai.DANG_MO) {
                                throw new RuntimeException("Tin da dang mo");
                        }

                        kiemTraPhongBanHoatDong(tin.getPhongBan());

                        if (tin.getHanNopHoSo() == null
                                        || !tin.getHanNopHoSo().isAfter(hienTai)) {
                                throw new RuntimeException(
                                                "Can cap nhat han nop ho so truoc khi mo tin");
                        }

                        tin.setTrangThai(TinTuyenDung.TrangThai.DANG_MO);

                        if (tin.getNgayDang() == null) {
                                tin.setNgayDang(hienTai);
                        }
                } else {
                        if (tin.getTrangThai() != TinTuyenDung.TrangThai.DANG_MO) {
                                throw new RuntimeException(
                                                "Chi duoc dong tin dang DANG_MO");
                        }

                        tin.setTrangThai(TinTuyenDung.TrangThai.DA_DONG);
                }

                tin.setNgayCapNhat(hienTai);
                tinRepository.save(tin);
        }

        @Transactional(readOnly = true)
        public Map<String, Object> timKiemTin(
                        String tuKhoa,
                        String diaDiem,
                        int trang,
                        int kichThuoc) {

                if (trang < 0 || kichThuoc < 1 || kichThuoc > 50) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Trang phai >= 0, kich thuoc tu 1 den 50");
                }

                String tuKhoaLoc = tuKhoa == null ? "" : tuKhoa.trim();
                String diaDiemLoc = diaDiem == null ? "" : diaDiem.trim();

                if (tuKhoaLoc.length() > 200 || diaDiemLoc.length() > 200) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Tu khoa va dia diem khong duoc vuot qua 200 ky tu");
                }

                LocalDateTime hienTai = LocalDateTime.now();

                Specification<TinTuyenDung> dieuKien = (root, query, cb) -> {
                        List<Predicate> predicates = new ArrayList<>();

                        predicates.add(cb.equal(
                                        root.get("trangThai"),
                                        TinTuyenDung.TrangThai.DANG_MO));

                        predicates.add(cb.greaterThan(
                                        root.<LocalDateTime>get("hanNopHoSo"),
                                        hienTai));

                        if (!tuKhoaLoc.isBlank()) {
                                String mau = taoMauTimKiem(tuKhoaLoc);

                                predicates.add(cb.or(
                                                cb.like(
                                                                cb.lower(root.<String>get("tieuDe")),
                                                                mau,
                                                                '\\'),
                                                cb.like(
                                                                cb.lower(root.<String>get("moTa")),
                                                                mau,
                                                                '\\')));
                        }

                        if (!diaDiemLoc.isBlank()) {
                                predicates.add(cb.like(
                                                cb.lower(root.<String>get("diaDiem")),
                                                taoMauTimKiem(diaDiemLoc),
                                                '\\'));
                        }

                        return cb.and(predicates.toArray(new Predicate[0]));
                };

                PageRequest phanTrang = PageRequest.of(
                                trang,
                                kichThuoc,
                                Sort.by(
                                                Sort.Order.desc("ngayDang"),
                                                Sort.Order.desc("idTinTuyenDung")));

                Page<TinTuyenDung> ketQua = tinRepository.findAll(dieuKien, phanTrang);

                Map<String, Object> response = new LinkedHashMap<>();

                response.put(
                                "noiDung",
                                ketQua.getContent()
                                                .stream()
                                                .map(this::chuyenTinCongKhai)
                                                .toList());

                response.put("trang", ketQua.getNumber());
                response.put("kichThuoc", ketQua.getSize());
                response.put("tongBanGhi", ketQua.getTotalElements());
                response.put("tongTrang", ketQua.getTotalPages());

                return response;
        }

        @Transactional(readOnly = true)
        public Map<String, Object> layChiTietTin(Long idTin) {

                TinTuyenDung tin = tinRepository.findById(idTin)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Khong tim thay tin tuyen dung"));

                if (tin.getTrangThai() != TinTuyenDung.TrangThai.DANG_MO
                                || tin.getHanNopHoSo() == null
                                || !tin.getHanNopHoSo().isAfter(LocalDateTime.now())) {

                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Tin tuyen dung da dong hoac het han");
                }

                return chuyenTinCongKhai(tin);
        }

        @Transactional(readOnly = true)
        public List<Map<String, Object>> layTinCuaToi(String idNguoiDung) {
                Long idNhanVien = Long.valueOf(idNguoiDung);

                return tinRepository
                                .findByNhanVienTuyenDungIdNguoiDungOrderByNgayTaoDesc(
                                                idNhanVien)
                                .stream()
                                .map(this::chuyenTinCongKhai)
                                .toList();
        }

        private static void kiemTraPhongBanHoatDong(PhongBan phongBan) {
                if (phongBan.getTrangThai() != PhongBan.TrangThai.HOAT_DONG) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Phong ban da ngung hoat dong, khong the dang tin");
                }
        }

        // Chi phong ban dang hoat dong moi duoc chon khi dang tin
        @Transactional(readOnly = true)
        public List<Map<String, Object>> layPhongBanDangTin() {
                return phongBanRepository
                                .findByTrangThaiOrderByTenPhongBanAsc(PhongBan.TrangThai.HOAT_DONG)
                                .stream()
                                .map(phongBan -> {
                                        Map<String, Object> data = new LinkedHashMap<>();

                                        data.put("idPhongBan", phongBan.getIdPhongBan());
                                        data.put("tenPhongBan", phongBan.getTenPhongBan());

                                        return data;
                                })
                                .toList();
        }

        private Map<String, Object> chuyenTinCongKhai(TinTuyenDung tin) {

                Map<String, Object> data = new LinkedHashMap<>();

                data.put("idTinTuyenDung", tin.getIdTinTuyenDung());
                data.put("tieuDe", tin.getTieuDe());
                data.put("moTa", tin.getMoTa());
                data.put("yeuCau", tin.getYeuCau());
                data.put("quyenLoi", tin.getQuyenLoi());
                data.put("diaDiem", tin.getDiaDiem());
                data.put("hinhThucLamViec", tin.getHinhThucLamViec());
                data.put("luongToiThieu", tin.getLuongToiThieu());
                data.put("luongToiDa", tin.getLuongToiDa());
                data.put("donViTienTe", tin.getDonViTienTe());
                data.put("soLuongTuyen", tin.getSoLuongTuyen());
                data.put("hanNopHoSo", tin.getHanNopHoSo());
                data.put("trangThai", tin.getTrangThai());
                data.put("ngayDang", tin.getNgayDang());

                data.put(
                                "idPhongBan",
                                tin.getPhongBan().getIdPhongBan());

                data.put(
                                "tenPhongBan",
                                tin.getPhongBan().getTenPhongBan());

                return data;
        }

        private String taoMauTimKiem(String value) {
                String daXuLy = value.toLowerCase(Locale.ROOT)
                                .replace("\\", "\\\\")
                                .replace("%", "\\%")
                                .replace("_", "\\_");

                return "%" + daXuLy + "%";
        }
}