package com.example.recruitment.repository;

import com.example.recruitment.model.NguoiDung;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NguoiDungRepository extends JpaRepository<NguoiDung, Long> {

    Optional<NguoiDung> findByThuDienTu(String thuDienTu);

    boolean existsByThuDienTu(String thuDienTu);

    java.util.List<NguoiDung> findByTrangThaiAndVaiTroMaVaiTroInOrderByHoTenAsc(
            NguoiDung.TrangThai trangThai, java.util.List<String> vaiTro);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select n from NguoiDung n where n.idNguoiDung = :id")
    java.util.Optional<NguoiDung> timDeCapNhat(@org.springframework.data.repository.query.Param("id") Long id);

}
