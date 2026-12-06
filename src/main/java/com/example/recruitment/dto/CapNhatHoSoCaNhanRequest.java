package com.example.recruitment.dto;
import jakarta.validation.constraints.*;
public record CapNhatHoSoCaNhanRequest(
 @NotBlank @Size(max=150) String hoTen,
 @Size(max=20) String soDienThoai,
 @Size(max=200) String tieuDeHoSo,
 @Size(max=255) String diaChi,
 @Size(max=10000) String gioiThieu,
 @Size(max=10000) String hocVan,
 @Size(max=10000) String kinhNghiem,
 @Size(max=10000) String kyNang) {}
