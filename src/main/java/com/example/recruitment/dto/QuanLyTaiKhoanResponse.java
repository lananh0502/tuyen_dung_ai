package com.example.recruitment.dto;
import com.example.recruitment.model.NguoiDung;
public record QuanLyTaiKhoanResponse(Long idNguoiDung, String hoTen, String thuDienTu,
 String maVaiTro, NguoiDung.TrangThai trangThai) {}
