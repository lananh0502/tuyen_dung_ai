package com.example.recruitment.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ho_so_ung_vien")
public class HoSoUngVien {

    @Id
    @Column(name = "id_ung_vien")
    private Long idUngVien;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ung_vien", nullable = false)
    private NguoiDung nguoiDung;

    @Column(name = "tieu_de_ho_so", length = 200)
    private String tieuDeHoSo;
    @Column(name = "dia_chi", length = 255)
    private String diaChi;
    @Column(name = "gioi_thieu", columnDefinition = "TEXT")
    private String gioiThieu;
    @Column(name = "hoc_van", columnDefinition = "TEXT")
    private String hocVan;
    @Column(name = "kinh_nghiem", columnDefinition = "TEXT")
    private String kinhNghiem;
    @Column(name = "ky_nang", columnDefinition = "TEXT")
    private String kyNang;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    @Column(name = "ngay_cap_nhat", nullable = false)
    private LocalDateTime ngayCapNhat;
    @Column(name = "ngay_sinh")
    private java.time.LocalDate ngaySinh;

    public java.time.LocalDate getNgaySinh() {
        return ngaySinh;
    }

    public void setNgaySinh(java.time.LocalDate ngaySinh) {
        this.ngaySinh = ngaySinh;
    }

    public HoSoUngVien() {
    }

    public HoSoUngVien(NguoiDung nguoiDung) {
        this.nguoiDung = nguoiDung;
    }

    @PrePersist
    protected void truocKhiThem() {
        LocalDateTime hienTai = LocalDateTime.now();
        ngayTao = hienTai;
        ngayCapNhat = hienTai;
    }

    @PreUpdate
    protected void truocKhiCapNhat() {
        ngayCapNhat = LocalDateTime.now();
    }

    public Long getIdUngVien() {
        return idUngVien;
    }

    public NguoiDung getNguoiDung() {
        return nguoiDung;
    }

    public String getTieuDeHoSo() {
        return tieuDeHoSo;
    }

    public void setTieuDeHoSo(String v) {
        tieuDeHoSo = v;
    }

    public String getDiaChi() {
        return diaChi;
    }

    public void setDiaChi(String v) {
        diaChi = v;
    }

    public String getGioiThieu() {
        return gioiThieu;
    }

    public void setGioiThieu(String v) {
        gioiThieu = v;
    }

    public String getHocVan() {
        return hocVan;
    }

    public void setHocVan(String v) {
        hocVan = v;
    }

    public String getKinhNghiem() {
        return kinhNghiem;
    }

    public void setKinhNghiem(String v) {
        kinhNghiem = v;
    }

    public String getKyNang() {
        return kyNang;
    }

    public void setKyNang(String v) {
        kyNang = v;
    }

}
