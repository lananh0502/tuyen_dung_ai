package com.example.recruitment.security;

import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.repository.NguoiDungRepository;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class TaiKhoanTokenValidator
        implements OAuth2TokenValidator<Jwt> {

    private final NguoiDungRepository repository;

    public TaiKhoanTokenValidator(NguoiDungRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        Long id;

        try {
            id = Long.valueOf(jwt.getSubject());
        } catch (NumberFormatException e) {
            return thatBai();
        }

        NguoiDung nguoiDung = repository.findById(id).orElse(null);

        if (nguoiDung == null
                || nguoiDung.getTrangThai() != NguoiDung.TrangThai.HOAT_DONG
                || !nguoiDung.getVaiTro().getMaVaiTro()
                        .equals(jwt.getClaimAsString("vaiTro"))) {
            return thatBai();
        }

        Object giaTri = jwt.getClaims().get("phienBanToken");

        // Token da cap truoc khi them chuc nang nay duoc tinh la phien ban 0.
        long phienBanTrongToken = 0L;

        if (giaTri != null) {
            if (!(giaTri instanceof Number)) {
                return thatBai();
            }

            phienBanTrongToken = ((Number) giaTri).longValue();
        }

        if (phienBanTrongToken != nguoiDung.getPhienBanToken().longValue()) {
            return thatBai();
        }

        return OAuth2TokenValidatorResult.success();
    }

    private OAuth2TokenValidatorResult thatBai() {
        return OAuth2TokenValidatorResult.failure(
                new OAuth2Error(
                        "invalid_token",
                        "Tai khoan hoac token khong con hop le",
                        null));
    }
}