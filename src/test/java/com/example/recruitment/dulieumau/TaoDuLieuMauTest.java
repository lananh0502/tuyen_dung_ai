package com.example.recruitment.dulieumau;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.recruitment.dulieumau.DuLieuMau.Tin;
import com.example.recruitment.dulieumau.DuLieuMau.UngVien;
import com.example.recruitment.service.DocPdfService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;

/**
 * Sinh du lieu mau de trinh dien: file database/du-lieu-mau.sql va CV PDF trong uploads/cv/mau.
 *
 * <p>Chay: {@code mvn test -Dtest=TaoDuLieuMauTest -DtaoDuLieuMau=true}. Khong chay trong mvn test thuong.
 * Thoi gian trong SQL tinh tuong doi theo ngay nap du lieu (gio Viet Nam, luu dang UTC), nen thong ke theo thang va
 * lich phong van sap toi luon hop ly du nap vao luc nao.
 */
@EnabledIfSystemProperty(named = "taoDuLieuMau", matches = "true")
class TaoDuLieuMauTest {

    static final String MAT_KHAU = "Demo@123";
    /** Ly do HoSoUngTuyenService ghi khi ung vien rut ho so (ung vien khong nhap ly do). */
    private static final String LY_DO_RUT = "Ung vien chu dong rut ho so";
    private static final Path TEP_SQL = Path.of("database", "du-lieu-mau.sql");
    private static final Path THU_MUC_CV = Path.of("uploads", "cv", "mau");

    enum TrangThai { DA_NOP, SANG_LOC, PHONG_VAN, DE_NGHI_TUYEN, TRUNG_TUYEN, TU_CHOI, DA_RUT }

    /** Giong HoSoUngTuyenService: cac buoc chuyen trang thai hop le. */
    private static final Map<TrangThai, Set<TrangThai>> CHUYEN_HOP_LE = Map.of(
            TrangThai.DA_NOP, EnumSet.of(TrangThai.SANG_LOC, TrangThai.TU_CHOI, TrangThai.DA_RUT),
            TrangThai.SANG_LOC, EnumSet.of(TrangThai.PHONG_VAN, TrangThai.TU_CHOI, TrangThai.DA_RUT),
            TrangThai.PHONG_VAN, EnumSet.of(TrangThai.DE_NGHI_TUYEN, TrangThai.TU_CHOI, TrangThai.DA_RUT),
            TrangThai.DE_NGHI_TUYEN, EnumSet.of(TrangThai.TRUNG_TUYEN, TrangThai.TU_CHOI, TrangThai.DA_RUT),
            TrangThai.TRUNG_TUYEN, EnumSet.noneOf(TrangThai.class),
            TrangThai.TU_CHOI, EnumSet.noneOf(TrangThai.class),
            TrangThai.DA_RUT, EnumSet.noneOf(TrangThai.class));

    /** Khoang so ngay truoc hom nay cho ngay nop, theo kich ban. */
    private static final Map<String, int[]> KHOANG_NGAY_NOP = Map.ofEntries(
            Map.entry("NOP", new int[] {1, 6}), Map.entry("SL", new int[] {3, 12}),
            Map.entry("PVC", new int[] {4, 14}), Map.entry("PV2", new int[] {7, 20}),
            Map.entry("PVX", new int[] {8, 20}), Map.entry("DN", new int[] {12, 30}),
            Map.entry("TT", new int[] {15, 200}), Map.entry("TC_NOP", new int[] {4, 200}),
            Map.entry("TC_SL", new int[] {5, 200}), Map.entry("TC_PV", new int[] {9, 200}),
            Map.entry("TC_PV2", new int[] {12, 200}), Map.entry("RUT_NOP", new int[] {2, 200}),
            Map.entry("RUT_SL", new int[] {4, 200}), Map.entry("RUT_PV", new int[] {5, 200}));

    /** Moc thoi gian: ngay = so ngay truoc hom nay (am la tuong lai), phut = phut trong ngay. */
    record Moc(int ngay, int phut) {
        long giaTri() {
            return -ngay * 1440L + phut;
        }

        boolean daQua() {
            return ngay >= 1;
        }

        Moc cong(int soPhut) {
            return new Moc(ngay, phut + soPhut);
        }

        String sql() {
            return String.format("(TIMESTAMP(@hom_nay - INTERVAL %d DAY, '%02d:%02d:00') - INTERVAL 7 HOUR)",
                    ngay, phut / 60, phut % 60);
        }
    }

    record Chuyen(long id, long idHoSo, TrangThai cu, TrangThai moi, long nguoi, String lyDo, Moc luc) {
    }

    record DanhGia(String ketLuan, double chuyenMon, double giaoTiep, double thaiDo, String nhanXet,
            Moc congBo, String loiNhan) {
    }

    static final class Lich {
        long id;
        long idHoSo;
        int vong;
        Moc batDau;
        Moc taoLuc;
        Moc capNhat;
        String trangThai;
        long nguoi;
        DanhGia danhGia;
    }

    record HoSo(long id, Tin tin, UngVien uv, long idCv, Moc nop, TrangThai trangThai, Moc capNhat,
            String thuGioiThieu) {
    }

    private final Map<String, Tin> tinTheoMa = DuLieuMau.TIN.stream()
            .collect(Collectors.toMap(Tin::ma, Function.identity()));
    private final List<HoSo> hoSo = new ArrayList<>();
    private final List<Chuyen> chuyen = new ArrayList<>();
    private final List<Lich> lich = new ArrayList<>();
    private final ObjectMapper json = new ObjectMapper();
    private long idChuyen = 7001;
    private long idLich = 5001;
    private int slotTuongLai = 0;

    @Test
    void taoDuLieuMau() throws Exception {
        String bam = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8().encode(MAT_KHAU);
        Files.createDirectories(THU_MUC_CV);
        DocPdfService docPdf = new DocPdfService();

        // Ngay tao tai khoan ung vien: truoc lan nop dau tien
        long idHoSo = 4001;
        for (UngVien uv : DuLieuMau.UNG_VIEN) {
            for (String dong : uv.ungTuyen()) {
                String[] phan = dong.split(":");
                taoHoSo(idHoSo++, uv, tinTheoMa.get(phan[0]), phan[1]);
            }
        }

        StringBuilder sql = new StringBuilder();
        sql.append("""
                -- DU LIEU MAU TRINH DIEN. Sinh tu dong boi TaoDuLieuMauTest, khong sua tay.
                -- Toan bo nguoi, email, so dien thoai la hu cau. Mat khau moi tai khoan mau: %s
                -- Chay lai nhieu lan duoc: phan dau xoa du lieu mau cu (theo khoang id rieng).
                -- Thoi gian tinh tuong doi theo ngay nap, viet theo gio Viet Nam roi doi sang UTC
                -- (ung dung luu gio UTC: hibernate.jdbc.time_zone = UTC).
                SET NAMES utf8mb4;
                SET @hom_nay = DATE(UTC_TIMESTAMP() + INTERVAL 7 HOUR);
                START TRANSACTION;

                """.formatted(MAT_KHAU));
        sql.append(XOA_DU_LIEU_CU);

        // Phong ban
        sql.append("\nINSERT INTO phong_ban (id_phong_ban, ma_phong_ban, ten_phong_ban, mo_ta, trang_thai, "
                + "ngay_tao, ngay_cap_nhat) VALUES\n");
        sql.append(DuLieuMau.PHONG_BAN.stream().map(pb -> bo(pb.id(), q(pb.ma()), q(pb.ten()), q(pb.moTa()),
                q(pb.hoatDong() ? "HOAT_DONG" : "NGUNG_HOAT_DONG"), new Moc(500, 540).sql(),
                new Moc(pb.hoatDong() ? 500 : 75, 540).sql())).collect(Collectors.joining(",\n"))).append(";\n");

        // Nhan vien tuyen dung
        sql.append(chenNguoiDung());
        sql.append(DuLieuMau.NHAN_VIEN.stream().map(nv -> bo(nv.id(), vaiTro("NHAN_VIEN_TUYEN_DUNG"),
                q(nv.hoTen()), q(nv.email()), q(bam), q(soDienThoai(nv.id())), q(trangThaiTk(nv.hoatDong())),
                new Moc(400, 540).sql(), new Moc(nv.hoatDong() ? 400 : 60, 540).sql(), nv.hoatDong() ? 0 : 1))
                .collect(Collectors.joining(",\n"))).append(";\n");
        // Quan tri vien mau (database cu co the chua co tai khoan quan tri biet mat khau)
        sql.append(chenNguoiDung()).append(bo(999, vaiTro("QUAN_TRI"), q("Quản trị viên (mẫu)"),
                q("quantri@demo.local"), q(bam), q(soDienThoai(999)), q("HOAT_DONG"), new Moc(500, 540).sql(),
                new Moc(500, 540).sql(), 0)).append(";\n");

        // Ung vien, ho so ca nhan, CV
        List<String> dongNguoi = new ArrayList<>();
        List<String> dongHoSoCaNhan = new ArrayList<>();
        List<String> dongCv = new ArrayList<>();
        for (UngVien uv : DuLieuMau.UNG_VIEN) {
            int ngayTaoTk = hoSo.stream().filter(h -> h.uv() == uv).mapToInt(h -> h.nop().ngay()).max()
                    .orElse(30) + 5 + (int) (uv.id() % 37);
            Moc taoTk = new Moc(ngayTaoTk, 600 + (int) (uv.id() % 7) * 45);
            dongNguoi.add(bo(uv.id(), vaiTro("UNG_VIEN"), q(uv.hoTen()), q(uv.email()), q(bam),
                    q(soDienThoai(uv.id())), q(trangThaiTk(uv.hoatDong())), taoTk.sql(),
                    (uv.hoatDong() ? taoTk : new Moc(3, 600)).sql(), uv.hoatDong() ? 0 : 1));
            Moc capNhatHs = new Moc(ngayTaoTk - 1, 900);
            dongHoSoCaNhan.add(bo(uv.id(), q(uv.tieuDe()), q(uv.diaChi()), q(uv.gioiThieu()), q(uv.hocVan()),
                    q(String.join("\n", uv.kinhNghiem())), q(uv.kyNang()),
                    q(String.format("%d-%02d-%02d", uv.namSinh(), 1 + uv.id() % 12, 1 + uv.id() % 28)),
                    taoTk.sql(), capNhatHs.sql()));

            Path tep = THU_MUC_CV.resolve("uv-" + uv.id() + ".pdf");
            taoPdf(uv, uv.tieuDe(), uv.kinhNghiem(), tep);
            dongCv.add(dongCv(idCv(uv), uv, tep, docPdf, null, new Moc(ngayTaoTk - 1, 930)));
            if (uv.id() == 1003) {
                // CV cu da an: minh hoa chuc nang an CV, ho so ung tuyen dung CV moi
                Path tepCu = THU_MUC_CV.resolve("uv-1003-cu.pdf");
                taoPdf(uv, "Thực tập sinh Java", List.of("2021 - 2022: Thực tập sinh Java, Công ty Giải pháp "
                        + "Phần mềm Trường Sơn."), tepCu);
                dongCv.add(dongCv(3101, uv, tepCu, docPdf, new Moc(ngayTaoTk - 2, 1000), new Moc(ngayTaoTk, 700)));
            }
        }
        sql.append(chenNguoiDung()).append(String.join(",\n", dongNguoi)).append(";\n");
        sql.append("\nINSERT INTO ho_so_ung_vien (id_ung_vien, tieu_de_ho_so, dia_chi, gioi_thieu, hoc_van, "
                + "kinh_nghiem, ky_nang, ngay_sinh, ngay_tao, ngay_cap_nhat) VALUES\n")
                .append(String.join(",\n", dongHoSoCaNhan)).append(";\n");
        sql.append("\nINSERT INTO cv (id_cv, id_ung_vien, ten_tep_goc, duong_dan_luu_tru, loai_tep, "
                + "kich_thuoc_byte, noi_dung_trich_xuat, ngay_an, ngay_tao) VALUES\n")
                .append(String.join(",\n", dongCv)).append(";\n");

        // Tin tuyen dung
        sql.append("\nINSERT INTO tin_tuyen_dung (id_tin_tuyen_dung, id_phong_ban, id_nhan_vien_tuyen_dung, "
                + "tieu_de, mo_ta, yeu_cau, quyen_loi, dia_diem, hinh_thuc_lam_viec, luong_toi_thieu, "
                + "luong_toi_da, so_luong_tuyen, han_nop_ho_so, trang_thai, ngay_dang, ngay_tao, "
                + "ngay_cap_nhat) VALUES\n");
        sql.append(DuLieuMau.TIN.stream().map(this::dongTin).collect(Collectors.joining(",\n"))).append(";\n");

        // Ho so ung tuyen
        sql.append("\nINSERT INTO ho_so_ung_tuyen (id_ho_so_ung_tuyen, id_tin_tuyen_dung, id_ung_vien, id_cv, "
                + "thu_gioi_thieu, ban_chup_tin_tuyen_dung, trang_thai, ngay_nop, ngay_cap_nhat) VALUES\n");
        sql.append(hoSo.stream().map(h -> bo(h.id(), h.tin().id(), h.uv().id(), h.idCv(), q(h.thuGioiThieu()),
                q(banChup(h.tin())), q(h.trangThai().name()), h.nop().sql(), h.capNhat().sql()))
                .collect(Collectors.joining(",\n"))).append(";\n");

        // Lich su trang thai
        sql.append("\nINSERT INTO lich_su_trang_thai (id_lich_su_trang_thai, id_ho_so_ung_tuyen, trang_thai_cu, "
                + "trang_thai_moi, id_nguoi_thay_doi, ly_do, ngay_tao) VALUES\n");
        sql.append(chuyen.stream().map(c -> bo(c.id(), c.idHoSo(), q(c.cu().name()), q(c.moi().name()),
                c.nguoi(), q(c.lyDo()), c.luc().sql())).collect(Collectors.joining(",\n"))).append(";\n");

        // Lich phong van va danh gia
        sql.append("\nINSERT INTO lich_phong_van (id_lich_phong_van, id_ho_so_ung_tuyen, id_nguoi_phong_van, "
                + "id_nguoi_tao, so_vong, thoi_gian_bat_dau, thoi_gian_ket_thuc, hinh_thuc, duong_dan_cuoc_hop, "
                + "dia_diem, huong_dan, trang_thai, ngay_tao, ngay_cap_nhat) VALUES\n");
        sql.append(lich.stream().map(this::dongLich).collect(Collectors.joining(",\n"))).append(";\n");

        List<String> dongDanhGia = new ArrayList<>();
        long idDanhGia = 6001;
        for (Lich l : lich) {
            if (l.danhGia == null) {
                continue;
            }
            DanhGia d = l.danhGia;
            Moc tao = l.batDau.cong(90);
            dongDanhGia.add(bo(idDanhGia++, l.id, l.nguoi, so(d.chuyenMon()), so(d.giaoTiep()), so(d.thaiDo()),
                    q(d.nhanXet()), q(d.ketLuan()), tao.sql(), (d.congBo() == null ? tao : d.congBo()).sql(),
                    q(d.loiNhan()), d.congBo() == null ? "NULL" : d.congBo().sql()));
        }
        sql.append("\nINSERT INTO danh_gia_phong_van (id_danh_gia_phong_van, id_lich_phong_van, "
                + "id_nguoi_danh_gia, diem_chuyen_mon, diem_giao_tiep, diem_thai_do, nhan_xet, ket_luan, "
                + "ngay_tao, ngay_cap_nhat, loi_nhan_ung_vien, ngay_cong_bo) VALUES\n")
                .append(String.join(",\n", dongDanhGia)).append(";\n");

        sql.append("\nCOMMIT;\n\n-- Id tao moi sau nay nam ngoai khoang du lieu mau, de lan nap lai khong xoa nham.\n");
        for (String[] bang : new String[][] {{"phong_ban", "200"}, {"nguoi_dung", "1100"},
                {"tin_tuyen_dung", "2100"}, {"cv", "3200"}, {"ho_so_ung_tuyen", "4100"},
                {"lich_phong_van", "5200"}, {"danh_gia_phong_van", "6200"}, {"lich_su_trang_thai", "7400"}}) {
            sql.append("ALTER TABLE ").append(bang[0]).append(" AUTO_INCREMENT = ").append(bang[1]).append(";\n");
        }

        kiemTraTongThe();
        Files.writeString(TEP_SQL, sql.toString(), StandardCharsets.UTF_8);
        System.out.printf("Da tao %s: %d ung vien, %d tin, %d ho so, %d lich, %d danh gia, %d buoc chuyen%n",
                TEP_SQL, DuLieuMau.UNG_VIEN.size(), DuLieuMau.TIN.size(), hoSo.size(), lich.size(),
                dongDanhGia.size(), chuyen.size());
    }

    // ----------------------------------------------------------------- ho so

    private void taoHoSo(long id, UngVien uv, Tin tin, String kichBan) {
        assertThat(tin).as("ma tin cua %s", uv.hoTen()).isNotNull();
        assertThat(tin.trangThai()).as("tin %s phai da dang", tin.ma()).isNotEqualTo("BAN_NHAP");
        assertThat(uv.hoatDong()).isTrue();
        int[] khoang = KHOANG_NGAY_NOP.get(kichBan);
        assertThat(khoang).as("kich ban %s", kichBan).isNotNull();

        Random r = new Random(id);
        int thap = Math.max(khoang[0], tin.hanNop() < 0 ? -tin.hanNop() + 1 : 1);
        int cao = Math.min(khoang[1], tin.dangCachNgay() - 1);
        assertThat(thap).as("Khong xep duoc ngay nop cho %s vao %s (%s)", uv.hoTen(), tin.ma(), kichBan)
                .isLessThanOrEqualTo(cao);
        int d = thap + r.nextInt(cao - thap + 1);
        Moc nop = new Moc(d, 8 * 60 + r.nextInt(13 * 60));
        long hr = tin.idNhanVien();
        long uvId = uv.id();

        List<Chuyen> buoc = new ArrayList<>();
        List<Lich> lichHs = new ArrayList<>();
        // Cac buoc dung chung
        Runnable sangLoc = () -> buoc.add(buoc(id, TrangThai.SANG_LOC, hr,
                "Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.", new Moc(d - 2, 555)));
        Runnable moiPhongVan = () -> buoc.add(buoc(id, TrangThai.PHONG_VAN, hr,
                "Đạt vòng sàng lọc, mời phỏng vấn.", new Moc(d - 3, 600)));

        switch (kichBan) {
            case "NOP" -> { }
            case "SL" -> sangLoc.run();
            case "PVC" -> {
                sangLoc.run();
                moiPhongVan.run();
                lichHs.add(lich(id, 1, tuongLai(), new Moc(d - 3, 615), "DA_LEN_LICH", hr, null));
            }
            case "PV2", "PVX", "DN", "TT", "TC_PV", "TC_PV2" -> {
                sangLoc.run();
                moiPhongVan.run();
                String ketLuan1 = switch (kichBan) {
                    case "PVX", "TC_PV2" -> "CAN_CAN_NHAC";
                    case "TC_PV" -> "KHONG_DAT";
                    default -> "DAT";
                };
                Lich v1 = lich(id, 1, new Moc(d - 6, gioQuaKhu(id)), new Moc(d - 3, 615), "HOAN_THANH", hr,
                        danhGia(r, ketLuan1, tin, 1));
                lichHs.add(v1);
                switch (kichBan) {
                    case "PV2" -> lichHs.add(lich(id, 2, tuongLai(), new Moc(d - 6, 1020), "DA_LEN_LICH", hr,
                            null));
                    case "DN", "TT" -> {
                        Lich v2 = lich(id, 2, new Moc(d - 9, gioQuaKhu(id + 3)), new Moc(d - 6, 1020),
                                "HOAN_THANH", hr, danhGia(r, "DAT", tin, 2));
                        lichHs.add(v2);
                        buoc.add(buoc(id, TrangThai.DE_NGHI_TUYEN, hr,
                                "Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.", new Moc(d - 11, 960)));
                        if (kichBan.equals("TT")) {
                            Moc congBo = new Moc(d - 11, 975);
                            v1.danhGia = congBo(v1.danhGia, congBo, "Chúc mừng bạn đã vượt qua vòng phỏng vấn "
                                    + "chuyên môn vị trí " + tin.tieuDe() + ".");
                            v2.danhGia = congBo(v2.danhGia, congBo, "Chúc mừng bạn đã được đề nghị tuyển dụng vị "
                                    + "trí " + tin.tieuDe() + ". Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.");
                            buoc.add(buoc(id, TrangThai.TRUNG_TUYEN, hr,
                                    "Ứng viên đã nhận thư mời và xác nhận ngày đi làm.", new Moc(d - 14, 630)));
                        }
                    }
                    case "TC_PV" -> {
                        Moc tuChoi = new Moc(d - 8, 540);
                        v1.danhGia = congBo(v1.danhGia, tuChoi, "Cảm ơn bạn đã tham gia phỏng vấn vị trí "
                                + tin.tieuDe() + ". Rất tiếc lần này bạn chưa phù hợp với yêu cầu; chúng tôi sẽ "
                                + "lưu hồ sơ cho các cơ hội sau.");
                        buoc.add(buoc(id, TrangThai.TU_CHOI, hr, "Kết quả phỏng vấn chưa đạt yêu cầu chuyên môn.",
                                tuChoi.cong(10)));
                    }
                    case "TC_PV2" -> {
                        // Da hen vong 2 thi quyet dinh tu choi: lich vong 2 bi huy (giong huyLichConLai)
                        Moc tuChoi = new Moc(d - 8, 600);
                        Lich v2 = lich(id, 2, new Moc(d - 10, 600), new Moc(d - 6, 1020), "DA_HUY", hr, null);
                        v2.capNhat = tuChoi;
                        lichHs.add(v2);
                        buoc.add(buoc(id, TrangThai.TU_CHOI, hr,
                                "Đã có ứng viên phù hợp hơn sau vòng 1, dừng quy trình.", tuChoi));
                    }
                    default -> { }
                }
            }
            case "TC_NOP" -> buoc.add(buoc(id, TrangThai.TU_CHOI, hr,
                    "CV chưa đáp ứng yêu cầu bắt buộc của vị trí.", new Moc(d - 3, 840)));
            case "TC_SL" -> {
                sangLoc.run();
                buoc.add(buoc(id, TrangThai.TU_CHOI, hr, "Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.",
                        new Moc(d - 4, 870)));
            }
            case "RUT_NOP" -> buoc.add(buoc(id, TrangThai.DA_RUT, uvId, LY_DO_RUT,
                    new Moc(d - 1, 1230)));
            case "RUT_SL" -> {
                sangLoc.run();
                buoc.add(buoc(id, TrangThai.DA_RUT, uvId, LY_DO_RUT,
                        new Moc(d - 3, 1260)));
            }
            case "RUT_PV" -> {
                sangLoc.run();
                moiPhongVan.run();
                Moc rut = new Moc(d - 4, 1200);
                Lich v1 = lich(id, 1, new Moc(d - 6, 600), new Moc(d - 3, 615), "DA_HUY", hr, null);
                v1.capNhat = rut;
                lichHs.add(v1);
                buoc.add(buoc(id, TrangThai.DA_RUT, uvId, LY_DO_RUT, rut));
            }
            default -> throw new IllegalArgumentException("Kich ban la: " + kichBan);
        }

        // Kiem tra: chuoi trang thai hop le, thoi gian tang dan, buoc da xay ra nam trong qua khu
        TrangThai hienTai = TrangThai.DA_NOP;
        Moc truoc = nop;
        List<Chuyen> daDanhSo = new ArrayList<>();
        for (Chuyen c : buoc) {
            assertThat(CHUYEN_HOP_LE.get(hienTai)).as("%d: %s -> %s", id, hienTai, c.moi()).contains(c.moi());
            assertThat(c.luc().giaTri()).as("%d: thu tu thoi gian", id).isGreaterThan(truoc.giaTri());
            assertThat(c.luc().daQua()).as("%d: buoc %s phai o qua khu", id, c.moi()).isTrue();
            if (c.moi() == TrangThai.DE_NGHI_TUYEN) {
                assertThat(lichHs).as("%d: con lich cho khi de nghi tuyen", id)
                        .noneMatch(l -> l.trangThai.equals("DA_LEN_LICH"));
            }
            daDanhSo.add(new Chuyen(idChuyen++, id, hienTai, c.moi(), c.nguoi(), c.lyDo(), c.luc()));
            hienTai = c.moi();
            truoc = c.luc();
        }
        for (Lich l : lichHs) {
            assertThat(l.taoLuc.giaTri()).isGreaterThan(nop.giaTri());
            switch (l.trangThai) {
                case "HOAN_THANH" -> assertThat(l.batDau.cong(60).daQua()).isTrue();
                case "DA_LEN_LICH" -> {
                    assertThat(l.batDau.daQua()).isFalse();
                    assertThat(hienTai).isEqualTo(TrangThai.PHONG_VAN);
                }
                default -> { }
            }
        }
        chuyen.addAll(daDanhSo);
        lich.addAll(lichHs);
        Moc capNhat = daDanhSo.isEmpty() ? nop : daDanhSo.get(daDanhSo.size() - 1).luc();
        String thu = id % 4 == 0 ? null : "Kính gửi Phòng Nhân sự, tôi là " + uv.hoTen() + ", " + uv.tieuDe()
                + ". Tôi rất quan tâm đến vị trí " + tin.tieuDe() + " và tin rằng kinh nghiệm của mình phù hợp "
                + "với yêu cầu. Mong có cơ hội được trao đổi thêm.";
        hoSo.add(new HoSo(id, tin, uv, idCv(uv), nop, hienTai, capNhat, thu));
    }

    private static Chuyen buoc(long idHoSo, TrangThai moi, long nguoi, String lyDo, Moc luc) {
        return new Chuyen(0, idHoSo, null, moi, nguoi, lyDo, luc);
    }

    private Lich lich(long idHoSo, int vong, Moc batDau, Moc taoLuc, String trangThai, long nguoi, DanhGia dg) {
        Lich l = new Lich();
        l.id = idLich++;
        l.idHoSo = idHoSo;
        l.vong = vong;
        l.batDau = batDau;
        l.taoLuc = taoLuc;
        l.trangThai = trangThai;
        l.nguoi = nguoi;
        l.danhGia = dg;
        l.capNhat = trangThai.equals("HOAN_THANH") ? batDau.cong(75) : taoLuc;
        return l;
    }

    /** Lich sap toi: moi khung gio chi dung mot lan nen khong ai bi trung lich. */
    private Moc tuongLai() {
        int[] gio = {9 * 60, 10 * 60 + 30, 14 * 60, 15 * 60 + 30};
        // Trai deu tu 2 ngay toi, moi ngay mot lich: van con "sap toi" vai ngay sau khi nap
        Moc m = new Moc(-(2 + slotTuongLai), gio[slotTuongLai % gio.length]);
        slotTuongLai++;
        return m;
    }

    private static int gioQuaKhu(long id) {
        int[] gio = {8 * 60 + 30, 9 * 60 + 30, 10 * 60 + 30, 13 * 60 + 30, 14 * 60 + 30, 15 * 60 + 30};
        return gio[(int) (id % gio.length)];
    }

    private static DanhGia danhGia(Random r, String ketLuan, Tin tin, int vong) {
        double[] co = switch (ketLuan) {
            case "DAT" -> new double[] {7.5, 7.0, 8.0};
            case "CAN_CAN_NHAC" -> new double[] {6.0, 6.0, 7.0};
            default -> new double[] {3.5, 4.5, 6.0};
        };
        String nhanXet = switch (ketLuan) {
            case "DAT" -> vong == 1
                    ? "Nắm vững kiến thức chuyên môn cho vị trí " + tin.tieuDe() + "; trả lời mạch lạc, có ví dụ "
                            + "thực tế từ công việc đã làm."
                    : "Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng "
                            + "lương nằm trong ngân sách.";
            case "CAN_CAN_NHAC" -> "Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu "
                    + "chính; cần so sánh thêm với các ứng viên khác.";
            default -> "Chưa đáp ứng yêu cầu chuyên môn cốt lõi; nhiều câu hỏi tình huống chưa trả lời được.";
        };
        return new DanhGia(ketLuan, co[0] + 0.5 * r.nextInt(4), co[1] + 0.5 * r.nextInt(4),
                co[2] + 0.5 * r.nextInt(4), nhanXet, null, null);
    }

    private static DanhGia congBo(DanhGia d, Moc luc, String loiNhan) {
        return new DanhGia(d.ketLuan(), d.chuyenMon(), d.giaoTiep(), d.thaiDo(), d.nhanXet(), luc, loiNhan);
    }

    private void kiemTraTongThe() {
        // Moi ung vien nop moi tin toi da mot lan; khong ai trung lich sap toi
        assertThat(hoSo.stream().map(h -> h.tin().id() + "-" + h.uv().id()).distinct().count())
                .isEqualTo(hoSo.size());
        assertThat(lich.stream().filter(l -> l.trangThai.equals("DA_LEN_LICH")).map(l -> l.batDau)
                .distinct().count())
                .isEqualTo(lich.stream().filter(l -> l.trangThai.equals("DA_LEN_LICH")).count());
        assertThat(idChuyen).isLessThan(7400);
        assertThat(idLich).isLessThan(5200);
        assertThat(hoSo.size()).isLessThan(99);
        for (TrangThai t : TrangThai.values()) {
            assertThat(hoSo).as("co it nhat mot ho so %s", t).anyMatch(h -> h.trangThai() == t);
        }
    }

    // ----------------------------------------------------------------- dong SQL

    private String dongTin(Tin t) {
        boolean daDang = !t.trangThai().equals("BAN_NHAP");
        Moc dang = new Moc(t.dangCachNgay(), 510);
        Moc tao = daDang ? new Moc(t.dangCachNgay() + 1, 900) : new Moc(3, 900);
        Moc han = new Moc(-t.hanNop(), 23 * 60 + 59);
        Moc capNhat = t.trangThai().equals("DA_DONG") ? new Moc(t.hanNop() < 0 ? -t.hanNop() : 1, 1080)
                : daDang ? dang : tao;
        return bo(t.id(), t.idPhongBan(), t.idNhanVien(), q(t.tieuDe()), q(t.moTa()), q(t.yeuCau()),
                q(t.quyenLoi()), q(t.diaDiem()), q(t.hinhThuc()), t.luongMin(), t.luongMax(), t.soLuong(),
                han.sql(), q(t.trangThai()), daDang ? dang.sql() : "NULL", tao.sql(), capNhat.sql());
    }

    private String dongLich(Lich l) {
        boolean trucTuyen = l.id % 2 == 0;
        Tin tin = hoSo.stream().filter(h -> h.id() == l.idHoSo).findFirst().orElseThrow().tin();
        String diaDiem = tin.diaDiem().equals("Làm việc từ xa") ? "Hà Nội" : tin.diaDiem();
        return bo(l.id, l.idHoSo, l.nguoi, l.nguoi, l.vong, l.batDau.sql(), l.batDau.cong(60).sql(),
                q(trucTuyen ? "TRUC_TUYEN" : "TRUC_TIEP"),
                trucTuyen ? q("https://meet.demo.local/phong-van-" + l.id) : "NULL",
                trucTuyen ? "NULL" : q("Phòng họp tầng 5, trụ sở công ty tại " + diaDiem),
                q(trucTuyen ? "Vào phòng họp trước 5 phút, kiểm tra micro và camera."
                        : "Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến."),
                q(l.trangThai), l.taoLuc.sql(), l.capNhat.sql());
    }

    private String dongCv(long id, UngVien uv, Path tep, DocPdfService docPdf, Moc an, Moc tao)
            throws IOException {
        String noiDung = docPdf.docVanBan(tep).replace("\r\n", "\n");
        assertThat(noiDung).contains(uv.email(), uv.kyNang().split(",")[0]);
        String tenGoc = "CV_" + uv.email().substring(0, uv.email().indexOf('@')).replace('.', '_')
                + (an == null ? "" : "_cu") + ".pdf";
        return bo(id, uv.id(), q(tenGoc), q(tep.toString().replace('\\', '/')), q("application/pdf"),
                Files.size(tep), q(noiDung), an == null ? "NULL" : an.sql(), tao.sql());
    }

    private String banChup(Tin t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("tieuDe", t.tieuDe());
        m.put("moTa", t.moTa());
        m.put("yeuCau", t.yeuCau());
        m.put("quyenLoi", t.quyenLoi());
        m.put("diaDiem", t.diaDiem());
        m.put("soLuongTuyen", t.soLuong());
        try {
            return json.writeValueAsString(m);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    private static long idCv(UngVien uv) {
        return 3000 + (uv.id() - 1000);
    }

    private static String chenNguoiDung() {
        return "\nINSERT INTO nguoi_dung (id_nguoi_dung, id_vai_tro, ho_ten, thu_dien_tu, mat_khau_bam, "
                + "so_dien_thoai, trang_thai, ngay_tao, ngay_cap_nhat, phien_ban_token) VALUES\n";
    }

    private static String vaiTro(String ma) {
        return "(SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = '" + ma + "')";
    }

    private static String trangThaiTk(boolean hoatDong) {
        return hoatDong ? "HOAT_DONG" : "BI_KHOA";
    }

    private static String soDienThoai(long id) {
        return String.format("090000%04d", id);
    }

    private static String so(double x) {
        return String.format(java.util.Locale.ROOT, "%.2f", x);
    }

    private static String bo(Object... giaTri) {
        return "  (" + java.util.Arrays.stream(giaTri).map(v -> v == null ? "NULL" : v.toString())
                .collect(Collectors.joining(", ")) + ")";
    }

    static String q(String s) {
        if (s == null) {
            return "NULL";
        }
        return "'" + s.replace("\\", "\\\\").replace("'", "''") + "'";
    }

    private static final String XOA_DU_LIEU_CU = """
            -- Xoa du lieu mau cu va moi du lieu gan voi no (ke ca du lieu tao them khi dung thu).
            -- Khoang id du lieu mau: phong_ban 101-199, nhan vien 901-999, ung vien 1001-1099,
            -- tin 2001-2099, cv 3001-3199, ho so 4001-4099, lich 5001-5199,
            -- danh gia phong van 6001-6199, lich su 7001-7399.
            CREATE TEMPORARY TABLE tmp_mau_tin AS
              SELECT id_tin_tuyen_dung AS id FROM tin_tuyen_dung
              WHERE id_tin_tuyen_dung BETWEEN 2001 AND 2099 OR id_nhan_vien_tuyen_dung BETWEEN 901 AND 999
                 OR id_phong_ban BETWEEN 101 AND 199;
            CREATE TEMPORARY TABLE tmp_mau_hs AS
              SELECT id_ho_so_ung_tuyen AS id FROM ho_so_ung_tuyen
              WHERE id_ung_vien BETWEEN 901 AND 999 OR id_ung_vien BETWEEN 1001 AND 1099
                 OR id_tin_tuyen_dung IN (SELECT id FROM tmp_mau_tin);
            CREATE TEMPORARY TABLE tmp_mau_lich AS
              SELECT id_lich_phong_van AS id FROM lich_phong_van
              WHERE id_ho_so_ung_tuyen IN (SELECT id FROM tmp_mau_hs)
                 OR id_nguoi_phong_van BETWEEN 901 AND 999 OR id_nguoi_tao BETWEEN 901 AND 999;
            DELETE FROM danh_gia_phong_van
              WHERE id_lich_phong_van IN (SELECT id FROM tmp_mau_lich) OR id_nguoi_danh_gia BETWEEN 901 AND 999;
            DELETE FROM ket_qua_phong_van
              WHERE id_lich_phong_van IN (SELECT id FROM tmp_mau_lich) OR id_nguoi_ghi_nhan BETWEEN 901 AND 999;
            DELETE FROM lich_phong_van WHERE id_lich_phong_van IN (SELECT id FROM tmp_mau_lich);
            DELETE FROM danh_gia_ai
              WHERE id_ho_so_ung_tuyen IN (SELECT id FROM tmp_mau_hs) OR id_nguoi_yeu_cau BETWEEN 901 AND 999;
            DELETE FROM lich_su_trang_thai
              WHERE id_ho_so_ung_tuyen IN (SELECT id FROM tmp_mau_hs)
                 OR id_nguoi_thay_doi BETWEEN 901 AND 999 OR id_nguoi_thay_doi BETWEEN 1001 AND 1099;
            DELETE FROM ho_so_ung_tuyen WHERE id_ho_so_ung_tuyen IN (SELECT id FROM tmp_mau_hs);
            DELETE FROM cv WHERE id_ung_vien BETWEEN 901 AND 999 OR id_ung_vien BETWEEN 1001 AND 1099;
            DELETE FROM tin_tuyen_dung WHERE id_tin_tuyen_dung IN (SELECT id FROM tmp_mau_tin);
            DELETE FROM ho_so_ung_vien WHERE id_ung_vien BETWEEN 901 AND 999 OR id_ung_vien BETWEEN 1001 AND 1099;
            DELETE FROM nguoi_dung WHERE id_nguoi_dung BETWEEN 901 AND 999 OR id_nguoi_dung BETWEEN 1001 AND 1099;
            DELETE FROM phong_ban WHERE id_phong_ban BETWEEN 101 AND 199;
            DROP TEMPORARY TABLE tmp_mau_lich, tmp_mau_hs, tmp_mau_tin;
            """;

    // ----------------------------------------------------------------- PDF

    private static void taoPdf(UngVien uv, String tieuDe, List<String> kinhNghiem, Path tep) throws IOException {
        String thuMucFont = System.getProperty("thuMucFont", "C:/Windows/Fonts");
        try (PDDocument doc = new PDDocument()) {
            PDFont thuong = PDType0Font.load(doc, new File(thuMucFont, "arial.ttf"));
            PDFont dam = PDType0Font.load(doc, new File(thuMucFont, "arialbd.ttf"));
            VietPdf v = new VietPdf(doc, thuong, dam);
            v.dong(uv.hoTen().toUpperCase(java.util.Locale.ROOT), dam, 18, 0);
            v.dong(tieuDe, thuong, 12, 0);
            v.dong("Email: " + uv.email() + "   |   Điện thoại: " + soDienThoai(uv.id()), thuong, 10, 0);
            v.dong("Địa chỉ: " + uv.diaChi() + "   |   Năm sinh: " + uv.namSinh(), thuong, 10, 0);
            v.muc("MỤC TIÊU NGHỀ NGHIỆP");
            v.dong(uv.gioiThieu(), thuong, 10.5f, 0);
            v.muc("HỌC VẤN");
            v.dong(uv.hocVan(), thuong, 10.5f, 0);
            v.muc("KINH NGHIỆM LÀM VIỆC");
            for (String k : kinhNghiem) {
                v.dong("• " + k, thuong, 10.5f, 8);
            }
            v.muc("KỸ NĂNG");
            v.dong(uv.kyNang(), thuong, 10.5f, 0);
            if (!uv.duAn().isEmpty()) {
                v.muc("DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH");
                for (String k : uv.duAn()) {
                    v.dong("• " + k, thuong, 10.5f, 8);
                }
            }
            v.y -= 14;
            v.dong("CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.", thuong, 8, 0);
            v.dong.close();
            Files.deleteIfExists(tep);
            doc.save(tep.toFile());
        }
    }

    /** Ghi van ban tieng Viet len A4, tu xuong dong theo do rong. */
    private static final class VietPdf {
        private static final float LE = 56;
        private final PDDocument doc;
        private final PDFont dam;
        private PDPageContentStream dong;
        private float y;

        VietPdf(PDDocument doc, PDFont thuong, PDFont dam) throws IOException {
            this.doc = doc;
            this.dam = dam;
            trangMoi();
        }

        private void trangMoi() throws IOException {
            if (dong != null) {
                dong.close();
            }
            PDPage trang = new PDPage(PDRectangle.A4);
            doc.addPage(trang);
            dong = new PDPageContentStream(doc, trang);
            y = PDRectangle.A4.getHeight() - LE;
        }

        void muc(String tieuDe) throws IOException {
            y -= 8;
            dong(tieuDe, dam, 11.5f, 0);
            dong.moveTo(LE, y + 9);
            dong.lineTo(PDRectangle.A4.getWidth() - LE, y + 9);
            dong.stroke();
            y -= 3;
        }

        void dong(String vanBan, PDFont font, float co, float lui) throws IOException {
            float rong = PDRectangle.A4.getWidth() - 2 * LE - lui;
            StringBuilder hang = new StringBuilder();
            List<String> hangs = new ArrayList<>();
            for (String tu : vanBan.split(" ")) {
                String thu = hang.isEmpty() ? tu : hang + " " + tu;
                if (font.getStringWidth(thu) / 1000 * co > rong && !hang.isEmpty()) {
                    hangs.add(hang.toString());
                    hang = new StringBuilder(tu);
                } else {
                    hang = new StringBuilder(thu);
                }
            }
            hangs.add(hang.toString());
            for (int i = 0; i < hangs.size(); i++) {
                if (y < LE + co) {
                    trangMoi();
                }
                y -= co * 1.4f;
                dong.beginText();
                dong.setFont(font, co);
                dong.newLineAtOffset(LE + (i == 0 ? 0 : lui + (lui > 0 ? 8 : 0)), y);
                dong.showText(hangs.get(i));
                dong.endText();
            }
        }
    }
}
