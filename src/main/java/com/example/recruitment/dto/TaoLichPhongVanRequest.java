package com.example.recruitment.dto;

import com.example.recruitment.model.LichPhongVan;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record TaoLichPhongVanRequest(
        @NotNull @Positive Long idHoSoUngTuyen,
        @NotNull @Positive Long idNguoiPhongVan,
        @NotNull @Min(1) Integer soVong,
        @NotNull @Future LocalDateTime thoiGianBatDau,
        @NotNull LocalDateTime thoiGianKetThuc,
        @NotNull LichPhongVan.HinhThuc hinhThuc,
        @Size(max = 1000) String duongDanCuocHop,
        @Size(max = 255) String diaDiem,
        @Size(max = 5000) String huongDan
) {
}
