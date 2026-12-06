package com.example.recruitment.controller;

import com.example.recruitment.service.TaiKhoanBoSungService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tai-khoan/toi")
@PreAuthorize("isAuthenticated()")
public class TaiKhoanBoSungController {

    private final TaiKhoanBoSungService service;

    public TaiKhoanBoSungController(TaiKhoanBoSungService service) {
        this.service = service;
    }

    public record DoiMatKhauRequest(
            @NotBlank @Size(max = 64)
            String matKhauHienTai,

            @NotBlank @Size(min = 8, max = 64)
            String matKhauMoi) {
    }

    public record NgaySinhDuLieu(
            @PastOrPresent
            LocalDate ngaySinh) {
    }

    @PostMapping("/doi-mat-khau")
    public Map<String, Object> doiMatKhau(
            @Valid @RequestBody DoiMatKhauRequest request,
            Authentication authentication) {

        service.doiMatKhau(
                authentication.getName(),
                request.matKhauHienTai(),
                request.matKhauMoi());

        return Map.of(
                "message", "Doi mat khau thanh cong. Vui long dang nhap lai",
                "canDangNhapLai", true);
    }

    @GetMapping("/ngay-sinh")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public NgaySinhDuLieu layNgaySinh(
            Authentication authentication) {

        return new NgaySinhDuLieu(
                service.layNgaySinh(authentication.getName()));
    }

    @PutMapping("/ngay-sinh")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public NgaySinhDuLieu capNhatNgaySinh(
            @Valid @RequestBody NgaySinhDuLieu request,
            Authentication authentication) {

        return new NgaySinhDuLieu(
                service.capNhatNgaySinh(
                        authentication.getName(),
                        request.ngaySinh()));
    }

    @PostMapping(
            value = "/anh-dai-dien",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> taiLenAnh(
            @RequestParam("tep") MultipartFile tep,
            Authentication authentication) {

        service.taiLenAnh(authentication.getName(), tep);

        return Map.of(
                "message", "Cap nhat anh dai dien thanh cong");
    }

    @GetMapping("/anh-dai-dien")
    public ResponseEntity<Resource> layAnh(
            Authentication authentication) {

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"anh-dai-dien.png\"")
                .body(service.layAnh(authentication.getName()));
    }
}