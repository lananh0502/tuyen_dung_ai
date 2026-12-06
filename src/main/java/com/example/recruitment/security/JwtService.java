package com.example.recruitment.security;

import com.example.recruitment.model.NguoiDung;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import javax.crypto.spec.SecretKeySpec;
import java.time.Instant;
import java.util.Base64;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;
    private final long expirationSeconds;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-seconds}") long expirationSeconds) {

        byte[] keyBytes = Base64.getDecoder().decode(secret);

        if (keyBytes.length < 32) {
            throw new IllegalArgumentException(
                    "Khoa JWT phai co it nhat 32 byte"
            );
        }

        if (expirationSeconds <= 0) {
            throw new IllegalArgumentException(
                    "Thoi han JWT phai lon hon 0"
            );
        }

        SecretKeySpec key = new SecretKeySpec(
                keyBytes, "HmacSHA256"
        );

        this.jwtEncoder = new NimbusJwtEncoder(
                new ImmutableSecret<>(key)
        );
        this.expirationSeconds = expirationSeconds;
    }

    public String taoToken(NguoiDung nguoiDung) {
        Instant hienTai = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("tuyen-dung-ai")
                .subject(nguoiDung.getIdNguoiDung().toString())
                .issuedAt(hienTai)
                .expiresAt(hienTai.plusSeconds(expirationSeconds))
                .claim("vaiTro", nguoiDung.getVaiTro().getMaVaiTro())
                .claim("phienBanToken", nguoiDung.getPhienBanToken())
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256)
                .type("JWT")
                .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }

    public long getExpirationSeconds() {
        return expirationSeconds;
    }
}
