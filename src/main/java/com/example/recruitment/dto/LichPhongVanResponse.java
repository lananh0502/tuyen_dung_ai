package com.example.recruitment.dto;

import com.example.recruitment.model.LichPhongVan;
import java.time.LocalDateTime;

public record LichPhongVanResponse(
        Long idLichPhongVan,
        Long idHoSoUngTuyen,
        Long idNguoiPhongVan,
        Integer soVong,
        LocalDateTime thoiGianBatDau,
        LocalDateTime thoiGianKetThuc,
        LichPhongVan.HinhThuc hinhThuc,
        String duongDanCuocHop,
        String diaDiem,
        String huongDan,
        LichPhongVan.TrangThai trangThai,
        Long idNguoiTao
) {
    // Giu cac doan code cu dung 11 tham so.
    public LichPhongVanResponse(
            Long idLichPhongVan,
            Long idHoSoUngTuyen,
            Long idNguoiPhongVan,
            Integer soVong,
            LocalDateTime thoiGianBatDau,
            LocalDateTime thoiGianKetThuc,
            LichPhongVan.HinhThuc hinhThuc,
            String duongDanCuocHop,
            String diaDiem,
            String huongDan,
            LichPhongVan.TrangThai trangThai) {

        this(
                idLichPhongVan,
                idHoSoUngTuyen,
                idNguoiPhongVan,
                soVong,
                thoiGianBatDau,
                thoiGianKetThuc,
                hinhThuc,
                duongDanCuocHop,
                diaDiem,
                huongDan,
                trangThai,
                null
        );
    }
}