package com.example.recruitment.controller;

import com.example.recruitment.dto.LichPhongVanResponse;
import com.example.recruitment.dto.TaoLichPhongVanRequest;
import com.example.recruitment.service.LichPhongVanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/lich-phong-van")
public class LichPhongVanController {

        private final LichPhongVanService lichService;

        public LichPhongVanController(
                        LichPhongVanService lichService) {
                this.lichService = lichService;
        }

        @PostMapping
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<LichPhongVanResponse> taoLich(
                        @Valid @RequestBody TaoLichPhongVanRequest request,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> "ROLE_QUAN_TRI".equals(
                                                quyen.getAuthority()));

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(lichService.taoLich(
                                                request,
                                                authentication.getName(),
                                                laQuanTri));
        }

        @GetMapping
        @PreAuthorize("hasAnyRole('UNG_VIEN', 'NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<LichPhongVanResponse>> layDanhSach(
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                boolean laNhanVien = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority()
                                                .equals("ROLE_NHAN_VIEN_TUYEN_DUNG"));

                return ResponseEntity.ok(
                                lichService.layDanhSach(
                                                authentication.getName(),
                                                laQuanTri,
                                                laNhanVien));
        }

        @PatchMapping("/{id}/huy")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<String> huyLich(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                lichService.huyLich(
                                id,
                                authentication.getName(),
                                laQuanTri);

                return ResponseEntity.ok(
                                "Huy lich phong van thanh cong");
        }

        @PatchMapping("/{id}/hoan-thanh")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<String> hoanThanhLich(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                lichService.hoanThanhLich(
                                id,
                                authentication.getName(),
                                laQuanTri);

                return ResponseEntity.ok(
                                "Hoan thanh lich phong van thanh cong");
        }

        @GetMapping("/nguoi-phong-van")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<java.util.Map<String, Object>>> layNguoiPhongVan() {
                return ResponseEntity.ok(
                                lichService.layNguoiPhongVan());
        }
}
