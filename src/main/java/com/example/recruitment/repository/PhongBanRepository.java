package com.example.recruitment.repository;

import com.example.recruitment.model.PhongBan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PhongBanRepository
        extends JpaRepository<PhongBan, Long> {
 java.util.List<PhongBan> findByTrangThaiOrderByTenPhongBanAsc(PhongBan.TrangThai trangThai);

}
