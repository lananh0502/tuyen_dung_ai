package com.example.recruitment.service;
import com.example.recruitment.dto.TaiKhoanResponse;
import com.example.recruitment.repository.NguoiDungRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
public class TaiKhoanService {
 private final NguoiDungRepository repository;
 public TaiKhoanService(NguoiDungRepository repository) { this.repository = repository; }
 @Transactional(readOnly=true)
 public TaiKhoanResponse lay(String id) {
  var n = repository.findById(Long.valueOf(id)).orElseThrow(() ->
   new ResponseStatusException(HttpStatus.NOT_FOUND, "Khong tim thay tai khoan"));
  return new TaiKhoanResponse(n.getIdNguoiDung(), n.getHoTen(), n.getThuDienTu(),
   n.getSoDienThoai(), n.getVaiTro().getMaVaiTro());
 }
}
