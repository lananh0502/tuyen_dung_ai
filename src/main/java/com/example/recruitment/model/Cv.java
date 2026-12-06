package com.example.recruitment.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "cv")
public class Cv {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cv")
    private Long idCv;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ung_vien", nullable = false)
    private HoSoUngVien hoSoUngVien;

    @Column(name = "ten_tep_goc", nullable = false, length = 255)
    private String tenTepGoc;

    @Column(name = "duong_dan_luu_tru", nullable = false, length = 500)
    private String duongDanLuuTru;

    @Column(name = "loai_tep", nullable = false, length = 100)
    private String loaiTep;

    @Column(name = "kich_thuoc_byte", nullable = false)
    private Long kichThuocByte;

    @Column(name = "noi_dung_trich_xuat", columnDefinition = "LONGTEXT")
    private String noiDungTrichXuat;

    @Column(name = "ngay_an")
    private LocalDateTime ngayAn;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    public Cv() {
    }

    @PrePersist
    protected void truocKhiThem() {
        ngayTao = LocalDateTime.now();
    }

    public Long getIdCv() {
        return idCv;
    }

    public HoSoUngVien getHoSoUngVien() {
        return hoSoUngVien;
    }

    public void setHoSoUngVien(HoSoUngVien hoSoUngVien) {
        this.hoSoUngVien = hoSoUngVien;
    }

    public String getTenTepGoc() {
        return tenTepGoc;
    }

    public void setTenTepGoc(String tenTepGoc) {
        this.tenTepGoc = tenTepGoc;
    }

    public String getDuongDanLuuTru() {
        return duongDanLuuTru;
    }

    public void setDuongDanLuuTru(String duongDanLuuTru) {
        this.duongDanLuuTru = duongDanLuuTru;
    }

    public String getLoaiTep() {
        return loaiTep;
    }

    public void setLoaiTep(String loaiTep) {
        this.loaiTep = loaiTep;
    }

    public Long getKichThuocByte() {
        return kichThuocByte;
    }

    public void setKichThuocByte(Long kichThuocByte) {
        this.kichThuocByte = kichThuocByte;
    }

    public String getNoiDungTrichXuat() {
        return noiDungTrichXuat;
    }

    public void setNoiDungTrichXuat(String noiDungTrichXuat) {
        this.noiDungTrichXuat = noiDungTrichXuat;
    }

    public LocalDateTime getNgayAn() {
        return ngayAn;
    }

    public void setNgayAn(LocalDateTime ngayAn) {
        this.ngayAn = ngayAn;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }
}
