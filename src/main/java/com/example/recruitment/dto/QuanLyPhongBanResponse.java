package com.example.recruitment.dto;

import com.example.recruitment.model.PhongBan;

public record QuanLyPhongBanResponse(Long idPhongBan, String maPhongBan, String tenPhongBan,
        String moTa, PhongBan.TrangThai trangThai) {
}
