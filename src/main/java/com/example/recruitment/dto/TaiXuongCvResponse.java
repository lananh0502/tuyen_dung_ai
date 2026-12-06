package com.example.recruitment.dto;

import org.springframework.core.io.Resource;

public record TaiXuongCvResponse(
        Resource tep,
        String tenTepGoc,
        long kichThuocByte
) {
}
