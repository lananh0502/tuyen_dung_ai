package com.example.recruitment.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tin_tuyen_dung")
public class TinTuyenDung {

    public enum HinhThucLamViec {
        TOAN_THOI_GIAN,
        BAN_THOI_GIAN,
        THUC_TAP,
        HOP_DONG
    }

    public enum TrangThai {
        BAN_NHAP,
        DANG_MO,
        DA_DONG
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tin_tuyen_dung")
    private Long idTinTuyenDung;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_phong_ban", nullable = false)
    private PhongBan phongBan;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nhan_vien_tuyen_dung", nullable = false)
    private NguoiDung nhanVienTuyenDung;

    @Column(name = "tieu_de", nullable = false, length = 200)
    private String tieuDe;

    @Column(name = "mo_ta", nullable = false, columnDefinition = "TEXT")
    private String moTa;

    @Column(name = "yeu_cau", nullable = false, columnDefinition = "TEXT")
    private String yeuCau;

    @Column(name = "quyen_loi", columnDefinition = "TEXT")
    private String quyenLoi;

    @Column(name = "dia_diem", nullable = false, length = 200)
    private String diaDiem;

    @Enumerated(EnumType.STRING)
    @Column(name = "hinh_thuc_lam_viec", nullable = false)
    private HinhThucLamViec hinhThucLamViec;

    @Column(name = "luong_toi_thieu", precision = 15, scale = 2)
    private BigDecimal luongToiThieu;

    @Column(name = "luong_toi_da", precision = 15, scale = 2)
    private BigDecimal luongToiDa;

    @Column( name = "don_vi_tien_te", nullable = false,columnDefinition = "CHAR(3)" )
    private String donViTienTe = "VND";

    @Column(name = "so_luong_tuyen", nullable = false)
    private Integer soLuongTuyen = 1;

    @Column(name = "han_nop_ho_so", nullable = false)
    private LocalDateTime hanNopHoSo;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false)
    private TrangThai trangThai = TrangThai.BAN_NHAP;

    @Column(name = "ngay_dang")
    private LocalDateTime ngayDang;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    @Column(name = "ngay_cap_nhat", nullable = false)
    private LocalDateTime ngayCapNhat;

    public TinTuyenDung() {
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

    public Long getIdTinTuyenDung() {
        return idTinTuyenDung;
    }

    public void setIdTinTuyenDung(Long idTinTuyenDung) {
        this.idTinTuyenDung = idTinTuyenDung;
    }

    public PhongBan getPhongBan() {
        return phongBan;
    }

    public void setPhongBan(PhongBan phongBan) {
        this.phongBan = phongBan;
    }

    public NguoiDung getNhanVienTuyenDung() {
        return nhanVienTuyenDung;
    }

    public void setNhanVienTuyenDung(NguoiDung nhanVienTuyenDung) {
        this.nhanVienTuyenDung = nhanVienTuyenDung;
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

    public HinhThucLamViec getHinhThucLamViec() {
        return hinhThucLamViec;
    }

    public void setHinhThucLamViec(HinhThucLamViec hinhThucLamViec) {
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

    public String getDonViTienTe() {
        return donViTienTe;
    }

    public void setDonViTienTe(String donViTienTe) {
        this.donViTienTe = donViTienTe;
    }

    public Integer getSoLuongTuyen() {
        return soLuongTuyen;
    }

    public void setSoLuongTuyen(Integer soLuongTuyen) {
        this.soLuongTuyen = soLuongTuyen;
    }

    public LocalDateTime getHanNopHoSo() {
        return hanNopHoSo;
    }

    public void setHanNopHoSo(LocalDateTime hanNopHoSo) {
        this.hanNopHoSo = hanNopHoSo;
    }

    public TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(TrangThai trangThai) {
        this.trangThai = trangThai;
    }

    public LocalDateTime getNgayDang() {
        return ngayDang;
    }

    public void setNgayDang(LocalDateTime ngayDang) {
        this.ngayDang = ngayDang;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }

    public void setNgayTao(LocalDateTime ngayTao) {
        this.ngayTao = ngayTao;
    }

    public LocalDateTime getNgayCapNhat() {
        return ngayCapNhat;
    }

    public void setNgayCapNhat(LocalDateTime ngayCapNhat) {
        this.ngayCapNhat = ngayCapNhat;
    }

    // Getter va Setter se tao tu dong trong VS Code
}
