package com.example.recruitment.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<?> khongCoQuyen(AccessDeniedException e, HttpServletRequest request) {
        return loi(403, "Ban khong co quyen thuc hien thao tac nay", request);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<?> chuaXacThuc(AuthenticationException e, HttpServletRequest request) {
        return loi(401, "Thong tin dang nhap khong hop le", request);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<?> theoTrangThai(ResponseStatusException e, HttpServletRequest request) {
        return loi(e.getStatusCode().value(),
                e.getReason() == null ? "Yeu cau khong thanh cong" : e.getReason(), request);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> duLieuKhongHopLe(MethodArgumentNotValidException e,
                                             HttpServletRequest request) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return loi(400, message.isBlank() ? "Du lieu khong hop le" : message, request);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<?> jsonKhongHopLe(HttpMessageNotReadableException e,
                                           HttpServletRequest request) {
        return loi(400, "JSON, ngay gio hoac gia tri enum khong hop le", request);
    }

    @ExceptionHandler({IllegalArgumentException.class, ConstraintViolationException.class})
    public ResponseEntity<?> loiNghiepVu(RuntimeException e, HttpServletRequest request) {
        return loi(400, e.getMessage() == null ? "Du lieu khong hop le" : e.getMessage(), request);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> xungDotDuLieu(DataIntegrityViolationException e,
                                          HttpServletRequest request) {
        log.warn("Xung dot du lieu tai {}", request.getRequestURI());
        return loi(409, "Du lieu bi trung hoac vi pham rang buoc database", request);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<?> tepQuaLon(MaxUploadSizeExceededException e,
                                      HttpServletRequest request) {
        return loi(413, "File vuot qua dung luong cho phep", request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> loiConLai(Exception e, HttpServletRequest request) {
        // Preserve framework errors such as 404, 405, 415 and missing parameters.
        if (e instanceof ErrorResponse error) {
            HttpStatus status = HttpStatus.resolve(error.getStatusCode().value());
            return loi(error.getStatusCode().value(),
                    status == null ? "Yeu cau khong hop le" : status.getReasonPhrase(), request);
        }
        log.error("Loi server tai {}", request.getRequestURI(), e);
        return loi(500, "Loi he thong. Kiem tra log server", request);
    }

    private ResponseEntity<?> loi(int status, String message, HttpServletRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("status", status);
        body.put("message", message);
        body.put("path", request.getRequestURI());
        return ResponseEntity.status(status).body(body);
    }
}
