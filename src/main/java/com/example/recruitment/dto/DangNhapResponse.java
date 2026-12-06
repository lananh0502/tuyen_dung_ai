package com.example.recruitment.dto;

public record DangNhapResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        Long idNguoiDung,
        String hoTen,
        String maVaiTro
) {
}
