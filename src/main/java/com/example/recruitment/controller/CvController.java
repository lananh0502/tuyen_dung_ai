package com.example.recruitment.controller;

import com.example.recruitment.dto.TaoCvRequest;
import com.example.recruitment.model.Cv;
import com.example.recruitment.service.CvService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.recruitment.dto.TaiLenCvResponse;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import com.example.recruitment.dto.CvResponse;
import java.util.List;
import com.example.recruitment.dto.TaiXuongCvResponse;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/v1/cv")
public class CvController {

    private final CvService cvService;

    public CvController(CvService cvService) {
        this.cvService = cvService;
    }

    @PostMapping
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<Cv> taoCv(
            @Valid @RequestBody TaoCvRequest request,
            Authentication authentication) {

        Cv cv = cvService.taoCv(
                request,
                authentication.getName());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(cv);
    }

    @PostMapping(value = "/tai-len", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<TaiLenCvResponse> taiLenCv(
            @RequestParam("tep") MultipartFile tep,
            Authentication authentication) {

        TaiLenCvResponse response = cvService.taiLenCv(
                tep,
                authentication.getName());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/cua-toi")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<List<CvResponse>> layCvCuaToi(
            Authentication authentication) {

        return ResponseEntity.ok(
                cvService.layCvCuaToi(
                        authentication.getName()));
    }

    @GetMapping("/{id}/tai-xuong")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<Resource> taiXuongCv(
            @PathVariable Long id,
            Authentication authentication) {

        TaiXuongCvResponse response = cvService.taiXuongCv(
                id,
                authentication.getName());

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

    @PatchMapping("/{id}/an")
    @PreAuthorize("hasRole('UNG_VIEN')")
    public ResponseEntity<String> anCv(
            @PathVariable Long id,
            Authentication authentication) {

        cvService.anCv(id, authentication.getName());

        return ResponseEntity.ok("An CV thanh cong");
    }
}
