package com.example.recruitment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.HoSoUngTuyen.TrangThai;
import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.model.LichPhongVan;
import com.example.recruitment.model.LichSuTrangThai;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.CvRepository;
import com.example.recruitment.repository.HoSoUngTuyenRepository;
import com.example.recruitment.repository.HoSoUngVienRepository;
import com.example.recruitment.repository.LichPhongVanRepository;
import com.example.recruitment.repository.LichSuTrangThaiRepository;
import com.example.recruitment.repository.TinTuyenDungRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

/** Kiem tra quy tac chuyen trang thai va rut ho so ung tuyen. */
@ExtendWith(MockitoExtension.class)
class HoSoUngTuyenServiceTest {

    private static final Long ID_HO_SO = 1L;
    private static final Long ID_NHAN_VIEN_PHU_TRACH = 10L;
    private static final Long ID_UNG_VIEN = 5L;

    /** Cac buoc chuyen hop le theo quy trinh tuyen dung. */
    private static final List<TrangThai[]> CHUYEN_HOP_LE = List.of(
            new TrangThai[] { TrangThai.DA_NOP, TrangThai.SANG_LOC },
            new TrangThai[] { TrangThai.DA_NOP, TrangThai.TU_CHOI },
            new TrangThai[] { TrangThai.SANG_LOC, TrangThai.PHONG_VAN },
            new TrangThai[] { TrangThai.SANG_LOC, TrangThai.TU_CHOI },
            new TrangThai[] { TrangThai.PHONG_VAN, TrangThai.DE_NGHI_TUYEN },
            new TrangThai[] { TrangThai.PHONG_VAN, TrangThai.TU_CHOI },
            new TrangThai[] { TrangThai.DE_NGHI_TUYEN, TrangThai.TRUNG_TUYEN },
            new TrangThai[] { TrangThai.DE_NGHI_TUYEN, TrangThai.TU_CHOI });

    @Mock HoSoUngTuyenRepository hoSoRepository;
    @Mock TinTuyenDungRepository tinRepository;
    @Mock CvRepository cvRepository;
    @Mock HoSoUngVienRepository hoSoUngVienRepository;
    @Mock LichSuTrangThaiRepository lichSuRepository;
    @Mock LichPhongVanRepository lichPhongVanRepository;

    private HoSoUngTuyenService service;
    private HoSoUngTuyen hoSo;

    @BeforeEach
    void setUp() {
        service = new HoSoUngTuyenService(hoSoRepository, tinRepository, cvRepository,
                hoSoUngVienRepository, new ObjectMapper(), lichSuRepository, lichPhongVanRepository);

        NguoiDung nhanVien = new NguoiDung();
        nhanVien.setIdNguoiDung(ID_NHAN_VIEN_PHU_TRACH);
        TinTuyenDung tin = new TinTuyenDung();
        tin.setNhanVienTuyenDung(nhanVien);
        HoSoUngVien ungVien = new HoSoUngVien();
        ReflectionTestUtils.setField(ungVien, "idUngVien", ID_UNG_VIEN);

        hoSo = new HoSoUngTuyen();
        hoSo.setIdHoSoUngTuyen(ID_HO_SO);
        hoSo.setTinTuyenDung(tin);
        hoSo.setUngVien(ungVien);
        lenient().when(hoSoRepository.timDeCapNhat(ID_HO_SO)).thenReturn(Optional.of(hoSo));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private static void dangNhap(Long id, String vaiTro) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                String.valueOf(id), null, List.of(new SimpleGrantedAuthority("ROLE_" + vaiTro))));
    }

    private static boolean laHopLe(TrangThai cu, TrangThai moi) {
        return CHUYEN_HOP_LE.stream().anyMatch(c -> c[0] == cu && c[1] == moi);
    }

    static Stream<Arguments> chuyenHopLe() {
        return CHUYEN_HOP_LE.stream().map(c -> Arguments.of(c[0], c[1]));
    }

    /** Moi cap (cu, moi) khac nhau khong nam trong danh sach hop le. */
    static Stream<Arguments> chuyenKhongHopLe() {
        List<Arguments> ds = new ArrayList<>();
        for (TrangThai cu : TrangThai.values()) {
            for (TrangThai moi : TrangThai.values()) {
                if (cu != moi && !laHopLe(cu, moi)) {
                    ds.add(Arguments.of(cu, moi));
                }
            }
        }
        return ds.stream();
    }

    // ===== Nhan vien cap nhat trang thai =====

    private HoSoUngTuyen capNhat(TrangThai moi) {
        dangNhap(ID_NHAN_VIEN_PHU_TRACH, "NHAN_VIEN_TUYEN_DUNG");
        return service.capNhatTrangThai(ID_HO_SO, moi, "ly do", String.valueOf(ID_NHAN_VIEN_PHU_TRACH));
    }

    @ParameterizedTest(name = "{0} -> {1}")
    @MethodSource("chuyenHopLe")
    void choPhepBuocChuyenHopLeVaGhiLichSu(TrangThai cu, TrangThai moi) {
        hoSo.setTrangThai(cu);

        HoSoUngTuyen ketQua = capNhat(moi);

        assertThat(ketQua.getTrangThai()).isEqualTo(moi);
        ArgumentCaptor<LichSuTrangThai> lichSu = ArgumentCaptor.forClass(LichSuTrangThai.class);
        verify(lichSuRepository).save(lichSu.capture());
        assertThat(lichSu.getValue().getTrangThaiCu()).isEqualTo(cu);
        assertThat(lichSu.getValue().getTrangThaiMoi()).isEqualTo(moi);
        assertThat(lichSu.getValue().getIdNguoiThayDoi()).isEqualTo(ID_NHAN_VIEN_PHU_TRACH);
        assertThat(lichSu.getValue().getLyDo()).isEqualTo("ly do");
    }

    @ParameterizedTest(name = "{0} -> {1}")
    @MethodSource("chuyenKhongHopLe")
    void tuChoiBuocChuyenKhongHopLe(TrangThai cu, TrangThai moi) {
        hoSo.setTrangThai(cu);

        assertThatThrownBy(() -> capNhat(moi))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Khong duoc chuyen");

        assertThat(hoSo.getTrangThai()).isEqualTo(cu);
        verify(hoSoRepository, never()).save(any());
        verify(lichSuRepository, never()).save(any());
    }

    @ParameterizedTest
    @EnumSource(TrangThai.class)
    void tuChoiKhiTrangThaiMoiTrungTrangThaiCu(TrangThai trangThai) {
        hoSo.setTrangThai(trangThai);

        assertThatThrownBy(() -> capNhat(trangThai))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("da o trang thai nay");
    }

    @Test
    void tuChoiKhiKhongChonTrangThaiMoi() {
        hoSo.setTrangThai(TrangThai.DA_NOP);

        assertThatThrownBy(() -> capNhat(null)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void khongDuocDeNghiTuyenKhiConLichPhongVanChuaXong() {
        hoSo.setTrangThai(TrangThai.PHONG_VAN);
        LichPhongVan lich = new LichPhongVan();
        lich.setTrangThai(LichPhongVan.TrangThai.DA_LEN_LICH);
        when(lichPhongVanRepository.findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(
                ID_HO_SO, LichPhongVan.TrangThai.DA_LEN_LICH)).thenReturn(List.of(lich));

        assertThatThrownBy(() -> capNhat(TrangThai.DE_NGHI_TUYEN))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("lich phong van");
        assertThat(hoSo.getTrangThai()).isEqualTo(TrangThai.PHONG_VAN);
    }

    @Test
    void tuChoiHoSoThiHuyCacLichPhongVanConLai() {
        hoSo.setTrangThai(TrangThai.PHONG_VAN);
        LichPhongVan lich = new LichPhongVan();
        lich.setTrangThai(LichPhongVan.TrangThai.DA_LEN_LICH);
        when(lichPhongVanRepository.findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(
                ID_HO_SO, LichPhongVan.TrangThai.DA_LEN_LICH)).thenReturn(List.of(lich));

        capNhat(TrangThai.TU_CHOI);

        assertThat(lich.getTrangThai()).isEqualTo(LichPhongVan.TrangThai.DA_HUY);
        verify(lichPhongVanRepository).saveAll(List.of(lich));
    }

    @Test
    void nhanVienKhongPhuTrachTinThiKhongDuocCapNhat() {
        dangNhap(99L, "NHAN_VIEN_TUYEN_DUNG");
        hoSo.setTrangThai(TrangThai.DA_NOP);

        assertThatThrownBy(() -> service.capNhatTrangThai(ID_HO_SO, TrangThai.SANG_LOC, null, "99"))
                .isInstanceOf(AccessDeniedException.class);
        verify(hoSoRepository, never()).save(any());
    }

    @Test
    void khongDuocCapNhatThayNguoiKhac() {
        dangNhap(ID_NHAN_VIEN_PHU_TRACH, "NHAN_VIEN_TUYEN_DUNG");
        hoSo.setTrangThai(TrangThai.DA_NOP);

        assertThatThrownBy(() -> service.capNhatTrangThai(ID_HO_SO, TrangThai.SANG_LOC, null, "77"))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void ungVienKhongDuocCapNhatTrangThai() {
        dangNhap(ID_UNG_VIEN, "UNG_VIEN");
        hoSo.setTrangThai(TrangThai.DA_NOP);

        assertThatThrownBy(() -> service.capNhatTrangThai(
                ID_HO_SO, TrangThai.SANG_LOC, null, String.valueOf(ID_UNG_VIEN)))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void quanTriDuocCapNhatHoSoCuaMoiTin() {
        dangNhap(1L, "QUAN_TRI");
        hoSo.setTrangThai(TrangThai.DA_NOP);

        service.capNhatTrangThai(ID_HO_SO, TrangThai.SANG_LOC, null, "1");

        assertThat(hoSo.getTrangThai()).isEqualTo(TrangThai.SANG_LOC);
    }

    // ===== Ung vien rut ho so =====

    private static final Set<TrangThai> DUOC_RUT = EnumSet.of(
            TrangThai.DA_NOP, TrangThai.SANG_LOC, TrangThai.PHONG_VAN, TrangThai.DE_NGHI_TUYEN);

    @ParameterizedTest
    @EnumSource(value = TrangThai.class, names = { "DA_NOP", "SANG_LOC", "PHONG_VAN", "DE_NGHI_TUYEN" })
    void duocRutKhiHoSoChuaKetThuc(TrangThai cu) {
        hoSo.setTrangThai(cu);

        service.rutHoSo(ID_HO_SO, String.valueOf(ID_UNG_VIEN));

        assertThat(hoSo.getTrangThai()).isEqualTo(TrangThai.DA_RUT);
        ArgumentCaptor<LichSuTrangThai> lichSu = ArgumentCaptor.forClass(LichSuTrangThai.class);
        verify(lichSuRepository).save(lichSu.capture());
        assertThat(lichSu.getValue().getTrangThaiCu()).isEqualTo(cu);
        assertThat(lichSu.getValue().getTrangThaiMoi()).isEqualTo(TrangThai.DA_RUT);
        verify(lichPhongVanRepository).findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(
                eq(ID_HO_SO), eq(LichPhongVan.TrangThai.DA_LEN_LICH));
    }

    @ParameterizedTest
    @EnumSource(value = TrangThai.class, names = { "TRUNG_TUYEN", "TU_CHOI", "DA_RUT" })
    void khongDuocRutKhiHoSoDaKetThuc(TrangThai cu) {
        assertThat(DUOC_RUT).doesNotContain(cu);
        hoSo.setTrangThai(cu);

        assertThatThrownBy(() -> service.rutHoSo(ID_HO_SO, String.valueOf(ID_UNG_VIEN)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(hoSo.getTrangThai()).isEqualTo(cu);
        verify(hoSoRepository, never()).save(any());
    }

    @Test
    void khongDuocRutHoSoCuaNguoiKhac() {
        hoSo.setTrangThai(TrangThai.DA_NOP);

        assertThatThrownBy(() -> service.rutHoSo(ID_HO_SO, "6"))
                .isInstanceOf(AccessDeniedException.class);
        verify(lichPhongVanRepository, never())
                .findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(anyLong(), any());
    }
}
