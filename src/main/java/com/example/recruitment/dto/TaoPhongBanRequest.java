package com.example.recruitment.dto;

import com.example.recruitment.model.PhongBan;
import jakarta.validation.constraints.*;

public record TaoPhongBanRequest(@NotBlank @Size(max = 30) String maPhongBan,
        @NotBlank @Size(max = 150) String tenPhongBan, @Size(max = 10000) String moTa,
        @NotNull PhongBan.TrangThai trangThai) {
}
