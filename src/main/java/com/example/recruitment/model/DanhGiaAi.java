package com.example.recruitment.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "danh_gia_ai")
public class DanhGiaAi {

    public enum TrangThai {
        CHO_XU_LY,
        DANG_XU_LY,
        HOAN_THANH,
        THAT_BAI
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_danh_gia_ai")
    private Long idDanhGiaAi;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ho_so_ung_tuyen", nullable = false)
    private HoSoUngTuyen hoSoUngTuyen;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nguoi_yeu_cau", nullable = false)
    private NguoiDung nguoiYeuCau;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false)
    private TrangThai trangThai = TrangThai.CHO_XU_LY;

    @Column(name = "diem_phu_hop", precision = 5, scale = 2)
    private BigDecimal diemPhuHop;

    @Column(name = "diem_phu_hop_chi_tiet", columnDefinition = "TEXT")
    private String diemPhuHopChiTiet;

    @Column(name = "diem_con_thieu", columnDefinition = "TEXT")
    private String diemConThieu;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "du_lieu_ket_qua", columnDefinition = "JSON")
    private String duLieuKetQua;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
        name = "ban_chup_dau_vao",
        nullable = false,
        columnDefinition = "JSON"
    )
    private String banChupDauVao;

    @Column(name = "ten_mo_hinh", length = 100)
    private String tenMoHinh;

    @Column(name = "phien_ban_cau_lenh", length = 50)
    private String phienBanCauLenh;

    @Column(name = "thong_bao_loi", columnDefinition = "TEXT")
    private String thongBaoLoi;

    @Column(name = "ngay_hoan_thanh")
    private LocalDateTime ngayHoanThanh;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    public DanhGiaAi() {
    }

    @PrePersist
    protected void truocKhiTao() {
        ngayTao = LocalDateTime.now();
    }

    public Long getIdDanhGiaAi() {
        return idDanhGiaAi;
    }

    public HoSoUngTuyen getHoSoUngTuyen() {
        return hoSoUngTuyen;
    }

    public void setHoSoUngTuyen(HoSoUngTuyen hoSoUngTuyen) {
        this.hoSoUngTuyen = hoSoUngTuyen;
    }

    public NguoiDung getNguoiYeuCau() {
        return nguoiYeuCau;
    }

    public void setNguoiYeuCau(NguoiDung nguoiYeuCau) {
        this.nguoiYeuCau = nguoiYeuCau;
    }

    public TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(TrangThai trangThai) {
        this.trangThai = trangThai;
    }

    public BigDecimal getDiemPhuHop() {
        return diemPhuHop;
    }

    public void setDiemPhuHop(BigDecimal diemPhuHop) {
        this.diemPhuHop = diemPhuHop;
    }

    public String getDiemPhuHopChiTiet() {
        return diemPhuHopChiTiet;
    }

    public void setDiemPhuHopChiTiet(String diemPhuHopChiTiet) {
        this.diemPhuHopChiTiet = diemPhuHopChiTiet;
    }

    public String getDiemConThieu() {
        return diemConThieu;
    }

    public void setDiemConThieu(String diemConThieu) {
        this.diemConThieu = diemConThieu;
    }

    public String getDuLieuKetQua() {
        return duLieuKetQua;
    }

    public void setDuLieuKetQua(String duLieuKetQua) {
        this.duLieuKetQua = duLieuKetQua;
    }

    public String getBanChupDauVao() {
        return banChupDauVao;
    }

    public void setBanChupDauVao(String banChupDauVao) {
        this.banChupDauVao = banChupDauVao;
    }

    public String getTenMoHinh() {
        return tenMoHinh;
    }

    public void setTenMoHinh(String tenMoHinh) {
        this.tenMoHinh = tenMoHinh;
    }

    public String getPhienBanCauLenh() {
        return phienBanCauLenh;
    }

    public void setPhienBanCauLenh(String phienBanCauLenh) {
        this.phienBanCauLenh = phienBanCauLenh;
    }

    public String getThongBaoLoi() {
        return thongBaoLoi;
    }

    public void setThongBaoLoi(String thongBaoLoi) {
        this.thongBaoLoi = thongBaoLoi;
    }

    public LocalDateTime getNgayHoanThanh() {
        return ngayHoanThanh;
    }

    public void setNgayHoanThanh(LocalDateTime ngayHoanThanh) {
        this.ngayHoanThanh = ngayHoanThanh;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }
}
