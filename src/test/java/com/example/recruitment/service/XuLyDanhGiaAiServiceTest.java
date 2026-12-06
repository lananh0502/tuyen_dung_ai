package com.example.recruitment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import com.example.recruitment.model.DanhGiaAi;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.DanhGiaAiRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.PlatformTransactionManager;

/** Kiem tra viec kiem duyet ket qua Gemini truoc khi luu diem. */
@ExtendWith(MockitoExtension.class)
class XuLyDanhGiaAiServiceTest {

    private static final Long ID_DANH_GIA = 1L;
    private static final String ID_NHAN_VIEN = "10";
    private static final String DAU_VAO = "{\"noiDungCv\":\"...\"}";

    @Mock DanhGiaAiRepository danhGiaRepository;
    @Mock GeminiService geminiService;
    @Mock PlatformTransactionManager transactionManager;

    private XuLyDanhGiaAiService service;
    private DanhGiaAi danhGia;

    @BeforeEach
    void setUp() {
        service = new XuLyDanhGiaAiService(danhGiaRepository, geminiService, new ObjectMapper(), transactionManager);

        NguoiDung nhanVien = new NguoiDung();
        nhanVien.setIdNguoiDung(Long.valueOf(ID_NHAN_VIEN));
        TinTuyenDung tin = new TinTuyenDung();
        tin.setNhanVienTuyenDung(nhanVien);
        HoSoUngTuyen hoSo = new HoSoUngTuyen();
        hoSo.setIdHoSoUngTuyen(7L);
        hoSo.setTinTuyenDung(tin);

        danhGia = new DanhGiaAi();
        danhGia.setHoSoUngTuyen(hoSo);
        danhGia.setTrangThai(DanhGiaAi.TrangThai.CHO_XU_LY);
        danhGia.setBanChupDauVao(DAU_VAO);

        lenient().when(danhGiaRepository.timDeXuLy(ID_DANH_GIA)).thenReturn(Optional.of(danhGia));
        lenient().when(danhGiaRepository.findById(ID_DANH_GIA)).thenReturn(Optional.of(danhGia));
        lenient().when(geminiService.getTenMoHinh()).thenReturn("gemini-test");
    }

    private static String json(String diem, String tomTat) {
        return """
                {"diemPhuHop": %s,
                 "diemPhuHopChiTiet": "Co 2 nam Java",
                 "diemConThieu": "Chua co Docker",
                 "tomTat": %s}
                """.formatted(diem, tomTat);
    }

    private KetQuaDanhGiaAiResponse xuLyVoiPhanHoi(String phanHoi) {
        when(geminiService.danhGia(DAU_VAO)).thenReturn(phanHoi);
        return service.xuLy(ID_DANH_GIA, ID_NHAN_VIEN, false);
    }

    @Test
    void ketQuaHopLeThiLuuDiemVaHoanThanh() {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json("85.456", "\"Phu hop kha\""));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.HOAN_THANH);
        assertThat(kq.diemPhuHop()).isEqualByComparingTo("85.46");
        assertThat(kq.diemPhuHopChiTiet()).isEqualTo("Co 2 nam Java");
        assertThat(kq.diemConThieu()).isEqualTo("Chua co Docker");
        assertThat(kq.thongBaoLoi()).isNull();
        assertThat(kq.ngayHoanThanh()).isNotNull();
        assertThat(danhGia.getTenMoHinh()).isEqualTo("gemini-test");
        assertThat(danhGia.getDuLieuKetQua()).contains("Phu hop kha");
        verify(danhGiaRepository).save(danhGia);
    }

    @Test
    void chapNhanJsonBocTrongKhoiMarkdown() {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi("```json\n" + json("70", "\"Tam on\"") + "\n```");

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.HOAN_THANH);
        assertThat(kq.diemPhuHop()).isEqualByComparingTo("70");
    }

    @ParameterizedTest
    @ValueSource(strings = { "0", "100" })
    void chapNhanDiemOBien(String diem) {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json(diem, "\"x\""));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.HOAN_THANH);
        assertThat(kq.diemPhuHop()).isEqualByComparingTo(diem);
    }

    @ParameterizedTest
    @ValueSource(strings = { "-1", "100.01", "250" })
    void diemNgoaiKhoang0Den100ThiThatBai(String diem) {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json(diem, "\"x\""));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.THAT_BAI);
        assertThat(kq.thongBaoLoi()).contains("0 den 100");
        assertThat(danhGia.getDiemPhuHop()).isNull();
    }

    @Test
    void diemDangChuoiThiThatBai() {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json("\"80\"", "\"x\""));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.THAT_BAI);
        assertThat(kq.thongBaoLoi()).contains("diemPhuHop");
    }

    @ParameterizedTest
    @ValueSource(strings = { "\"\"", "\"   \"", "null", "123" })
    void thieuNoiDungTomTatThiThatBai(String tomTat) {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json("80", tomTat));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.THAT_BAI);
        assertThat(kq.thongBaoLoi()).contains("tomTat");
        assertThat(danhGia.getDiemPhuHop()).isNull();
    }

    @ParameterizedTest
    @ValueSource(strings = { "Xin loi, toi khong the danh gia CV nay.", "[1, 2, 3]" })
    void phanHoiKhongPhaiJsonObjectThiThatBai(String phanHoi) {
        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(phanHoi);

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.THAT_BAI);
        assertThat(kq.thongBaoLoi()).isNotBlank();
    }

    @Test
    void loiGoiGeminiThiThatBaiVaGhiThongBao() {
        when(geminiService.danhGia(anyString())).thenThrow(new RuntimeException("Gemini tra ve HTTP 429"));

        KetQuaDanhGiaAiResponse kq = service.xuLy(ID_DANH_GIA, ID_NHAN_VIEN, false);

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.THAT_BAI);
        assertThat(kq.thongBaoLoi()).isEqualTo("Gemini tra ve HTTP 429");
        verify(danhGiaRepository).save(danhGia);
    }

    @Test
    void yeuCauThatBaiDuocXuLyLai() {
        danhGia.setTrangThai(DanhGiaAi.TrangThai.THAT_BAI);
        danhGia.setThongBaoLoi("loi cu");

        KetQuaDanhGiaAiResponse kq = xuLyVoiPhanHoi(json("60", "\"x\""));

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.HOAN_THANH);
        assertThat(kq.thongBaoLoi()).isNull();
    }

    @ParameterizedTest
    @EnumSource(value = DanhGiaAi.TrangThai.class, names = { "DANG_XU_LY", "HOAN_THANH" })
    void khongXuLyLaiYeuCauDangChayHoacDaXong(DanhGiaAi.TrangThai trangThai) {
        danhGia.setTrangThai(trangThai);

        assertThatThrownBy(() -> service.xuLy(ID_DANH_GIA, ID_NHAN_VIEN, false))
                .hasMessageContaining("da xu ly hoac dang duoc xu ly");
        verify(geminiService, never()).danhGia(anyString());
        assertThat(danhGia.getTrangThai()).isEqualTo(trangThai);
    }

    @Test
    void nhanVienKhongPhuTrachThiKhongDuocXuLy() {
        assertThatThrownBy(() -> service.xuLy(ID_DANH_GIA, "99", false))
                .isInstanceOf(AccessDeniedException.class);
        verify(geminiService, never()).danhGia(anyString());
        verify(danhGiaRepository, never()).save(any());
    }

    @Test
    void quanTriDuocXuLyMoiYeuCau() {
        when(geminiService.danhGia(DAU_VAO)).thenReturn(json("90", "\"x\""));

        KetQuaDanhGiaAiResponse kq = service.xuLy(ID_DANH_GIA, "1", true);

        assertThat(kq.trangThai()).isEqualTo(DanhGiaAi.TrangThai.HOAN_THANH);
        assertThat(kq.diemPhuHop()).isEqualByComparingTo(new BigDecimal("90"));
    }
}
