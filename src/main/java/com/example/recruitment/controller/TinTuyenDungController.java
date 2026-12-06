package com.example.recruitment.controller;

import com.example.recruitment.dto.DangTinRequest;
import com.example.recruitment.dto.TinTuyenDungResponse;
import com.example.recruitment.service.TinTuyenDungService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tin-tuyen-dung")
public class TinTuyenDungController {

        private final TinTuyenDungService tinService;

        public TinTuyenDungController(TinTuyenDungService tinService) {
                this.tinService = tinService;
        }

        @PostMapping
        @PreAuthorize("hasRole('NHAN_VIEN_TUYEN_DUNG')")
        public ResponseEntity<TinTuyenDungResponse> dangTin(
                        @Valid @RequestBody DangTinRequest request,
                        Authentication authentication) {

                TinTuyenDungResponse response = tinService.dangTin(
                                request,
                                authentication.getName());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        @PutMapping("/{id}")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<TinTuyenDungResponse> capNhatTin(
                        @PathVariable("id") Long id,
                        @Valid @RequestBody DangTinRequest request,
                        Authentication authentication) {

                return ResponseEntity.ok(tinService.capNhatTin(
                                id,
                                request,
                                authentication.getName(),
                                laQuanTri(authentication)));
        }

        @DeleteMapping("/{id}")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<Void> xoaTin(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                tinService.xoaTin(id, authentication.getName(), laQuanTri(authentication));
                return ResponseEntity.noContent().build();
        }

        private static boolean laQuanTri(Authentication authentication) {
                return authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));
        }

        @GetMapping("/dang-mo")
        public ResponseEntity<?> layDanhSachDangMo() {
                return ResponseEntity.ok(
                                tinService.layDanhSachDangMo());
        }

        @PatchMapping("/{id}/mo")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<String> moTin(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                tinService.doiTrangThaiTin(
                                id,
                                authentication.getName(),
                                laQuanTri,
                                true);

                return ResponseEntity.ok("Mo tin tuyen dung thanh cong");
        }

        @PatchMapping("/{id}/dong")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<String> dongTin(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                tinService.doiTrangThaiTin(
                                id,
                                authentication.getName(),
                                laQuanTri,
                                false);

                return ResponseEntity.ok("Dong tin tuyen dung thanh cong");
        }

        @GetMapping("/tim-kiem")
        public ResponseEntity<?> timKiem(
                        @RequestParam(name = "tuKhoa", defaultValue = "") String tuKhoa,

                        @RequestParam(name = "diaDiem", defaultValue = "") String diaDiem,

                        @RequestParam(name = "trang", defaultValue = "0") int trang,

                        @RequestParam(name = "kichThuoc", defaultValue = "10") int kichThuoc) {

                return ResponseEntity.ok(
                                tinService.timKiemTin(
                                                tuKhoa,
                                                diaDiem,
                                                trang,
                                                kichThuoc));
        }

        @GetMapping("/chi-tiet/{id}")
        public ResponseEntity<?> layChiTiet(
                        @PathVariable("id") Long id) {

                return ResponseEntity.ok(
                                tinService.layChiTietTin(id));
        }

        @GetMapping("/cua-toi")
        @PreAuthorize("hasRole('NHAN_VIEN_TUYEN_DUNG')")
        public ResponseEntity<List<Map<String, Object>>> layTinCuaToi(
                        Authentication authentication) {

                return ResponseEntity.ok(
                                tinService.layTinCuaToi(authentication.getName()));
        }

        @GetMapping("/phong-ban")
        @PreAuthorize("hasRole('NHAN_VIEN_TUYEN_DUNG')")
        public ResponseEntity<List<Map<String, Object>>> layPhongBanDangTin() {

                return ResponseEntity.ok(
                                tinService.layPhongBanDangTin());
        }
}