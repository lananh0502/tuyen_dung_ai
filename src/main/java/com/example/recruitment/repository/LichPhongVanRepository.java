package com.example.recruitment.repository;

import com.example.recruitment.model.LichPhongVan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LichPhongVanRepository
        extends JpaRepository<LichPhongVan, Long> {
    List<LichPhongVan> findByHoSoUngTuyenUngVienIdUngVienOrderByThoiGianBatDauAsc(
            Long idUngVien);

    List<LichPhongVan> findByNguoiTaoIdNguoiDungOrNguoiPhongVanIdNguoiDungOrderByThoiGianBatDauAsc(
            Long idNguoiTao,
            Long idNguoiPhongVan);

    List<LichPhongVan> findAllByOrderByThoiGianBatDauAsc();

    boolean existsByHoSoUngTuyenIdHoSoUngTuyenAndSoVong(
            Long idHoSoUngTuyen,
            Integer soVong);
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select l from LichPhongVan l where l.idLichPhongVan = :id")
 java.util.Optional<LichPhongVan> timDeCapNhat(@org.springframework.data.repository.query.Param("id") Long id);
 List<LichPhongVan> findByHoSoUngTuyenIdHoSoUngTuyenAndTrangThai(Long id, LichPhongVan.TrangThai trangThai);
 boolean existsByNguoiPhongVanIdNguoiDungAndTrangThaiAndThoiGianBatDauLessThanAndThoiGianKetThucGreaterThan(
  Long id, LichPhongVan.TrangThai trangThai, java.time.LocalDateTime ketThuc, java.time.LocalDateTime batDau);
 boolean existsByHoSoUngTuyenUngVienIdUngVienAndTrangThaiAndThoiGianBatDauLessThanAndThoiGianKetThucGreaterThan(
  Long id, LichPhongVan.TrangThai trangThai, java.time.LocalDateTime ketThuc, java.time.LocalDateTime batDau);

}
