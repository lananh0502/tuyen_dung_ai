package com.example.recruitment.controller;
import com.example.recruitment.dto.*;
import com.example.recruitment.service.DanhMucService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;
@RestController
@PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG','QUAN_TRI')")
public class DanhMucController {
 private final DanhMucService service;
 public DanhMucController(DanhMucService service) { this.service=service; }
 @GetMapping("/api/v1/phong-ban") public List<PhongBanResponse> phongBan() { return service.phongBan(); }
 @GetMapping("/api/v1/nguoi-phong-van") public List<NguoiPhongVanResponse> nguoiPhongVan() { return service.nguoiPhongVan(); }
}
