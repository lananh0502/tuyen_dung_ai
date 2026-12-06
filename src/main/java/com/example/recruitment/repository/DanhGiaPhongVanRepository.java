package com.example.recruitment.repository;

import com.example.recruitment.model.DanhGiaPhongVan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DanhGiaPhongVanRepository
                extends JpaRepository<DanhGiaPhongVan, Long> {
        List<DanhGiaPhongVan> findByLichPhongVanHoSoUngTuyenIdHoSoUngTuyenOrderByNgayTaoDesc(
                        Long idHoSo);

        List<DanhGiaPhongVan> findByLichPhongVanHoSoUngTuyenIdHoSoUngTuyenAndNguoiDanhGiaIdNguoiDungOrderByNgayTaoDesc(
                        Long idHoSo,
                        Long idNguoiDanhGia);

        boolean existsByLichPhongVanIdLichPhongVanAndNguoiDanhGiaIdNguoiDung(
                        Long idLichPhongVan,
                        Long idNguoiDanhGia);

        @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
        @org.springframework.data.jpa.repository.Query("select d from DanhGiaPhongVan d "
                        + "where d.idDanhGiaPhongVan = :id")
        java.util.Optional<com.example.recruitment.model.DanhGiaPhongVan> timDeCongBo(
                        @org.springframework.data.repository.query.Param("id") Long id);

        java.util.List<com.example.recruitment.model.DanhGiaPhongVan> findByLichPhongVanHoSoUngTuyenUngVienIdUngVienAndNgayCongBoIsNotNullOrderByNgayCongBoDesc(
                        Long idUngVien);
}
