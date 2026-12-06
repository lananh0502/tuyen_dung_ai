package com.example.recruitment.repository;

import com.example.recruitment.model.Cv;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CvRepository extends JpaRepository<Cv, Long> {

    List<Cv> findByHoSoUngVienIdUngVien(Long idUngVien);

    List<Cv> findByHoSoUngVienIdUngVienOrderByNgayTaoDesc(
            Long idUngVien);
}
