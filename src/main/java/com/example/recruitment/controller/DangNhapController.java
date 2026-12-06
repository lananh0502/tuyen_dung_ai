package com.example.recruitment.controller;

import com.example.recruitment.dto.DangNhapRequest;
import com.example.recruitment.dto.DangNhapResponse;
import com.example.recruitment.service.DangNhapService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class DangNhapController {

    private final DangNhapService dangNhapService;

    public DangNhapController(DangNhapService dangNhapService) {
        this.dangNhapService = dangNhapService;
    }

    @PostMapping("/dang-nhap")
    public ResponseEntity<DangNhapResponse> dangNhap(
            @Valid @RequestBody DangNhapRequest request) {

        return ResponseEntity.ok(
                dangNhapService.dangNhap(request)
        );
    }
}
