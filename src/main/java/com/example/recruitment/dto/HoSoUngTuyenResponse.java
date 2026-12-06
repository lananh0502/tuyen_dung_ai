package com.example.recruitment.dto;

import com.example.recruitment.model.HoSoUngTuyen;
import java.time.LocalDateTime;

public record HoSoUngTuyenResponse(
        Long idHoSoUngTuyen,
        Long idTinTuyenDung,
        Long idUngVien,
        Long idCv,
        String tieuDeTin,
        String thuGioiThieu,
        HoSoUngTuyen.TrangThai trangThai,
        LocalDateTime ngayNop,
        String hoTen,
        String thuDienTu,
        String soDienThoai,
        String diaChi
) {

    // Giu cac doan code dang tao response bang 8 tham so van chay.
    public HoSoUngTuyenResponse(
            Long idHoSoUngTuyen,
            Long idTinTuyenDung,
            Long idUngVien,
            Long idCv,
            String tieuDeTin,
            String thuGioiThieu,
            HoSoUngTuyen.TrangThai trangThai,
            LocalDateTime ngayNop) {

        this(
                idHoSoUngTuyen,
                idTinTuyenDung,
                idUngVien,
                idCv,
                tieuDeTin,
                thuGioiThieu,
                trangThai,
                ngayNop,
                null,
                null,
                null,
                null
        );
    }
}