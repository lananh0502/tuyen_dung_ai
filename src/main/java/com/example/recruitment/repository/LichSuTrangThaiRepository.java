package com.example.recruitment.repository;

import com.example.recruitment.model.LichSuTrangThai;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LichSuTrangThaiRepository
        extends JpaRepository<LichSuTrangThai, Long> {

    List<LichSuTrangThai>
    findByIdHoSoUngTuyenOrderByNgayTaoDescIdLichSuTrangThaiDesc(
            Long idHoSoUngTuyen);
}
