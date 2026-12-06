package com.example.recruitment.dto;

import com.example.recruitment.model.DanhGiaPhongVan;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record TaoDanhGiaPhongVanRequest(
        @NotNull @Positive
        Long idLichPhongVan,

        @NotNull
        @DecimalMin("0.00") @DecimalMax("10.00")
        @Digits(integer = 2, fraction = 2)
        BigDecimal diemChuyenMon,

        @NotNull
        @DecimalMin("0.00") @DecimalMax("10.00")
        @Digits(integer = 2, fraction = 2)
        BigDecimal diemGiaoTiep,

        @NotNull
        @DecimalMin("0.00") @DecimalMax("10.00")
        @Digits(integer = 2, fraction = 2)
        BigDecimal diemThaiDo,

        @NotBlank @Size(max = 5000)
        String nhanXet,

        @NotNull
        DanhGiaPhongVan.KetLuan ketLuan
) {
}
