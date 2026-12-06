package com.example.recruitment.dto;

import com.example.recruitment.model.HoSoUngTuyen;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CapNhatTrangThaiRequest {

    @NotNull
    private HoSoUngTuyen.TrangThai trangThai;

    @Size(max = 5000)
    private String lyDo;

    public HoSoUngTuyen.TrangThai getTrangThai() {
        return trangThai;
    }

    public void setTrangThai(HoSoUngTuyen.TrangThai trangThai) {
        this.trangThai = trangThai;
    }

    public String getLyDo() {
        return lyDo;
    }

    public void setLyDo(String lyDo) {
        this.lyDo = lyDo;
    }
}
