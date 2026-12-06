package com.example.recruitment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CongBoKetQuaRequest(
        @NotBlank(message = "Vui long nhap loi nhan cho ung vien")
        @Size(
                max = 5000,
                message = "Loi nhan khong duoc vuot qua 5000 ky tu"
        )
        String loiNhanUngVien
) {
}