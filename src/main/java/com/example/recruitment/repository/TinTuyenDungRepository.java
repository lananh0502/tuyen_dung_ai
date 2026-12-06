package com.example.recruitment.repository;

import com.example.recruitment.model.TinTuyenDung;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TinTuyenDungRepository
        extends JpaRepository<TinTuyenDung, Long>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<TinTuyenDung> {

    List<TinTuyenDung> findByTrangThaiOrderByNgayTaoDesc(
            TinTuyenDung.TrangThai trangThai
    );

    List<TinTuyenDung> findByPhongBanIdPhongBan(
            Long idPhongBan
    );
    List<TinTuyenDung> findByNhanVienTuyenDungIdNguoiDungOrderByNgayTaoDesc(Long id);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select t from TinTuyenDung t where t.idTinTuyenDung = :id")
    java.util.Optional<TinTuyenDung> timDeCapNhat(@org.springframework.data.repository.query.Param("id") Long id);

}
