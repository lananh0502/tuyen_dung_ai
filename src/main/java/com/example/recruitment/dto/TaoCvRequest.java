package com.example.recruitment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TaoCvRequest {

    @NotBlank
    private String tenTepGoc;

    @NotBlank
    private String duongDanLuuTru;

    @NotBlank
    private String loaiTep;

    @NotNull
    private Long kichThuocByte;

    private String noiDungTrichXuat;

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
}
