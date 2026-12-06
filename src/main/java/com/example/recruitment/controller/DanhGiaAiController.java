package com.example.recruitment.controller;

import com.example.recruitment.dto.DanhGiaAiResponse;
import com.example.recruitment.dto.TaoDanhGiaAiRequest;
import com.example.recruitment.service.DanhGiaAiService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import com.example.recruitment.service.XuLyDanhGiaAiService;

@RestController
@RequestMapping("/api/v1/danh-gia-ai")
public class DanhGiaAiController {
    private final XuLyDanhGiaAiService xuLyService;
    private final DanhGiaAiService danhGiaService;

    public DanhGiaAiController(
            DanhGiaAiService danhGiaService,
            XuLyDanhGiaAiService xuLyService) {

        this.danhGiaService = danhGiaService;
        this.xuLyService = xuLyService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
    public ResponseEntity<DanhGiaAiResponse> taoYeuCau(
            @Valid @RequestBody TaoDanhGiaAiRequest request,
            Authentication authentication) {

        boolean laQuanTri = authentication.getAuthorities()
                .stream()
                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(danhGiaService.taoYeuCau(
                        request,
                        authentication.getName(),
                        laQuanTri));
    }

    @PostMapping("/{id}/xu-ly")
    @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
    public ResponseEntity<KetQuaDanhGiaAiResponse> xuLy(
            @PathVariable("id") Long id,
            Authentication authentication) {

        boolean laQuanTri = authentication.getAuthorities()
                .stream()
                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

        return ResponseEntity.ok(
                xuLyService.xuLy(
                        id,
                        authentication.getName(),
                        laQuanTri));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
    public ResponseEntity<KetQuaDanhGiaAiResponse> layKetQua(
            @PathVariable("id") Long id,
            Authentication authentication) {

        boolean laQuanTri = authentication.getAuthorities()
                .stream()
                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

        return ResponseEntity.ok(
                xuLyService.layKetQua(
                        id,
                        authentication.getName(),
                        laQuanTri));
    }
}