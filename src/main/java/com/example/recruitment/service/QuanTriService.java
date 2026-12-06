package com.example.recruitment.service;
import com.example.recruitment.dto.*;
import com.example.recruitment.model.*;
import com.example.recruitment.repository.*;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
@Service
public class QuanTriService {
 private final NguoiDungRepository nguoiDung;
 private final VaiTroRepository vaiTro;
 private final PhongBanRepository phongBan;
 private final PasswordEncoder encoder;
 public QuanTriService(NguoiDungRepository n,VaiTroRepository v,PhongBanRepository p,PasswordEncoder e) {
  nguoiDung=n;vaiTro=v;phongBan=p;encoder=e;
 }
 private QuanLyTaiKhoanResponse taiKhoan(NguoiDung n) {
  return new QuanLyTaiKhoanResponse(n.getIdNguoiDung(),n.getHoTen(),n.getThuDienTu(),
   n.getVaiTro().getMaVaiTro(),n.getTrangThai());
 }
 @Transactional(readOnly=true)
 public List<QuanLyTaiKhoanResponse> danhSach() {
  return nguoiDung.findAll(org.springframework.data.domain.Sort.by("idNguoiDung").descending())
   .stream().map(this::taiKhoan).toList();
 }
 @Transactional
 public QuanLyTaiKhoanResponse taoNhanVien(DangKyRequest r) {
  String email=r.getThuDienTu().trim().toLowerCase(Locale.ROOT);
  if(nguoiDung.existsByThuDienTu(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email da duoc su dung");
  var v=vaiTro.findByMaVaiTro("NHAN_VIEN_TUYEN_DUNG").orElseThrow(() -> new IllegalStateException("Chua co vai tro nhan vien"));
  var n=new NguoiDung();n.setHoTen(r.getHoTen().trim());n.setThuDienTu(email);
  n.setSoDienThoai(r.getSoDienThoai());n.setMatKhauBam(encoder.encode(r.getMatKhau()));
  n.setVaiTro(v);n.setTrangThai(NguoiDung.TrangThai.HOAT_DONG);
  return taiKhoan(nguoiDung.saveAndFlush(n));
 }
 @Transactional
 public QuanLyTaiKhoanResponse khoa(Long id,String idQuanTri,boolean khoa) {
  if(khoa && id.equals(Long.valueOf(idQuanTri))) throw new IllegalArgumentException("Khong duoc tu khoa tai khoan");
  var n=nguoiDung.timDeCapNhat(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Khong tim thay tai khoan"));
  // Tai khoan quan tri khong bi khoa qua API nay de tranh mat quyen quan ly.
  if("QUAN_TRI".equals(n.getVaiTro().getMaVaiTro())) throw new IllegalArgumentException("Khong khoa tai khoan quan tri qua API nay");
  n.setTrangThai(khoa?NguoiDung.TrangThai.BI_KHOA:NguoiDung.TrangThai.HOAT_DONG);
  return taiKhoan(nguoiDung.save(n));
 }
 private QuanLyPhongBanResponse chuyen(PhongBan p) {
  return new QuanLyPhongBanResponse(p.getIdPhongBan(),p.getMaPhongBan(),p.getTenPhongBan(),p.getMoTa(),p.getTrangThai());
 }
 @Transactional(readOnly=true)
 public List<QuanLyPhongBanResponse> phongBan() {
  return phongBan.findAll(org.springframework.data.domain.Sort.by("tenPhongBan"))
   .stream().map(this::chuyen).toList();
 }
 @Transactional
 public QuanLyPhongBanResponse luuPhongBan(Long id,TaoPhongBanRequest r) {
  var p=id==null ? new PhongBan() : phongBan.findById(id).orElseThrow(() ->
   new ResponseStatusException(HttpStatus.NOT_FOUND,"Khong tim thay phong ban"));
  p.setMaPhongBan(r.maPhongBan().trim().toUpperCase(Locale.ROOT));p.setTenPhongBan(r.tenPhongBan().trim());
  p.setMoTa(r.moTa());p.setTrangThai(r.trangThai());return chuyen(phongBan.saveAndFlush(p));
 }
}
