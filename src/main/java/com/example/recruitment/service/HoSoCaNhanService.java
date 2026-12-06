package com.example.recruitment.service;
import com.example.recruitment.dto.*;
import com.example.recruitment.model.HoSoUngVien;
import com.example.recruitment.repository.HoSoUngVienRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
public class HoSoCaNhanService {
 private final HoSoUngVienRepository repository;
 public HoSoCaNhanService(HoSoUngVienRepository repository) { this.repository = repository; }
 private HoSoUngVien tim(String id) {
  return repository.findById(Long.valueOf(id)).orElseThrow(() ->
   new ResponseStatusException(HttpStatus.NOT_FOUND, "Khong tim thay ho so ung vien"));
 }
 private HoSoCaNhanResponse chuyen(HoSoUngVien h) {
  var n = h.getNguoiDung();
  return new HoSoCaNhanResponse(h.getIdUngVien(), n.getHoTen(), n.getThuDienTu(),
   n.getSoDienThoai(), h.getTieuDeHoSo(), h.getDiaChi(), h.getGioiThieu(),
   h.getHocVan(), h.getKinhNghiem(), h.getKyNang());
 }
 @Transactional(readOnly=true)
 public HoSoCaNhanResponse lay(String id) { return chuyen(tim(id)); }
 @Transactional
 public HoSoCaNhanResponse capNhat(String id, CapNhatHoSoCaNhanRequest r) {
  var h = tim(id);
  h.getNguoiDung().setHoTen(r.hoTen().trim());
  h.getNguoiDung().setSoDienThoai(r.soDienThoai());
  h.setTieuDeHoSo(r.tieuDeHoSo()); h.setDiaChi(r.diaChi()); h.setGioiThieu(r.gioiThieu());
  h.setHocVan(r.hocVan()); h.setKinhNghiem(r.kinhNghiem()); h.setKyNang(r.kyNang());
  return chuyen(repository.save(h));
 }
}
