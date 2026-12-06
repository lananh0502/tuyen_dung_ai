package com.example.recruitment.controller;
import com.example.recruitment.dto.*;
import com.example.recruitment.service.HoSoCaNhanService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1/ho-so-ung-vien/cua-toi")
@PreAuthorize("hasRole('UNG_VIEN')")
public class HoSoCaNhanController {
 private final HoSoCaNhanService service;
 public HoSoCaNhanController(HoSoCaNhanService service) { this.service = service; }
 @GetMapping public HoSoCaNhanResponse lay(Authentication auth) { return service.lay(auth.getName()); }
 @PutMapping public HoSoCaNhanResponse sua(Authentication auth,
  @Valid @RequestBody CapNhatHoSoCaNhanRequest r) { return service.capNhat(auth.getName(), r); }
}
