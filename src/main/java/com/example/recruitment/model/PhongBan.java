package com.example.recruitment.model;

import jakarta.persistence.*;

@Entity
@Table(name = "phong_ban")
public class PhongBan {

    public enum TrangThai {
        HOAT_DONG,
        NGUNG_HOAT_DONG
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_phong_ban")
    private Long idPhongBan;

    @Column(name = "ma_phong_ban", nullable = false,
            unique = true, length = 30)
    private String maPhongBan;

    @Column(name = "ten_phong_ban", nullable = false, length = 150)
    private String tenPhongBan;

    @Column(name = "mo_ta", columnDefinition = "TEXT")
    private String moTa;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false)
    private TrangThai trangThai = TrangThai.HOAT_DONG;

    public PhongBan() {
    }

    public Long getIdPhongBan() {
        return idPhongBan;
    }

    public String getMaPhongBan() {
        return maPhongBan;
    }

    public void setMaPhongBan(String maPhongBan) {
        this.maPhongBan = maPhongBan;
    }

    public String getTenPhongBan() {
        return tenPhongBan;
    }

    public void setTenPhongBan(String tenPhongBan) {
        this.tenPhongBan = tenPhongBan;
    }

    public String getMoTa() {
        return moTa;
    }

    public void setMoTa(String moTa) {
        this.moTa = moTa;
    }

    public TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(TrangThai trangThai) {
        this.trangThai = trangThai;
    }
}
