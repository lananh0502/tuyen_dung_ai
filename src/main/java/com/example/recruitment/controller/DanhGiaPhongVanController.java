package com.example.recruitment.controller;

import com.example.recruitment.dto.CongBoKetQuaRequest;
import com.example.recruitment.dto.DanhGiaPhongVanResponse;
import com.example.recruitment.dto.KetQuaPhongVanUngVienResponse;
import com.example.recruitment.dto.TaoDanhGiaPhongVanRequest;
import com.example.recruitment.service.DanhGiaPhongVanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/danh-gia-phong-van")
public class DanhGiaPhongVanController {

    private final DanhGiaPhongVanService danhGiaService;

    public DanhGiaPhongVanController(
            DanhGiaPhongVanService danhGiaService) {

        this.danhGiaService = danhGiaService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
    public ResponseEntity<DanhGiaPhongVanResponse> taoDanhGia(
            @Valid @RequestBody TaoDanhGiaPhongVanRequest request,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(danhGiaService.taoDanhGia(
                        request,
                        authentication.getName()
                ));
    }

    @PatchMapping("/{id}/cong-bo")
    @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
    public ResponseEntity<DanhGiaPhongVanResponse> congBoKetQua(
            @PathVariable("id") Long id,
            @Valid @RequestBody CongBoKetQuaRequest request,
            Authentication authentication) {

        boolean laQuanTri = authentication.getAuthorities()
                .stream()
                .anyMatch(quyen ->
                        "ROLE_QUAN_TRI".equals(quyen.getAuthority())
                );

        return ResponseEntity.ok(
                danhGiaService.congBoKetQua(
                        id,
                        request,
                        authentication.getName(),
                        laQuanTri
                )
        );
    }

    @GetMapping("/cua-toi")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<List<KetQuaPhongVanUngVienResponse>>
    layKetQuaCuaToi(Authentication authentication) {

        return ResponseEntity.ok(
                danhGiaService.layKetQuaCuaToi(
                        authentication.getName()
                )
        );
    }
}