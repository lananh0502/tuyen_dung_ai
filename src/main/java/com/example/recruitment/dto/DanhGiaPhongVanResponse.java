package com.example.recruitment.dto;

import com.example.recruitment.model.DanhGiaPhongVan;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DanhGiaPhongVanResponse(
        Long idDanhGiaPhongVan,
        Long idLichPhongVan,
        Long idNguoiDanhGia,
        BigDecimal diemChuyenMon,
        BigDecimal diemGiaoTiep,
        BigDecimal diemThaiDo,
        String nhanXet,
        DanhGiaPhongVan.KetLuan ketLuan,
        LocalDateTime ngayTao,
        String loiNhanUngVien,
        LocalDateTime ngayCongBo
) {
    public DanhGiaPhongVanResponse(
            Long idDanhGiaPhongVan,
            Long idLichPhongVan,
            Long idNguoiDanhGia,
            BigDecimal diemChuyenMon,
            BigDecimal diemGiaoTiep,
            BigDecimal diemThaiDo,
            String nhanXet,
            DanhGiaPhongVan.KetLuan ketLuan,
            LocalDateTime ngayTao) {

        this(
                idDanhGiaPhongVan,
                idLichPhongVan,
                idNguoiDanhGia,
                diemChuyenMon,
                diemGiaoTiep,
                diemThaiDo,
                nhanXet,
                ketLuan,
                ngayTao,
                null,
                null
        );
    }
}