package com.example.recruitment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TaoHoSoUngTuyenRequest {

    @NotNull
    private Long idTinTuyenDung;

    @NotNull
    private Long idCv;

    @Size(max = 5000)
    private String thuGioiThieu;

    public Long getIdTinTuyenDung() {
        return idTinTuyenDung;
    }

    public void setIdTinTuyenDung(Long idTinTuyenDung) {
        this.idTinTuyenDung = idTinTuyenDung;
    }

    public Long getIdCv() {
        return idCv;
    }

    public void setIdCv(Long idCv) {
        this.idCv = idCv;
    }

    public String getThuGioiThieu() {
        return thuGioiThieu;
    }

    public void setThuGioiThieu(String thuGioiThieu) {
        this.thuGioiThieu = thuGioiThieu;
    }
}
