package com.example.recruitment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.recruitment.dto.DangTinRequest;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.PhongBan;
import com.example.recruitment.model.TinTuyenDung;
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
import org.springframework.web.server.ResponseStatusException;

/** Khong duoc dang hoac mo lai tin trong phong ban da ngung hoat dong. */
@ExtendWith(MockitoExtension.class)
class TinTuyenDungServiceTest {

    @Mock
    private TinTuyenDungRepository tinRepository;
    @Mock
    private PhongBanRepository phongBanRepository;
    @Mock
    private NguoiDungRepository nguoiDungRepository;
    @InjectMocks
    private TinTuyenDungService service;

    private NguoiDung nhanVien;

    @BeforeEach
    void chuanBi() {
        nhanVien = new NguoiDung();
        nhanVien.setIdNguoiDung(7L);
    }

    private static PhongBan phongBan(PhongBan.TrangThai trangThai) {
        PhongBan pb = new PhongBan();
        pb.setMaPhongBan("PB");
        pb.setTenPhongBan("Phong thu");
        pb.setTrangThai(trangThai);
        return pb;
    }

    private static DangTinRequest yeuCauDangTin() {
        DangTinRequest r = new DangTinRequest();
        r.setIdPhongBan(1L);
        r.setTieuDe("Lap trinh vien Java");
        r.setMoTa("Mo ta");
        r.setYeuCau("Yeu cau");
        r.setDiaDiem("Ha Noi");
        r.setHinhThucLamViec(TinTuyenDung.HinhThucLamViec.HOP_DONG);
        r.setLuongToiThieu(new BigDecimal("10000000"));
        r.setLuongToiDa(new BigDecimal("20000000"));
        r.setHanNopHoSo(LocalDateTime.now().plusDays(10));
        return r;
    }

    private TinTuyenDung tinNhap(PhongBan pb) {
        TinTuyenDung tin = new TinTuyenDung();
        tin.setIdTinTuyenDung(5L);
        tin.setPhongBan(pb);
        tin.setNhanVienTuyenDung(nhanVien);
        tin.setTrangThai(TinTuyenDung.TrangThai.BAN_NHAP);
        tin.setHanNopHoSo(LocalDateTime.now().plusDays(10));
        return tin;
    }

    @Test
    void danhSachPhongBanDangTinChiGomPhongDangHoatDong() {
        when(phongBanRepository.findByTrangThaiOrderByTenPhongBanAsc(PhongBan.TrangThai.HOAT_DONG))
                .thenReturn(List.of(phongBan(PhongBan.TrangThai.HOAT_DONG)));

        List<Map<String, Object>> ds = service.layPhongBanDangTin();

        assertThat(ds).hasSize(1).first().extracting(m -> m.get("tenPhongBan")).isEqualTo("Phong thu");
        verify(phongBanRepository, never()).findAll(any(org.springframework.data.domain.Sort.class));
    }

    @Test
    void dangTinVaoPhongNgungHoatDongBiTuChoi() {
        when(nguoiDungRepository.findById(7L)).thenReturn(Optional.of(nhanVien));
        when(phongBanRepository.findById(1L))
                .thenReturn(Optional.of(phongBan(PhongBan.TrangThai.NGUNG_HOAT_DONG)));

        assertThatThrownBy(() -> service.dangTin(yeuCauDangTin(), "7"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("ngung hoat dong");
        verify(tinRepository, never()).save(any());
    }

    @Test
    void dangTinHopDongVaoPhongDangHoatDongThanhCong() {
        PhongBan pb = phongBan(PhongBan.TrangThai.HOAT_DONG);
        when(nguoiDungRepository.findById(7L)).thenReturn(Optional.of(nhanVien));
        when(phongBanRepository.findById(1L)).thenReturn(Optional.of(pb));
        when(tinRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        service.dangTin(yeuCauDangTin(), "7");

        verify(tinRepository).save(any(TinTuyenDung.class));
    }

    @Test
    void moLaiTinTrongPhongNgungHoatDongBiTuChoi() {
        TinTuyenDung tin = tinNhap(phongBan(PhongBan.TrangThai.NGUNG_HOAT_DONG));
        when(tinRepository.findById(5L)).thenReturn(Optional.of(tin));

        assertThatThrownBy(() -> service.doiTrangThaiTin(5L, "7", false, true))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("ngung hoat dong");
        assertThat(tin.getTrangThai()).isEqualTo(TinTuyenDung.TrangThai.BAN_NHAP);
    }

    @Test
    void moTinTrongPhongDangHoatDongThanhCong() {
        TinTuyenDung tin = tinNhap(phongBan(PhongBan.TrangThai.HOAT_DONG));
        when(tinRepository.findById(5L)).thenReturn(Optional.of(tin));

        service.doiTrangThaiTin(5L, "7", false, true);

        assertThat(tin.getTrangThai()).isEqualTo(TinTuyenDung.TrangThai.DANG_MO);
        assertThat(tin.getNgayDang()).isNotNull();
    }
}
