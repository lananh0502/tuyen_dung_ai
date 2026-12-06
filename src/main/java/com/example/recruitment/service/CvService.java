package com.example.recruitment.service;

import com.example.recruitment.dto.TaiLenCvResponse;
import com.example.recruitment.dto.TaoCvRequest;
import com.example.recruitment.model.Cv;
import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.repository.CvRepository;
import com.example.recruitment.repository.HoSoUngVienRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.UUID;
import java.time.LocalDateTime;
import com.example.recruitment.dto.CvResponse;
import java.util.List;
import com.example.recruitment.dto.TaiXuongCvResponse;
import org.springframework.core.io.FileSystemResource;

@Service
public class CvService {

    private static final long DUNG_LUONG_TOI_DA = 5L * 1024 * 1024;
    private final DocPdfService docPdfService;
    private final CvRepository cvRepository;
    private final HoSoUngVienRepository hoSoRepository;

    public CvService(
            CvRepository cvRepository,
            HoSoUngVienRepository hoSoRepository,
            DocPdfService docPdfService) {

        this.cvRepository = cvRepository;
        this.hoSoRepository = hoSoRepository;
        this.docPdfService = docPdfService;
    }

    @Transactional
    public Cv taoCv(TaoCvRequest request, String idNguoiDung) {

        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.GONE,
                "Dung POST /api/v1/cv/tai-len voi file PDF, khong gui duong dan file");
    }

    public TaiLenCvResponse taiLenCv(
            MultipartFile tep,
            String idNguoiDung) {

        if (tep == null || tep.isEmpty()) {
            throw new IllegalArgumentException("Vui long chon file CV");
        }

        if (tep.getSize() > DUNG_LUONG_TOI_DA) {
            throw new IllegalArgumentException("CV khong duoc vuot qua 5 MB");
        }

        HoSoUngVien hoSo = timHoSoUngVien(idNguoiDung);
        String tenTepGoc = layTenTepGoc(tep);

        kiemTraDauFilePdf(tep);

        Path thuMuc = Path.of("uploads", "cv")
                .toAbsolutePath()
                .normalize();

        Path duongDan = thuMuc.resolve(
                UUID.randomUUID() + ".pdf");

        try {
            Files.createDirectories(thuMuc);

            try (InputStream input = tep.getInputStream()) {
                Files.copy(input, duongDan);
            }
        } catch (IOException e) {
            xoaFileKhiLoi(duongDan, e);
            throw new RuntimeException(
                    "Khong luu duoc file CV", e);
        }

        Cv cv = new Cv();
        cv.setHoSoUngVien(hoSo);
        cv.setTenTepGoc(tenTepGoc);
        cv.setDuongDanLuuTru(duongDan.toString());
        cv.setLoaiTep("application/pdf");
        cv.setKichThuocByte(tep.getSize());

        try {
            String noiDung = docPdfService.docVanBan(duongDan);
            cv.setNoiDungTrichXuat(noiDung);

            Cv daLuu = cvRepository.saveAndFlush(cv);

            return new TaiLenCvResponse(
                    daLuu.getIdCv(),
                    daLuu.getTenTepGoc(),
                    daLuu.getKichThuocByte());

        } catch (RuntimeException e) {
            xoaFileKhiLoi(duongDan, e);
            throw e;
        }
    }

    private HoSoUngVien timHoSoUngVien(String idNguoiDung) {

        Long idUngVien = Long.valueOf(idNguoiDung);

        return hoSoRepository.findById(idUngVien)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Khong tim thay ho so ung vien"));
    }

    private String layTenTepGoc(MultipartFile tep) {

        String tenGoc = tep.getOriginalFilename();

        if (tenGoc == null || tenGoc.isBlank()) {
            throw new IllegalArgumentException("Ten file khong hop le");
        }

        tenGoc = tenGoc.replace('\\', '/');
        tenGoc = tenGoc.substring(
                tenGoc.lastIndexOf('/') + 1);

        if (tenGoc.isBlank() || tenGoc.length() > 255) {
            throw new IllegalArgumentException("Ten file khong hop le");
        }

        if (!tenGoc.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IllegalArgumentException("Chi chap nhan file PDF");
        }

        return tenGoc;
    }

    private void kiemTraDauFilePdf(MultipartFile tep) {

        try (InputStream input = tep.getInputStream()) {

            String dauFile = new String(
                    input.readNBytes(5),
                    StandardCharsets.US_ASCII);

            if (!"%PDF-".equals(dauFile)) {
                throw new IllegalArgumentException("File khong co dinh dang PDF hop le");
            }

        } catch (IOException e) {
            throw new RuntimeException(
                    "Khong doc duoc file CV", e);
        }
    }

    private void xoaFileKhiLoi(
            Path duongDan,
            Exception loiGoc) {

        try {
            Files.deleteIfExists(duongDan);
        } catch (IOException e) {
            loiGoc.addSuppressed(e);
        }
    }

    @Transactional(readOnly = true)
    public List<CvResponse> layCvCuaToi(String idNguoiDung) {

        Long idUngVien = Long.valueOf(idNguoiDung);

        return cvRepository
                .findByHoSoUngVienIdUngVienOrderByNgayTaoDesc(idUngVien)
                .stream()
                .filter(cv -> cv.getNgayAn() == null)
                .map(cv -> new CvResponse(
                        cv.getIdCv(),
                        cv.getTenTepGoc(),
                        cv.getKichThuocByte(),
                        cv.getNgayTao()))
                .toList();
    }

    @Transactional(readOnly = true)
    public TaiXuongCvResponse taiXuongCv(
            Long idCv,
            String idNguoiDung) {

        Long idUngVien = Long.valueOf(idNguoiDung);

        Cv cv = cvRepository.findById(idCv)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Khong tim thay CV"));

        if (!cv.getHoSoUngVien().getIdUngVien().equals(idUngVien)) {
            throw new IllegalArgumentException("Ban khong duoc tai CV cua nguoi khac");
        }

        if (cv.getNgayAn() != null) {
            throw new IllegalArgumentException("CV da bi an");
        }

        if (cv.getDuongDanLuuTru() == null
                || cv.getDuongDanLuuTru().isBlank()) {
            throw new IllegalArgumentException("CV chua co file");
        }

        try {
            Path thuMuc = Path.of("uploads", "cv").toRealPath();

            Path duongDan = Path.of(cv.getDuongDanLuuTru())
                    .toRealPath();

            // Chi cho phep doc file trong thu muc luu CV
            if (!duongDan.startsWith(thuMuc)) {
                throw new IllegalArgumentException("Duong dan file CV khong hop le");
            }

            if (!Files.isRegularFile(duongDan)
                    || !Files.isReadable(duongDan)) {
                throw new IllegalArgumentException("Khong doc duoc file CV");
            }

            return new TaiXuongCvResponse(
                    new FileSystemResource(duongDan),
                    cv.getTenTepGoc(),
                    Files.size(duongDan));

        } catch (IOException e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "File CV khong ton tai hoac khong doc duoc", e);
        }
    }

    @Transactional
    public void anCv(Long idCv, String idNguoiDung) {

        Long idUngVien = Long.valueOf(idNguoiDung);

        Cv cv = cvRepository.findById(idCv)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Khong tim thay CV"));

        if (!cv.getHoSoUngVien().getIdUngVien().equals(idUngVien)) {
            throw new IllegalArgumentException("Ban khong duoc an CV cua nguoi khac");
        }

        if (cv.getNgayAn() != null) {
            throw new IllegalArgumentException("CV da duoc an");
        }

        cv.setNgayAn(LocalDateTime.now());

        cvRepository.save(cv);
    }
}
