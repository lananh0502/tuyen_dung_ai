package com.example.recruitment.service;

import com.example.recruitment.dto.DangNhapRequest;
import com.example.recruitment.dto.DangNhapResponse;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.repository.NguoiDungRepository;
import com.example.recruitment.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class DangNhapService {

    private final NguoiDungRepository nguoiDungRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public DangNhapService(
            NguoiDungRepository nguoiDungRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.nguoiDungRepository = nguoiDungRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public DangNhapResponse dangNhap(DangNhapRequest request) {

        String email = request.getThuDienTu()
                .trim()
                .toLowerCase(Locale.ROOT);

        NguoiDung nguoiDung = nguoiDungRepository
                .findByThuDienTu(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Email hoac mat khau khong dung"
                ));

        if (nguoiDung.getTrangThai() == NguoiDung.TrangThai.BI_KHOA) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tai khoan da bi khoa"
            );
        }

        if (!passwordEncoder.matches(
                request.getMatKhau(),
                nguoiDung.getMatKhauBam())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Email hoac mat khau khong dung"
            );
        }

        String token = jwtService.taoToken(nguoiDung);

        return new DangNhapResponse(
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                nguoiDung.getIdNguoiDung(),
                nguoiDung.getHoTen(),
                nguoiDung.getVaiTro().getMaVaiTro()
        );
    }
}
