package com.example.recruitment.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lich_su_trang_thai")
public class LichSuTrangThai {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_lich_su_trang_thai")
    private Long idLichSuTrangThai;

    @Column(name = "id_ho_so_ung_tuyen", nullable = false)
    private Long idHoSoUngTuyen;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai_cu")
    private HoSoUngTuyen.TrangThai trangThaiCu;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai_moi", nullable = false)
    private HoSoUngTuyen.TrangThai trangThaiMoi;

    @Column(name = "id_nguoi_thay_doi", nullable = false)
    private Long idNguoiThayDoi;

    @Column(name = "ly_do", columnDefinition = "TEXT")
    private String lyDo;

    @Column(name = "ngay_tao", nullable = false, updatable = false)
    private LocalDateTime ngayTao;

    public LichSuTrangThai() {
    }

    @PrePersist
    protected void truocKhiThem() {
        if (ngayTao == null) {
            ngayTao = LocalDateTime.now();
        }
    }

    public Long getIdLichSuTrangThai() {
        return idLichSuTrangThai;
    }

    public Long getIdHoSoUngTuyen() {
        return idHoSoUngTuyen;
    }

    public void setIdHoSoUngTuyen(Long idHoSoUngTuyen) {
        this.idHoSoUngTuyen = idHoSoUngTuyen;
    }

    public HoSoUngTuyen.TrangThai getTrangThaiCu() {
        return trangThaiCu;
    }

    public void setTrangThaiCu(HoSoUngTuyen.TrangThai trangThaiCu) {
        this.trangThaiCu = trangThaiCu;
    }

    public HoSoUngTuyen.TrangThai getTrangThaiMoi() {
        return trangThaiMoi;
    }

    public void setTrangThaiMoi(HoSoUngTuyen.TrangThai trangThaiMoi) {
        this.trangThaiMoi = trangThaiMoi;
    }

    public Long getIdNguoiThayDoi() {
        return idNguoiThayDoi;
    }

    public void setIdNguoiThayDoi(Long idNguoiThayDoi) {
        this.idNguoiThayDoi = idNguoiThayDoi;
    }

    public String getLyDo() {
        return lyDo;
    }

    public void setLyDo(String lyDo) {
        this.lyDo = lyDo;
    }

    public LocalDateTime getNgayTao() {
        return ngayTao;
    }
}
