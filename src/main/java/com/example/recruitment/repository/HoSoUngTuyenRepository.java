package com.example.recruitment.repository;

import com.example.recruitment.model.HoSoUngTuyen;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HoSoUngTuyenRepository
                extends JpaRepository<HoSoUngTuyen, Long> {

        boolean existsByTinTuyenDungIdTinTuyenDungAndUngVienIdUngVien(
                        Long idTinTuyenDung,
                        Long idUngVien);

        boolean existsByTinTuyenDungIdTinTuyenDung(Long idTinTuyenDung);

        List<HoSoUngTuyen> findAllByOrderByNgayNopDesc();

        List<HoSoUngTuyen> findByUngVienIdUngVienOrderByNgayNopDesc(
                        Long idUngVien);

        List<HoSoUngTuyen> findByTinTuyenDungNhanVienTuyenDungIdNguoiDungOrderByNgayNopDesc(
                        Long idNguoiDung);
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select h from HoSoUngTuyen h where h.idHoSoUngTuyen = :id")
 java.util.Optional<HoSoUngTuyen> timDeCapNhat(@org.springframework.data.repository.query.Param("id") Long id);

}
