package com.example.recruitment.dto;

import com.example.recruitment.model.DanhGiaAi;
import java.time.LocalDateTime;

public record DanhGiaAiResponse(
        Long idDanhGiaAi,
        Long idHoSoUngTuyen,
        DanhGiaAi.TrangThai trangThai,
        LocalDateTime ngayTao
) {
}
