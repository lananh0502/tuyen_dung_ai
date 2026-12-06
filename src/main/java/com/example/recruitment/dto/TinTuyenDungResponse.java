package com.example.recruitment.dto;

import com.example.recruitment.model.TinTuyenDung;

public record TinTuyenDungResponse(
        Long idTinTuyenDung,
        String tieuDe,
        String diaDiem,
        TinTuyenDung.TrangThai trangThai,
        Long idPhongBan,
        Long idNhanVienTuyenDung
) {
}
