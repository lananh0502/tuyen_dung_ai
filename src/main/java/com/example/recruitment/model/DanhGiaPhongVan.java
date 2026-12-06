package com.example.recruitment.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "danh_gia_phong_van", uniqueConstraints = @UniqueConstraint(name = "uq_danh_gia_phong_van", columnNames = {
        "id_lich_phong_van",
        "id_nguoi_danh_gia"
}))
public class DanhGiaPhongVan {

    public enum KetLuan {
        DAT,
        KHONG_DAT,
        CAN_CAN_NHAC
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_danh_gia_phong_van")
    private Long idDanhGiaPhongVan;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_lich_phong_van", nullable = false)
    private LichPhongVan lichPhongVan;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nguoi_danh_gia", nullable = false)
    private NguoiDung nguoiDanhGia;

    @Column(name = "diem_chuyen_mon", nullable = false, precision = 4, scale = 2)
    private BigDecimal diemChuyenMon;

    @Column(name = "diem_giao_tiep", nullable = false, precision = 4, scale = 2)
    private BigDecimal diemGiaoTiep;

    @Column(name = "diem_thai_do", nullable = false, precision = 4, scale = 2)
    private BigDecimal diemThaiDo;

    @Column(name = "nhan_xet", nullable = false, columnDefinition = "TEXT")
    private String nhanXet;

    @Enumerated(EnumType.STRING)
    @Column(name = "ket_luan", nullable = false)
    private KetLuan ketLuan;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    @Column(name = "ngay_cap_nhat", nullable = false)
    private LocalDateTime ngayCapNhat;
    @Column(name = "loi_nhan_ung_vien", columnDefinition = "TEXT")
    private String loiNhanUngVien;

    @Column(name = "ngay_cong_bo")
    private LocalDateTime ngayCongBo;

    public DanhGiaPhongVan() {
    }

    @PrePersist
    protected void truocKhiTao() {
        LocalDateTime hienTai = LocalDateTime.now();
        ngayTao = hienTai;
        ngayCapNhat = hienTai;
    }

    @PreUpdate
    protected void truocKhiCapNhat() {
        ngayCapNhat = LocalDateTime.now();
    }

    public Long getIdDanhGiaPhongVan() {
        return idDanhGiaPhongVan;
    }

    public LichPhongVan getLichPhongVan() {
        return lichPhongVan;
    }

    public void setLichPhongVan(LichPhongVan lichPhongVan) {
        this.lichPhongVan = lichPhongVan;
    }

    public NguoiDung getNguoiDanhGia() {
        return nguoiDanhGia;
    }

    public void setNguoiDanhGia(NguoiDung nguoiDanhGia) {
        this.nguoiDanhGia = nguoiDanhGia;
    }

    public BigDecimal getDiemChuyenMon() {
        return diemChuyenMon;
    }

    public void setDiemChuyenMon(BigDecimal diemChuyenMon) {
        this.diemChuyenMon = diemChuyenMon;
    }

    public BigDecimal getDiemGiaoTiep() {
        return diemGiaoTiep;
    }

    public void setDiemGiaoTiep(BigDecimal diemGiaoTiep) {
        this.diemGiaoTiep = diemGiaoTiep;
    }

    public BigDecimal getDiemThaiDo() {
        return diemThaiDo;
    }

    public void setDiemThaiDo(BigDecimal diemThaiDo) {
        this.diemThaiDo = diemThaiDo;
    }

    public String getNhanXet() {
        return nhanXet;
    }

    public void setNhanXet(String nhanXet) {
        this.nhanXet = nhanXet;
    }

    public KetLuan getKetLuan() {
        return ketLuan;
    }

    public void setKetLuan(KetLuan ketLuan) {
        this.ketLuan = ketLuan;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }

    public LocalDateTime getNgayCapNhat() {
        return ngayCapNhat;
    }

    public String getLoiNhanUngVien() {
        return loiNhanUngVien;
    }

    public void setLoiNhanUngVien(String loiNhanUngVien) {
        this.loiNhanUngVien = loiNhanUngVien;
    }

    public LocalDateTime getNgayCongBo() {
        return ngayCongBo;
    }

    public void setNgayCongBo(LocalDateTime ngayCongBo) {
        this.ngayCongBo = ngayCongBo;
    }
}
