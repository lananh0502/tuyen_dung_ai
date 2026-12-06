package com.example.recruitment.dto;

import com.example.recruitment.model.DanhGiaPhongVan;
import java.time.LocalDateTime;

public record KetQuaPhongVanUngVienResponse(
        Long idDanhGiaPhongVan,
        Long idHoSoUngTuyen,
        Long idLichPhongVan,
        String tieuDeTin,
        Integer soVong,
        LocalDateTime thoiGianPhongVan,
        DanhGiaPhongVan.KetLuan ketLuan,
        String loiNhanUngVien,
        LocalDateTime ngayCongBo
) {
}