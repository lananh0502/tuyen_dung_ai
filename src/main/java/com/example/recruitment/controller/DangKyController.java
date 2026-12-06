package com.example.recruitment.controller;

import com.example.recruitment.dto.DangKyRequest;
import com.example.recruitment.dto.DangKyResponse;
import com.example.recruitment.service.DangKyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class DangKyController {

    private final DangKyService dangKyService;

    public DangKyController(DangKyService dangKyService) {
        this.dangKyService = dangKyService;
    }

    @PostMapping(
            value = "/dang-ky",
            consumes = "application/json"
    )
    public ResponseEntity<DangKyResponse> dangKy(
            @Valid @RequestBody DangKyRequest request) {

        DangKyResponse response = dangKyService.dangKy(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> xuLyLoi(
            ResponseStatusException exception) {

        String thongBao = exception.getReason() == null
                ? "Yeu cau khong hop le"
                : exception.getReason();

        return ResponseEntity.status(exception.getStatusCode())
                .body(Map.of("thongBao", thongBao));
    }
}
