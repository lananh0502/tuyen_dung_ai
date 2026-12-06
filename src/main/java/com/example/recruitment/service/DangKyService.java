package com.example.recruitment.service;

import com.example.recruitment.dto.DangKyRequest;
import com.example.recruitment.dto.DangKyResponse;
import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.VaiTro;
import com.example.recruitment.repository.HoSoUngVienRepository;
import com.example.recruitment.repository.NguoiDungRepository;
import com.example.recruitment.repository.VaiTroRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
@Validated
public class DangKyService {

    private final NguoiDungRepository nguoiDungRepository;
    private final VaiTroRepository vaiTroRepository;
    private final HoSoUngVienRepository hoSoUngVienRepository;
    private final PasswordEncoder passwordEncoder;

    public DangKyService(
            NguoiDungRepository nguoiDungRepository,
            VaiTroRepository vaiTroRepository,
            HoSoUngVienRepository hoSoUngVienRepository,
            PasswordEncoder passwordEncoder) {

        this.nguoiDungRepository = nguoiDungRepository;
        this.vaiTroRepository = vaiTroRepository;
        this.hoSoUngVienRepository = hoSoUngVienRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public DangKyResponse dangKy(@NotNull @Valid DangKyRequest request) {

        String email = request.getThuDienTu()
                .trim()
                .toLowerCase(Locale.ROOT);

        // 1. Kiem tra email da ton tai
        if (nguoiDungRepository.existsByThuDienTu(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email da duoc su dung"
            );
        }

        // 2. Lay vai tro ung vien tu database
        VaiTro vaiTro = vaiTroRepository.findByMaVaiTro("UNG_VIEN")
                .orElseThrow(() -> new IllegalStateException(
                        "Chua co vai tro UNG_VIEN trong database"
                ));

        // 3. Tao tai khoan va bam mat khau
        NguoiDung nguoiDung = new NguoiDung();
        nguoiDung.setHoTen(request.getHoTen().trim());
        nguoiDung.setThuDienTu(email);
        nguoiDung.setMatKhauBam(
                passwordEncoder.encode(request.getMatKhau())
        );
        nguoiDung.setSoDienThoai(request.getSoDienThoai());
        nguoiDung.setVaiTro(vaiTro);
        nguoiDung.setTrangThai(NguoiDung.TrangThai.HOAT_DONG);

        NguoiDung daLuu = nguoiDungRepository.saveAndFlush(nguoiDung);

        // 4. Tao ho so dung chung ID voi tai khoan
        HoSoUngVien hoSo = new HoSoUngVien(daLuu);
        hoSoUngVienRepository.saveAndFlush(hoSo);

        // 5. Tra thong tin, khong tra mat khau
        return new DangKyResponse(
                daLuu.getIdNguoiDung(),
                daLuu.getHoTen(),
                daLuu.getThuDienTu(),
                vaiTro.getMaVaiTro()
        );
    }
}
