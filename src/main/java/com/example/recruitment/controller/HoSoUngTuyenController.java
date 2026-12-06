package com.example.recruitment.controller;

import com.example.recruitment.dto.TaoHoSoUngTuyenRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.service.HoSoUngTuyenService;
import com.example.recruitment.dto.CapNhatTrangThaiRequest;
import com.example.recruitment.dto.HoSoUngTuyenResponse;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import com.example.recruitment.dto.CapNhatTrangThaiRequest;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.LichSuTrangThai;
import com.example.recruitment.dto.TaiXuongCvResponse;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.nio.charset.StandardCharsets;
import com.example.recruitment.dto.DanhGiaPhongVanResponse;
import com.example.recruitment.service.DanhGiaPhongVanService;
import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import com.example.recruitment.service.DanhGiaAiService;

@RestController
@RequestMapping("/api/v1/ho-so-ung-tuyen")
public class HoSoUngTuyenController {
        private final DanhGiaPhongVanService danhGiaService;
        private final HoSoUngTuyenService hoSoService;
        private final DanhGiaAiService danhGiaAiService;

        public HoSoUngTuyenController(
                        HoSoUngTuyenService hoSoService,
                        DanhGiaPhongVanService danhGiaService,
                        DanhGiaAiService danhGiaAiService) {

                this.hoSoService = hoSoService;
                this.danhGiaService = danhGiaService;
                this.danhGiaAiService = danhGiaAiService;
        }

        @GetMapping
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<HoSoUngTuyenResponse>> layDanhSach() {

                return ResponseEntity.ok(
                                hoSoService.layDanhSach());
        }

        @PostMapping
        @PreAuthorize("hasRole('UNG_VIEN')")
        public ResponseEntity<HoSoUngTuyenResponse> ungTuyen(
                        @Valid @RequestBody TaoHoSoUngTuyenRequest request,
                        Authentication authentication) {

                HoSoUngTuyen hoSo = hoSoService.taoHoSo(
                                request,
                                authentication.getName());

                HoSoUngTuyenResponse response = new HoSoUngTuyenResponse(
                                hoSo.getIdHoSoUngTuyen(),
                                request.getIdTinTuyenDung(),
                                Long.valueOf(authentication.getName()),
                                request.getIdCv(),
                                hoSo.getTinTuyenDung().getTieuDe(),
                                hoSo.getThuGioiThieu(),
                                hoSo.getTrangThai(),
                                hoSo.getNgayNop());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        @PatchMapping("/{id}/trang-thai")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<?> capNhatTrangThai(
                        @PathVariable Long id,
                        @Valid @RequestBody CapNhatTrangThaiRequest request,
                        Authentication authentication) {

                HoSoUngTuyen hoSo = hoSoService.capNhatTrangThai(
                                id,
                                request.getTrangThai(),
                                request.getLyDo(),
                                authentication.getName());

                return ResponseEntity.ok(
                                "Cap nhat trang thai thanh cong: "
                                                + hoSo.getTrangThai());
        }

        @GetMapping("/{id}/lich-su")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<LichSuTrangThai>> layLichSu(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                hoSoService.layLichSu(id));
        }

        @GetMapping("/cua-toi")
        @PreAuthorize("hasRole('UNG_VIEN')")
        public ResponseEntity<List<HoSoUngTuyenResponse>> layHoSoCuaToi(
                        Authentication authentication) {

                return ResponseEntity.ok(
                                hoSoService.layHoSoCuaToi(
                                                authentication.getName()));
        }

        @PatchMapping("/{id}/rut")
        @PreAuthorize("hasRole('UNG_VIEN')")
        public ResponseEntity<String> rutHoSo(
                        @PathVariable Long id,
                        Authentication authentication) {

                hoSoService.rutHoSo(
                                id,
                                authentication.getName());

                return ResponseEntity.ok(
                                "Rut ho so thanh cong");
        }

        @GetMapping("/{id}/cv/tai-xuong")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<Resource> taiXuongCvHoSo(
                        @PathVariable Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> "ROLE_QUAN_TRI".equals(quyen.getAuthority()));

                TaiXuongCvResponse response = hoSoService.taiXuongCvHoSo(
                                id,
                                authentication.getName(),
                                laQuanTri);

                String disposition = ContentDisposition
                                .attachment()
                                .filename(
                                                response.tenTepGoc(),
                                                StandardCharsets.UTF_8)
                                .build()
                                .toString();

                return ResponseEntity.ok()
                                .contentType(MediaType.APPLICATION_PDF)
                                .contentLength(response.kichThuocByte())
                                .header(
                                                HttpHeaders.CONTENT_DISPOSITION,
                                                disposition)
                                .body(response.tep());
        }

        @GetMapping("/{id}/danh-gia-phong-van")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<DanhGiaPhongVanResponse>> layDanhGia(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                return ResponseEntity.ok(
                                danhGiaService.layTheoHoSo(
                                                id,
                                                authentication.getName(),
                                                laQuanTri));
        }

        @GetMapping("/{id}/danh-gia-ai")
        @PreAuthorize("hasAnyRole('NHAN_VIEN_TUYEN_DUNG', 'QUAN_TRI')")
        public ResponseEntity<List<KetQuaDanhGiaAiResponse>> layDanhGiaAi(
                        @PathVariable("id") Long id,
                        Authentication authentication) {

                boolean laQuanTri = authentication.getAuthorities()
                                .stream()
                                .anyMatch(quyen -> quyen.getAuthority().equals("ROLE_QUAN_TRI"));

                return ResponseEntity.ok(
                                danhGiaAiService.layTheoHoSo(
                                                id,
                                                authentication.getName(),
                                                laQuanTri));
        }
}