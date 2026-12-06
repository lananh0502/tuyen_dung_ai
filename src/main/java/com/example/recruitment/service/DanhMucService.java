package com.example.recruitment.service;
import com.example.recruitment.dto.*;
import com.example.recruitment.model.*;
import com.example.recruitment.repository.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
public class DanhMucService {
 private final PhongBanRepository phongBan;
 private final NguoiDungRepository nguoiDung;
 public DanhMucService(PhongBanRepository p, NguoiDungRepository n) { phongBan=p; nguoiDung=n; }
 @Transactional(readOnly=true)
 public List<PhongBanResponse> phongBan() {
  return phongBan.findByTrangThaiOrderByTenPhongBanAsc(PhongBan.TrangThai.HOAT_DONG)
   .stream().map(p -> new PhongBanResponse(p.getIdPhongBan(),p.getMaPhongBan(),p.getTenPhongBan())).toList();
 }
 @Transactional(readOnly=true)
 public List<NguoiPhongVanResponse> nguoiPhongVan() {
  return nguoiDung.findByTrangThaiAndVaiTroMaVaiTroInOrderByHoTenAsc(NguoiDung.TrangThai.HOAT_DONG,
   List.of("NHAN_VIEN_TUYEN_DUNG","QUAN_TRI")).stream()
   .map(n -> new NguoiPhongVanResponse(n.getIdNguoiDung(),n.getHoTen(),n.getVaiTro().getMaVaiTro())).toList();
 }
}
