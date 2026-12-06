package com.example.recruitment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.recruitment.dto.DangTinRequest;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.PhongBan;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import com.example.recruitment.repository.PhongBanRepository;
import com.example.recruitment.repository.TinTuyenDungRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/** Dang, sua, xoa, mo tin tuyen dung: phan quyen, trang thai cho phep, phong ban dang hoat dong. */
@ExtendWith(MockitoExtension.class)
class TinTuyenDungServiceTest {

    private static final long ID_TIN = 5L;
    private static final long ID_PHU_TRACH = 7L;

    @Mock
    private TinTuyenDungRepository tinRepository;
    @Mock
    private PhongBanRepository phongBanRepository;
    @Mock
    private NguoiDungRepository nguoiDungRepository;
    @Mock
    private HoSoUngTuyenRepository hoSoUngTuyenRepository;
    @InjectMocks
    private TinTuyenDungService service;

    private NguoiDung nhanVien;
    private PhongBan phongHoatDong;
    private PhongBan phongNgung;

    @BeforeEach
    void chuanBi() {
        nhanVien = new NguoiDung();
        nhanVien.setIdNguoiDung(ID_PHU_TRACH);
        phongHoatDong = phongBan(1L, PhongBan.TrangThai.HOAT_DONG);
        phongNgung = phongBan(2L, PhongBan.TrangThai.NGUNG_HOAT_DONG);
        lenient().when(phongBanRepository.findById(1L)).thenReturn(Optional.of(phongHoatDong));
        lenient().when(phongBanRepository.findById(2L)).thenReturn(Optional.of(phongNgung));
        lenient().when(tinRepository.save(any())).thenAnswer(i -> i.getArgument(0));
    }

    private static PhongBan phongBan(long id, PhongBan.TrangThai trangThai) {
        PhongBan pb = new PhongBan();
        ReflectionTestUtils.setField(pb, "idPhongBan", id);
        pb.setMaPhongBan("PB" + id);
        pb.setTenPhongBan("Phong " + id);
        pb.setTrangThai(trangThai);
        return pb;
    }

    private static DangTinRequest yeuCau(long idPhongBan) {
        DangTinRequest r = new DangTinRequest();
        r.setIdPhongBan(idPhongBan);
        r.setTieuDe("  Lap trinh vien Java  ");
        r.setMoTa("Mo ta moi");
        r.setYeuCau("Yeu cau moi");
        r.setQuyenLoi("Quyen loi moi");
        r.setDiaDiem(" Ha Noi ");
        r.setHinhThucLamViec(TinTuyenDung.HinhThucLamViec.HOP_DONG);
        r.setLuongToiThieu(new BigDecimal("10000000"));
        r.setLuongToiDa(new BigDecimal("20000000"));
        r.setDonViTienTe("vnd");
        r.setSoLuongTuyen(3);
        r.setHanNopHoSo(LocalDateTime.now().plusDays(10));
        return r;
    }

    private TinTuyenDung tin(TinTuyenDung.TrangThai trangThai, PhongBan pb) {
        TinTuyenDung tin = new TinTuyenDung();
        tin.setIdTinTuyenDung(ID_TIN);
        tin.setPhongBan(pb);
        tin.setNhanVienTuyenDung(nhanVien);
        tin.setTieuDe("Tieu de cu");
        tin.setTrangThai(trangThai);
        tin.setHanNopHoSo(LocalDateTime.now().plusDays(10));
        when(tinRepository.timDeCapNhat(ID_TIN)).thenReturn(Optional.of(tin));
        return tin;
    }

    private static void maLoi(Throwable loi, HttpStatus trangThai) {
        assertThat(loi).isInstanceOf(ResponseStatusException.class);
        assertThat(((ResponseStatusException) loi).getStatusCode()).isEqualTo(trangThai);
    }

    // ------------------------------------------------------------ dang tin, danh sach phong ban

    @Test
    void danhSachPhongBanDangTinChiGomPhongDangHoatDong() {
        when(phongBanRepository.findByTrangThaiOrderByTenPhongBanAsc(PhongBan.TrangThai.HOAT_DONG))
                .thenReturn(List.of(phongHoatDong));

        List<Map<String, Object>> ds = service.layPhongBanDangTin();

        assertThat(ds).singleElement().extracting(m -> m.get("idPhongBan")).isEqualTo(1L);
    }

    @Test
    void dangTinVaoPhongNgungHoatDongBiTuChoi() {
        when(nguoiDungRepository.findById(ID_PHU_TRACH)).thenReturn(Optional.of(nhanVien));

        assertThatThrownBy(() -> service.dangTin(yeuCau(2L), "7"))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST))
                .hasMessageContaining("ngung hoat dong");
        verify(tinRepository, never()).save(any());
    }

    @Test
    void dangTinHopDongThanhCongVaChuanHoaDuLieu() {
        when(nguoiDungRepository.findById(ID_PHU_TRACH)).thenReturn(Optional.of(nhanVien));

        var ketQua = service.dangTin(yeuCau(1L), "7");

        assertThat(ketQua.tieuDe()).isEqualTo("Lap trinh vien Java");
        assertThat(ketQua.diaDiem()).isEqualTo("Ha Noi");
        assertThat(ketQua.idNhanVienTuyenDung()).isEqualTo(ID_PHU_TRACH);
    }

    // ------------------------------------------------------------ sua tin

    @Test
    void nhanVienPhuTrachSuaTinDangMo() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DANG_MO, phongHoatDong);

        service.capNhatTin(ID_TIN, yeuCau(1L), "7", false);

        assertThat(tin.getTieuDe()).isEqualTo("Lap trinh vien Java");
        assertThat(tin.getMoTa()).isEqualTo("Mo ta moi");
        assertThat(tin.getHinhThucLamViec()).isEqualTo(TinTuyenDung.HinhThucLamViec.HOP_DONG);
        assertThat(tin.getDonViTienTe()).isEqualTo("VND");
        assertThat(tin.getSoLuongTuyen()).isEqualTo(3);
        // Sua noi dung khong doi trang thai va nguoi phu trach
        assertThat(tin.getTrangThai()).isEqualTo(TinTuyenDung.TrangThai.DANG_MO);
        assertThat(tin.getNhanVienTuyenDung()).isSameAs(nhanVien);
        verify(tinRepository).save(tin);
    }

    @Test
    void quanTriSuaDuocTinCuaNguoiKhac() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.BAN_NHAP, phongHoatDong);

        service.capNhatTin(ID_TIN, yeuCau(1L), "99", true);

        assertThat(tin.getTieuDe()).isEqualTo("Lap trinh vien Java");
    }

    @Test
    void nhanVienKhacKhongDuocSuaTin() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DANG_MO, phongHoatDong);

        assertThatThrownBy(() -> service.capNhatTin(ID_TIN, yeuCau(1L), "8", false))
                .isInstanceOf(AccessDeniedException.class);
        assertThat(tin.getTieuDe()).isEqualTo("Tieu de cu");
        verify(tinRepository, never()).save(any());
    }

    @Test
    void khongSuaDuocTinDaDong() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DA_DONG, phongHoatDong);

        assertThatThrownBy(() -> service.capNhatTin(ID_TIN, yeuCau(1L), "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST));
        assertThat(tin.getTieuDe()).isEqualTo("Tieu de cu");
    }

    @Test
    void khongChuyenTinSangPhongNgungHoatDong() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DANG_MO, phongHoatDong);

        assertThatThrownBy(() -> service.capNhatTin(ID_TIN, yeuCau(2L), "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST))
                .hasMessageContaining("ngung hoat dong");
        assertThat(tin.getPhongBan()).isSameAs(phongHoatDong);
    }

    @Test
    void vanSuaDuocNoiDungKhiGiuNguyenPhongDaNgungHoatDong() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DANG_MO, phongNgung);

        service.capNhatTin(ID_TIN, yeuCau(2L), "7", false);

        assertThat(tin.getTieuDe()).isEqualTo("Lap trinh vien Java");
    }

    @Test
    void suaTinVoiLuongToiThieuLonHonToiDaBiTuChoi() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.DANG_MO, phongHoatDong);
        DangTinRequest r = yeuCau(1L);
        r.setLuongToiThieu(new BigDecimal("30000000"));

        assertThatThrownBy(() -> service.capNhatTin(ID_TIN, r, "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST));
        assertThat(tin.getTieuDe()).isEqualTo("Tieu de cu");
    }

    @Test
    void suaTinKhongTonTaiTraVe404() {
        when(tinRepository.timDeCapNhat(ID_TIN)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.capNhatTin(ID_TIN, yeuCau(1L), "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.NOT_FOUND));
    }

    // ------------------------------------------------------------ xoa tin

    @Test
    void xoaTinBanNhapChuaCoHoSo() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.BAN_NHAP, phongHoatDong);
        when(hoSoUngTuyenRepository.existsByTinTuyenDungIdTinTuyenDung(ID_TIN)).thenReturn(false);

        service.xoaTin(ID_TIN, "7", false);

        verify(tinRepository).delete(tin);
    }

    @Test
    void khongXoaTinDaDang() {
        tin(TinTuyenDung.TrangThai.DANG_MO, phongHoatDong);

        assertThatThrownBy(() -> service.xoaTin(ID_TIN, "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST));
        verify(tinRepository, never()).delete(any(TinTuyenDung.class));
    }

    @Test
    void khongXoaTinDaCoHoSo() {
        tin(TinTuyenDung.TrangThai.BAN_NHAP, phongHoatDong);
        when(hoSoUngTuyenRepository.existsByTinTuyenDungIdTinTuyenDung(ID_TIN)).thenReturn(true);

        assertThatThrownBy(() -> service.xoaTin(ID_TIN, "7", false))
                .satisfies(loi -> maLoi(loi, HttpStatus.CONFLICT));
        verify(tinRepository, never()).delete(any(TinTuyenDung.class));
    }

    @Test
    void nhanVienKhacKhongDuocXoaTin() {
        tin(TinTuyenDung.TrangThai.BAN_NHAP, phongHoatDong);

        assertThatThrownBy(() -> service.xoaTin(ID_TIN, "8", false))
                .isInstanceOf(AccessDeniedException.class);
        verify(tinRepository, never()).delete(any(TinTuyenDung.class));
    }

    // ------------------------------------------------------------ mo tin

    @Test
    void moLaiTinTrongPhongNgungHoatDongBiTuChoi() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.BAN_NHAP, phongNgung);

        assertThatThrownBy(() -> service.doiTrangThaiTin(ID_TIN, "7", false, true))
                .satisfies(loi -> maLoi(loi, HttpStatus.BAD_REQUEST));
        assertThat(tin.getTrangThai()).isEqualTo(TinTuyenDung.TrangThai.BAN_NHAP);
    }

    @Test
    void moTinTrongPhongDangHoatDongThanhCong() {
        TinTuyenDung tin = tin(TinTuyenDung.TrangThai.BAN_NHAP, phongHoatDong);

        service.doiTrangThaiTin(ID_TIN, "7", false, true);

        assertThat(tin.getTrangThai()).isEqualTo(TinTuyenDung.TrangThai.DANG_MO);
        assertThat(tin.getNgayDang()).isNotNull();
    }
}
