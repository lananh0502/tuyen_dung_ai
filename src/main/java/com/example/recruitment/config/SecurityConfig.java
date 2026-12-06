package com.example.recruitment.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Map;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

        @Bean
        public PasswordEncoder passwordEncoder() {
                return Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
        }

        @Bean
        public JwtDecoder jwtDecoder(@Value("${app.jwt.secret}") String secret,
                        com.example.recruitment.security.TaiKhoanTokenValidator taiKhoanValidator) {
                byte[] keyBytes = Base64.getDecoder().decode(secret);
                if (keyBytes.length < 32) {
                        throw new IllegalStateException("JWT_SECRET phai la Base64 cua it nhat 32 byte ngau nhien");
                }
                SecretKeySpec key = new SecretKeySpec(keyBytes, "HmacSHA256");
                NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(key)
                                .macAlgorithm(MacAlgorithm.HS256).build();
                decoder.setJwtValidator(new org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator<>(
                                org.springframework.security.oauth2.jwt.JwtValidators.createDefault(),
                                taiKhoanValidator));
                return decoder;
        }

        @Bean
        public UrlBasedCorsConfigurationSource corsConfigurationSource(
                        @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://localhost:4200}") String origins) {
                CorsConfiguration cors = new CorsConfiguration();
                cors.setAllowedOrigins(Arrays.stream(origins.split(","))
                                .map(String::trim).filter(s -> !s.isBlank()).toList());
                cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                cors.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
                cors.setExposedHeaders(List.of("Content-Disposition"));
                cors.setAllowCredentials(false);
                cors.setMaxAge(3600L);
                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", cors);
                return source;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http,
                        UrlBasedCorsConfigurationSource corsConfigurationSource,
                        ObjectMapper objectMapper) throws Exception {

                JwtAuthenticationConverter jwtConverter = new JwtAuthenticationConverter();
                jwtConverter.setJwtGrantedAuthoritiesConverter(jwt -> {
                        String vaiTro = jwt.getClaimAsString("vaiTro");
                        if (vaiTro == null || vaiTro.isBlank()) {
                                return List.of();
                        }
                        return List.of(new SimpleGrantedAuthority("ROLE_" + vaiTro));
                });

                org.springframework.security.web.AuthenticationEntryPoint entryPoint = (request, response,
                                exception) -> {
                        response.setHeader("WWW-Authenticate", "Bearer");
                        ghiLoi(objectMapper, request, response, 401,
                                        "Vui long dang nhap lai. Token thieu, het han hoac khong hop le");
                };
                org.springframework.security.web.access.AccessDeniedHandler deniedHandler = (request, response,
                                exception) -> ghiLoi(objectMapper, request, response, 403,
                                                "Ban khong co quyen truy cap");

                http.cors(cors -> cors.configurationSource(corsConfigurationSource))
                                .csrf(csrf -> csrf.disable())
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                                .requestMatchers("/", "/error", "/api/v1/health",
                                                                "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**",
                                                                "/css/**")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/v1/auth/dang-ky", "/api/v1/auth/dang-nhap")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/v1/tin-tuyen-dung/dang-mo",
                                                                "/api/v1/tin-tuyen-dung/tim-kiem",
                                                                "/api/v1/tin-tuyen-dung/chi-tiet/*")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.POST, "/api/v1/cv").hasRole("UNG_VIEN")
                                                .requestMatchers(
                                                                HttpMethod.GET,
                                                                "/api/v1/tin-tuyen-dung/dang-mo",
                                                                "/api/v1/tin-tuyen-dung/tim-kiem",
                                                                "/api/v1/tin-tuyen-dung/chi-tiet/*")
                                                .permitAll()
                                                .anyRequest().authenticated())
                                .exceptionHandling(errors -> errors
                                                .authenticationEntryPoint(entryPoint)
                                                .accessDeniedHandler(deniedHandler))
                                .oauth2ResourceServer(oauth2 -> oauth2
                                                .authenticationEntryPoint(entryPoint)
                                                .accessDeniedHandler(deniedHandler)
                                                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtConverter)));
                return http.build();
        }

        private void ghiLoi(ObjectMapper mapper, HttpServletRequest request,
                        HttpServletResponse response, int status, String message)
                        throws IOException {
                response.setStatus(status);
                response.setContentType("application/json");
                response.setCharacterEncoding("UTF-8");
                mapper.writeValue(response.getWriter(), Map.of(
                                "timestamp", LocalDateTime.now().toString(),
                                "status", status,
                                "message", message,
                                "path", request.getRequestURI()));
        }

}
