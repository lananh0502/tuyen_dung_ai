package com.example.recruitment.dto;

import java.time.LocalDateTime;

public record CvResponse(
        Long idCv,
        String tenTepGoc,
        Long kichThuocByte,
        LocalDateTime ngayTao
) {
}
