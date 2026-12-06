package com.example.recruitment.controller;

import com.example.recruitment.dto.*;
import com.example.recruitment.service.QuanTriService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('QUAN_TRI')")
public class QuanTriController {
    private final QuanTriService service;

    public QuanTriController(QuanTriService service) {
        this.service = service;
    }

    @GetMapping("/nguoi-dung")
    public List<QuanLyTaiKhoanResponse> nguoiDung() {
        return service.danhSach();
    }

    @PostMapping("/nhan-vien")
    @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
    public QuanLyTaiKhoanResponse taoNhanVien(@Valid @RequestBody DangKyRequest r) {
        return service.taoNhanVien(r);
    }

    @PatchMapping("/nguoi-dung/{id}/khoa")
    public QuanLyTaiKhoanResponse khoa(@PathVariable Long id, Authentication a) {
        return service.khoa(id, a.getName(), true);
    }

    @PatchMapping("/nguoi-dung/{id}/mo-khoa")
    public QuanLyTaiKhoanResponse moKhoa(@PathVariable Long id, Authentication a) {
        return service.khoa(id, a.getName(), false);
    }

    @GetMapping("/phong-ban")
    public List<QuanLyPhongBanResponse> phongBan() {
        return service.phongBan();
    }

    @PostMapping("/phong-ban")
    @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
    public QuanLyPhongBanResponse tao(@Valid @RequestBody TaoPhongBanRequest r) {
        return service.luuPhongBan(null, r);
    }

    @PutMapping("/phong-ban/{id}")
    public QuanLyPhongBanResponse sua(@PathVariable Long id, @Valid @RequestBody TaoPhongBanRequest r) {
        return service.luuPhongBan(id, r);
    }
}
