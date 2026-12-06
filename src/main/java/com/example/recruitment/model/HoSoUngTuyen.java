package com.example.recruitment.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "ho_so_ung_tuyen", uniqueConstraints = @UniqueConstraint(name = "uq_ung_vien_tin", columnNames = {
        "id_ung_vien", "id_tin_tuyen_dung" }))
public class HoSoUngTuyen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ho_so_ung_tuyen")
    private Long idHoSoUngTuyen;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "ban_chup_tin_tuyen_dung", nullable = false, columnDefinition = "json")
    private String banChupTinTuyenDung;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_tin_tuyen_dung", nullable = false)
    private TinTuyenDung tinTuyenDung;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ung_vien", nullable = false)
    private HoSoUngVien ungVien;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_cv", nullable = false)
    private Cv cv;

    @Column(name = "thu_gioi_thieu", columnDefinition = "TEXT")
    private String thuGioiThieu;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false)
    private TrangThai trangThai = TrangThai.DA_NOP;

    @Column(name = "ngay_nop", nullable = false, updatable = false)
    private LocalDateTime ngayNop;

    @PrePersist
    protected void truocKhiThem() {
        ngayNop = LocalDateTime.now();
    }

    public enum TrangThai {
        DA_NOP,
        SANG_LOC,
        PHONG_VAN,
        DE_NGHI_TUYEN,
        TRUNG_TUYEN,
        TU_CHOI,
        DA_RUT
    }

    public Long getIdHoSoUngTuyen() {
        return idHoSoUngTuyen;
    }

    public void setIdHoSoUngTuyen(Long idHoSoUngTuyen) {
        this.idHoSoUngTuyen = idHoSoUngTuyen;
    }

    public TinTuyenDung getTinTuyenDung() {
        return tinTuyenDung;
    }

    public void setTinTuyenDung(TinTuyenDung tinTuyenDung) {
        this.tinTuyenDung = tinTuyenDung;
    }

    public HoSoUngVien getUngVien() {
        return ungVien;
    }

    public void setUngVien(HoSoUngVien ungVien) {
        this.ungVien = ungVien;
    }

    public Cv getCv() {
        return cv;
    }

    public void setCv(Cv cv) {
        this.cv = cv;
    }

    public String getThuGioiThieu() {
        return thuGioiThieu;
    }

    public void setThuGioiThieu(String thuGioiThieu) {
        this.thuGioiThieu = thuGioiThieu;
    }

    public TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(TrangThai trangThai) {
        this.trangThai = trangThai;
    }

    public LocalDateTime getNgayNop() {
        return ngayNop;
    }

    public void setNgayNop(LocalDateTime ngayNop) {
        this.ngayNop = ngayNop;
    }

    public String getBanChupTinTuyenDung() {
        return banChupTinTuyenDung;
    }

    public void setBanChupTinTuyenDung(String banChupTinTuyenDung) {
        this.banChupTinTuyenDung = banChupTinTuyenDung;
    }

    // Tạo getter/setter cho các thuộc tính
}
