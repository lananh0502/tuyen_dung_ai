package com.example.recruitment.dto;

import com.example.recruitment.model.TinTuyenDung;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class DangTinRequest {

    @NotNull
    @Positive
    private Long idPhongBan;

    @NotBlank
    @Size(max = 200)
    private String tieuDe;

    @NotBlank
    @Size(max = 10000)
    private String moTa;

    @NotBlank
    @Size(max = 10000)
    private String yeuCau;

    @Size(max = 10000)
    private String quyenLoi;

    @NotBlank
    @Size(max = 200)
    private String diaDiem;

    @NotNull
    private TinTuyenDung.HinhThucLamViec hinhThucLamViec;

    @DecimalMin("0.0")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal luongToiThieu;
    @DecimalMin("0.0")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal luongToiDa;

    @NotBlank
    @Pattern(regexp = "[A-Za-z]{3}")
    private String donViTienTe = "VND";

    @NotNull
    @Future
    private LocalDateTime hanNopHoSo;

    @NotNull
    @Min(1)
    private Integer soLuongTuyen = 1;

    public Long getIdPhongBan() {
        return idPhongBan;
    }

    public void setIdPhongBan(Long idPhongBan) {
        this.idPhongBan = idPhongBan;
    }

    public String getTieuDe() {
        return tieuDe;
    }

    public void setTieuDe(String tieuDe) {
        this.tieuDe = tieuDe;
    }

    public String getMoTa() {
        return moTa;
    }

    public void setMoTa(String moTa) {
        this.moTa = moTa;
    }

    public String getYeuCau() {
        return yeuCau;
    }

    public void setYeuCau(String yeuCau) {
        this.yeuCau = yeuCau;
    }

    public String getQuyenLoi() {
        return quyenLoi;
    }

    public void setQuyenLoi(String quyenLoi) {
        this.quyenLoi = quyenLoi;
    }

    public String getDiaDiem() {
        return diaDiem;
    }

    public void setDiaDiem(String diaDiem) {
        this.diaDiem = diaDiem;
    }

    public TinTuyenDung.HinhThucLamViec getHinhThucLamViec() {
        return hinhThucLamViec;
    }

    public void setHinhThucLamViec(
            TinTuyenDung.HinhThucLamViec hinhThucLamViec) {
        this.hinhThucLamViec = hinhThucLamViec;
    }

    public BigDecimal getLuongToiThieu() {
        return luongToiThieu;
    }

    public void setLuongToiThieu(BigDecimal luongToiThieu) {
        this.luongToiThieu = luongToiThieu;
    }

    public BigDecimal getLuongToiDa() {
        return luongToiDa;
    }

    public void setLuongToiDa(BigDecimal luongToiDa) {
        this.luongToiDa = luongToiDa;
    }

    public LocalDateTime getHanNopHoSo() {
        return hanNopHoSo;
    }

    public void setHanNopHoSo(LocalDateTime hanNopHoSo) {
        this.hanNopHoSo = hanNopHoSo;
    }

    public Integer getSoLuongTuyen() {
        return soLuongTuyen;
    }

    public void setSoLuongTuyen(Integer soLuongTuyen) {
        this.soLuongTuyen = soLuongTuyen;
    }
    public String getDonViTienTe() { return donViTienTe; }
    public void setDonViTienTe(String donViTienTe) { this.donViTienTe = donViTienTe; }

}
