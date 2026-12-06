package com.example.recruitment.dto;

import com.example.recruitment.model.DanhGiaAi;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record KetQuaDanhGiaAiResponse(
        Long idDanhGiaAi,
        Long idHoSoUngTuyen,
        DanhGiaAi.TrangThai trangThai,
        BigDecimal diemPhuHop,
        String diemPhuHopChiTiet,
        String diemConThieu,
        String thongBaoLoi,
        LocalDateTime ngayHoanThanh
) {
}
