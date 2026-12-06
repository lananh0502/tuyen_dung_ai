package com.example.recruitment.service;

import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.repository.HoSoUngVienRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.Iterator;

@Service
public class TaiKhoanBoSungService {

    private static final Logger log =
            LoggerFactory.getLogger(TaiKhoanBoSungService.class);

    private final NguoiDungRepository nguoiDungRepository;
    private final HoSoUngVienRepository hoSoRepository;
    private final PasswordEncoder passwordEncoder;
    private final TransactionTemplate transactionTemplate;

    private final Path thuMucAnh = Path.of("uploads", "anh-dai-dien")
            .toAbsolutePath()
            .normalize();

    public TaiKhoanBoSungService(
            NguoiDungRepository nguoiDungRepository,
            HoSoUngVienRepository hoSoRepository,
            PasswordEncoder passwordEncoder,
            PlatformTransactionManager transactionManager) {

        this.nguoiDungRepository = nguoiDungRepository;
        this.hoSoRepository = hoSoRepository;
        this.passwordEncoder = passwordEncoder;
        this.transactionTemplate =
                new TransactionTemplate(transactionManager);
    }

    private NguoiDung timNguoiDung(String id) {
        return nguoiDungRepository.findById(Long.valueOf(id))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Khong tim thay tai khoan"));
    }

    private NguoiDung timDeCapNhat(String id) {
        NguoiDung nguoiDung = nguoiDungRepository
                .timDeCapNhat(Long.valueOf(id))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Khong tim thay tai khoan"));

        if (nguoiDung.getTrangThai() != NguoiDung.TrangThai.HOAT_DONG) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tai khoan da bi khoa");
        }

        return nguoiDung;
    }

    @Transactional
    public void doiMatKhau(
            String idNguoiDung,
            String matKhauHienTai,
            String matKhauMoi) {

        NguoiDung nguoiDung = timDeCapNhat(idNguoiDung);

        if (!passwordEncoder.matches(
                matKhauHienTai, nguoiDung.getMatKhauBam())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mat khau hien tai khong dung");
        }

        if (passwordEncoder.matches(
                matKhauMoi, nguoiDung.getMatKhauBam())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mat khau moi phai khac mat khau hien tai");
        }

        nguoiDung.setMatKhauBam(
                passwordEncoder.encode(matKhauMoi));

        nguoiDung.setPhienBanToken(
                nguoiDung.getPhienBanToken() + 1);

        nguoiDungRepository.saveAndFlush(nguoiDung);
    }

    @Transactional(readOnly = true)
    public LocalDate layNgaySinh(String idNguoiDung) {
        return timHoSo(idNguoiDung).getNgaySinh();
    }

    @Transactional
    public LocalDate capNhatNgaySinh(
            String idNguoiDung,
            LocalDate ngaySinh) {

        if (ngaySinh != null && ngaySinh.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ngay sinh khong duoc o tuong lai");
        }

        HoSoUngVien hoSo = timHoSo(idNguoiDung);
        hoSo.setNgaySinh(ngaySinh);

        hoSoRepository.saveAndFlush(hoSo);
        return hoSo.getNgaySinh();
    }

    private HoSoUngVien timHoSo(String idNguoiDung) {
        return hoSoRepository.findById(Long.valueOf(idNguoiDung))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Khong tim thay ho so ung vien"));
    }

    public void taiLenAnh(String idNguoiDung, MultipartFile tep) {
        BufferedImage anh = docAnh(tep);
        Path tepMoi = null;

        try {
            Files.createDirectories(thuMucAnh);
            tepMoi = Files.createTempFile(
                    thuMucAnh, "avatar-", ".png");

            // Ghi lai thanh PNG, khong luu nguyen file nguoi dung gui len.
            if (!ImageIO.write(anh, "png", tepMoi.toFile())) {
                throw new IOException("Khong ghi duoc anh PNG");
            }
        } catch (IOException e) {
            xoaTep(tepMoi);
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Khong luu duoc anh dai dien", e);
        }

        Path duongDanMoi = tepMoi;
        String duongDanCu;

        try {
            // execute chi tra ve sau khi transaction database da commit.
            duongDanCu = transactionTemplate.execute(status -> {
                NguoiDung nguoiDung = timDeCapNhat(idNguoiDung);
                String anhCu = nguoiDung.getDuongDanAnhDaiDien();

                nguoiDung.setDuongDanAnhDaiDien(
                        duongDanMoi.toString());

                nguoiDungRepository.saveAndFlush(nguoiDung);
                return anhCu;
            });
        } catch (RuntimeException e) {
            xoaTep(duongDanMoi);
            throw e;
        }

        // Chi xoa anh cu sau khi luu database thanh cong.
        if (duongDanCu != null && !duongDanCu.isBlank()) {
            try {
                Path anhCu = Path.of(duongDanCu).toRealPath();

                if (anhCu.startsWith(thuMucAnh.toRealPath())) {
                    xoaTep(anhCu);
                }
            } catch (IOException | RuntimeException e) {
                log.warn("Khong don dep duoc anh dai dien cu");
            }
        }
    }

    private BufferedImage docAnh(MultipartFile tep) {
        if (tep == null || tep.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui long chon anh dai dien");
        }

        if (tep.getSize() > 2L * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "Anh dai dien khong duoc vuot qua 2 MB");
        }

        try (ImageInputStream input = ImageIO.createImageInputStream(
                new ByteArrayInputStream(tep.getBytes()))) {

            if (input == null) {
                throw anhKhongHopLe();
            }

            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                throw anhKhongHopLe();
            }

            ImageReader reader = readers.next();

            try {
                String dinhDang = reader.getFormatName();

                if (!"JPEG".equalsIgnoreCase(dinhDang)
                        && !"PNG".equalsIgnoreCase(dinhDang)) {
                    throw anhKhongHopLe();
                }

                reader.setInput(input, true, true);

                int rong = reader.getWidth(0);
                int cao = reader.getHeight(0);

                if (rong <= 0 || cao <= 0
                        || rong > 4096 || cao > 4096
                        || (long) rong * cao > 10_000_000L) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Anh toi da 4096 pixel moi chieu va 10 trieu pixel");
                }

                BufferedImage anh = reader.read(0);

                if (anh == null) {
                    throw anhKhongHopLe();
                }

                return anh;
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Anh bi loi hoac khong doc duoc", e);
        }
    }

    private ResponseStatusException anhKhongHopLe() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Chi chap nhan anh JPG hoac PNG hop le");
    }

    @Transactional(readOnly = true)
    public Resource layAnh(String idNguoiDung) {
        String duongDan = timNguoiDung(idNguoiDung)
                .getDuongDanAnhDaiDien();

        if (duongDan == null || duongDan.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Tai khoan chua co anh dai dien");
        }

        try {
            Path tep = Path.of(duongDan).toRealPath();

            if (!tep.startsWith(thuMucAnh.toRealPath())
                    || !Files.isRegularFile(tep)
                    || !Files.isReadable(tep)) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Khong tim thay anh dai dien");
            }

            return new FileSystemResource(tep);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Khong tim thay anh dai dien", e);
        }
    }

    private void xoaTep(Path tep) {
        if (tep == null) {
            return;
        }

        try {
            Files.deleteIfExists(tep);
        } catch (IOException e) {
            log.warn("Khong don dep duoc file anh");
        }
    }
}