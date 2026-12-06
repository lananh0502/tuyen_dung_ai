package com.example.recruitment.dto;
import com.example.recruitment.model.TinTuyenDung;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record ChiTietTinResponse(
 Long idTinTuyenDung, Long idPhongBan, String tenPhongBan, Long idNhanVienTuyenDung,
 String tieuDe, String moTa, String yeuCau, String quyenLoi, String diaDiem,
 TinTuyenDung.HinhThucLamViec hinhThucLamViec, BigDecimal luongToiThieu,
 BigDecimal luongToiDa, String donViTienTe, Integer soLuongTuyen,
 LocalDateTime hanNopHoSo, TinTuyenDung.TrangThai trangThai, LocalDateTime ngayDang) {}
