package com.example.recruitment.service;

import com.example.recruitment.dto.ThongKeQuanTriResponse;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.LichPhongVan;
import com.example.recruitment.model.PhongBan;
import com.example.recruitment.model.TinTuyenDung;

import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class ThongKeQuanTriService {

    private final EntityManager entityManager;

    public ThongKeQuanTriService(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public ThongKeQuanTriResponse thongKe(
            String thang,
            Long idPhongBan) {

        YearMonth thangChon = docThang(thang);

        if (idPhongBan != null) {
            if (idPhongBan <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "ID phong ban phai lon hon 0"
                );
            }

            if (entityManager.find(PhongBan.class, idPhongBan) == null) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Khong tim thay phong ban"
                );
            }
        }

        LocalDateTime tuNgay = thangChon.atDay(1).atStartOfDay();
        LocalDateTime denNgay = thangChon.plusMonths(1)
                .atDay(1)
                .atStartOfDay();

        String dieuKienPhongBan = idPhongBan == null
                ? ""
                : " and t.phongBan.idPhongBan = :idPhongBan ";

        // Tin dang mo, duoc dang trong thang va chua het han.
        TypedQuery<Long> queryTin = entityManager.createQuery(
                """
                select count(t)
                from TinTuyenDung t
                where t.ngayDang >= :tuNgay
                  and t.ngayDang < :denNgay
                  and t.trangThai = :trangThai
                  and t.hanNopHoSo > :hienTai
                """ + dieuKienPhongBan,
                Long.class
        );

        ganBoLoc(queryTin, tuNgay, denNgay, idPhongBan);
        queryTin.setParameter(
                "trangThai",
                TinTuyenDung.TrangThai.DANG_MO
        );
        queryTin.setParameter("hienTai", LocalDateTime.now());

        long soTinDangMo = queryTin.getSingleResult();

        // Phan bo trang thai hien tai cua ho so nop trong thang.
        TypedQuery<Object[]> queryTrangThai = entityManager.createQuery(
                """
                select h.trangThai, count(h)
                from HoSoUngTuyen h
                join h.tinTuyenDung t
                where h.ngayNop >= :tuNgay
                  and h.ngayNop < :denNgay
                """ + dieuKienPhongBan + """
                group by h.trangThai
                """,
                Object[].class
        );

        ganBoLoc(queryTrangThai, tuNgay, denNgay, idPhongBan);

        Map<HoSoUngTuyen.TrangThai, Long> soLuongTheoTrangThai =
                new EnumMap<>(HoSoUngTuyen.TrangThai.class);

        for (Object[] dong : queryTrangThai.getResultList()) {
            soLuongTheoTrangThai.put(
                    (HoSoUngTuyen.TrangThai) dong[0],
                    ((Number) dong[1]).longValue()
            );
        }

        long soHoSo = soLuongTheoTrangThai.values()
                .stream()
                .mapToLong(Long::longValue)
                .sum();

        long soHoSoTrungTuyen = soLuongTheoTrangThai.getOrDefault(
                HoSoUngTuyen.TrangThai.TRUNG_TUYEN,
                0L
        );

        List<ThongKeQuanTriResponse.HoSoTheoTrangThai> theoTrangThai =
                new ArrayList<>();

        for (HoSoUngTuyen.TrangThai trangThai
                : HoSoUngTuyen.TrangThai.values()) {

            long soLuong = soLuongTheoTrangThai.getOrDefault(
                    trangThai,
                    0L
            );

            BigDecimal tyLe = soHoSo == 0
                    ? BigDecimal.ZERO.setScale(2)
                    : BigDecimal.valueOf(soLuong)
                            .multiply(BigDecimal.valueOf(100))
                            .divide(
                                    BigDecimal.valueOf(soHoSo),
                                    2,
                                    RoundingMode.HALF_UP
                            );

            theoTrangThai.add(
                    new ThongKeQuanTriResponse.HoSoTheoTrangThai(
                            trangThai,
                            soLuong,
                            tyLe
                    )
            );
        }

        // Nhom ho so nop trong thang theo phong ban.
        TypedQuery<Object[]> queryPhongBan = entityManager.createQuery(
                """
                select p.idPhongBan,
                       p.maPhongBan,
                       p.tenPhongBan,
                       count(h)
                from HoSoUngTuyen h
                join h.tinTuyenDung t
                join t.phongBan p
                where h.ngayNop >= :tuNgay
                  and h.ngayNop < :denNgay
                """ + dieuKienPhongBan + """
                group by p.idPhongBan, p.maPhongBan, p.tenPhongBan
                order by count(h) desc, p.tenPhongBan asc
                """,
                Object[].class
        );

        ganBoLoc(queryPhongBan, tuNgay, denNgay, idPhongBan);

        List<ThongKeQuanTriResponse.HoSoTheoPhongBan> theoPhongBan =
                queryPhongBan.getResultList()
                        .stream()
                        .map(dong ->
                                new ThongKeQuanTriResponse.HoSoTheoPhongBan(
                                        ((Number) dong[0]).longValue(),
                                        (String) dong[1],
                                        (String) dong[2],
                                        ((Number) dong[3]).longValue()
                                )
                        )
                        .toList();

        // Lich bat dau trong thang, khong tinh lich da huy.
        TypedQuery<Long> queryLich = entityManager.createQuery(
                """
                select count(l)
                from LichPhongVan l
                join l.hoSoUngTuyen h
                join h.tinTuyenDung t
                where l.thoiGianBatDau >= :tuNgay
                  and l.thoiGianBatDau < :denNgay
                  and l.trangThai <> :daHuy
                """ + dieuKienPhongBan,
                Long.class
        );

        ganBoLoc(queryLich, tuNgay, denNgay, idPhongBan);
        queryLich.setParameter(
                "daHuy",
                LichPhongVan.TrangThai.DA_HUY
        );

        long soLichPhongVan = queryLich.getSingleResult();

        return new ThongKeQuanTriResponse(
                thangChon.toString(),
                idPhongBan,
                soTinDangMo,
                soHoSo,
                soLichPhongVan,
                soHoSoTrungTuyen,
                theoPhongBan,
                theoTrangThai
        );
    }

    private YearMonth docThang(String thang) {
        if (thang == null) {
            return YearMonth.now();
        }

        if (!thang.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thang phai co dinh dang yyyy-MM, vi du 2026-10"
            );
        }

        try {
            YearMonth ketQua = YearMonth.parse(thang);

            if (ketQua.getYear() < 1000 || ketQua.getYear() > 9998) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Nam thong ke khong hop le"
                );
            }

            return ketQua;
        } catch (DateTimeParseException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thang thong ke khong hop le"
            );
        }
    }

    private <T> void ganBoLoc(
            TypedQuery<T> query,
            LocalDateTime tuNgay,
            LocalDateTime denNgay,
            Long idPhongBan) {

        query.setParameter("tuNgay", tuNgay);
        query.setParameter("denNgay", denNgay);

        if (idPhongBan != null) {
            query.setParameter("idPhongBan", idPhongBan);
        }
    }
}