package com.example.recruitment.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "lich_phong_van",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_lich_phong_van_1",
                columnNames = {"id_ho_so_ung_tuyen", "so_vong"}
        )
)
public class LichPhongVan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_lich_phong_van")
    private Long idLichPhongVan;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ho_so_ung_tuyen", nullable = false)
    private HoSoUngTuyen hoSoUngTuyen;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nguoi_phong_van", nullable = false)
    private NguoiDung nguoiPhongVan;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nguoi_tao", nullable = false)
    private NguoiDung nguoiTao;

    @Column(name = "so_vong", nullable = false)
    private Integer soVong = 1;

    @Column(name = "thoi_gian_bat_dau", nullable = false)
    private LocalDateTime thoiGianBatDau;

    @Column(name = "thoi_gian_ket_thuc", nullable = false)
    private LocalDateTime thoiGianKetThuc;

    @Enumerated(EnumType.STRING)
    @Column(name = "hinh_thuc", nullable = false)
    private HinhThuc hinhThuc;

    @Column(name = "duong_dan_cuoc_hop", length = 1000)
    private String duongDanCuocHop;

    @Column(name = "dia_diem", length = 255)
    private String diaDiem;

    @Column(name = "huong_dan", columnDefinition = "TEXT")
    private String huongDan;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false)
    private TrangThai trangThai = TrangThai.DA_LEN_LICH;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    @Column(name = "ngay_cap_nhat", nullable = false)
    private LocalDateTime ngayCapNhat;

    public enum HinhThuc {
        TRUC_TUYEN,
        TRUC_TIEP
    }

    public enum TrangThai {
        DA_LEN_LICH,
        HOAN_THANH,
        DA_HUY
    }

    public LichPhongVan() {
    }

    @PrePersist
    protected void truocKhiThem() {
        LocalDateTime hienTai = LocalDateTime.now();
        ngayTao = hienTai;
        ngayCapNhat = hienTai;
    }

    @PreUpdate
    protected void truocKhiSua() {
        ngayCapNhat = LocalDateTime.now();
    }

    public Long getIdLichPhongVan() {
        return idLichPhongVan;
    }

    public HoSoUngTuyen getHoSoUngTuyen() {
        return hoSoUngTuyen;
    }

    public void setHoSoUngTuyen(HoSoUngTuyen hoSoUngTuyen) {
        this.hoSoUngTuyen = hoSoUngTuyen;
    }

    public NguoiDung getNguoiPhongVan() {
        return nguoiPhongVan;
    }

    public void setNguoiPhongVan(NguoiDung nguoiPhongVan) {
        this.nguoiPhongVan = nguoiPhongVan;
    }

    public NguoiDung getNguoiTao() {
        return nguoiTao;
    }

    public void setNguoiTao(NguoiDung nguoiTao) {
        this.nguoiTao = nguoiTao;
    }

    public Integer getSoVong() {
        return soVong;
    }

    public void setSoVong(Integer soVong) {
        this.soVong = soVong;
    }

    public LocalDateTime getThoiGianBatDau() {
        return thoiGianBatDau;
    }

    public void setThoiGianBatDau(LocalDateTime thoiGianBatDau) {
        this.thoiGianBatDau = thoiGianBatDau;
    }

    public LocalDateTime getThoiGianKetThuc() {
        return thoiGianKetThuc;
    }

    public void setThoiGianKetThuc(LocalDateTime thoiGianKetThuc) {
        this.thoiGianKetThuc = thoiGianKetThuc;
    }

    public HinhThuc getHinhThuc() {
        return hinhThuc;
    }

    public void setHinhThuc(HinhThuc hinhThuc) {
        this.hinhThuc = hinhThuc;
    }

    public String getDuongDanCuocHop() {
        return duongDanCuocHop;
    }

    public void setDuongDanCuocHop(String duongDanCuocHop) {
        this.duongDanCuocHop = duongDanCuocHop;
    }

    public String getDiaDiem() {
        return diaDiem;
    }

    public void setDiaDiem(String diaDiem) {
        this.diaDiem = diaDiem;
    }

    public String getHuongDan() {
        return huongDan;
    }

    public void setHuongDan(String huongDan) {
        this.huongDan = huongDan;
    }

    public TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(TrangThai trangThai) {
        this.trangThai = trangThai;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }

    public LocalDateTime getNgayCapNhat() {
        return ngayCapNhat;
    }
}
