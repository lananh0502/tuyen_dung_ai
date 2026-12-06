package com.example.recruitment.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class PhanQuyenController {

    @GetMapping("/api/v1/ung-vien/kiem-tra")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public Map<String, String> ungVien() {
        return Map.of(
                "vaiTro", "UNG_VIEN",
                "message", "Ban co quyen truy cap khu vuc ung vien"
        );
    }

    @GetMapping("/api/v1/tuyen-dung/kiem-tra")
    @PreAuthorize("hasRole('NHAN_VIEN_TUYEN_DUNG')")
    public Map<String, String> nhanVienTuyenDung() {
        return Map.of(
                "vaiTro", "NHAN_VIEN_TUYEN_DUNG",
                "message", "Ban co quyen quan ly tuyen dung"
        );
    }

    @GetMapping("/api/v1/admin/kiem-tra")
    @PreAuthorize("hasRole('QUAN_TRI')")
    public Map<String, String> quanTri() {
        return Map.of(
                "vaiTro", "QUAN_TRI",
                "message", "Ban co quyen quan tri he thong"
        );
    }
}
