package com.example.recruitment.dto;

import com.example.recruitment.model.HoSoUngTuyen;

import java.math.BigDecimal;
import java.util.List;

public record ThongKeQuanTriResponse(
        String thang,
        Long idPhongBan,
        long soTinDangMo,
        long soHoSo,
        long soLichPhongVan,
        long soHoSoTrungTuyen,
        List<HoSoTheoPhongBan> hoSoTheoPhongBan,
        List<HoSoTheoTrangThai> hoSoTheoTrangThai
) {
    public record HoSoTheoPhongBan(
            Long idPhongBan,
            String maPhongBan,
            String tenPhongBan,
            long soHoSo
    ) {
    }

    public record HoSoTheoTrangThai(
            HoSoUngTuyen.TrangThai trangThai,
            long soHoSo,
            BigDecimal tyLe
    ) {
    }
}