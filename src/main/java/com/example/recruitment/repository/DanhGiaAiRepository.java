package com.example.recruitment.repository;

import com.example.recruitment.model.DanhGiaAi;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;

public interface DanhGiaAiRepository
        extends JpaRepository<DanhGiaAi, Long> {

    List<DanhGiaAi> findByHoSoUngTuyenIdHoSoUngTuyenOrderByNgayTaoDesc(
            Long idHoSoUngTuyen);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from DanhGiaAi d where d.idDanhGiaAi = :id")
    Optional<DanhGiaAi> timDeXuLy(@Param("id") Long id);
}
