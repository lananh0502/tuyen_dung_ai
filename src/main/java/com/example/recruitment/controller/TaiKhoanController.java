package com.example.recruitment.controller;
import com.example.recruitment.service.TaiKhoanService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
public class TaiKhoanController {
 private final TaiKhoanService service;
 public TaiKhoanController(TaiKhoanService service) { this.service = service; }
 @GetMapping("/api/v1/tai-khoan/toi")
 public Map<String,Object> thongTinCuaToi(Authentication auth) {
  return Map.of("username", auth.getName(), "authorities", auth.getAuthorities(),
   "thongTin", service.lay(auth.getName()));
 }
}
