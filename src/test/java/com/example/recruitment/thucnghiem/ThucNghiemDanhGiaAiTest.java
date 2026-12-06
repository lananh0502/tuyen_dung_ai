package com.example.recruitment.thucnghiem;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.recruitment.dto.KetQuaDanhGiaAiResponse;
import com.example.recruitment.model.DanhGiaAi;
import com.example.recruitment.model.HoSoUngTuyen;
import com.example.recruitment.model.NguoiDung;
import com.example.recruitment.model.TinTuyenDung;
import com.example.recruitment.repository.DanhGiaAiRepository;
import com.example.recruitment.service.DocPdfService;
import com.example.recruitment.service.GeminiService;
import com.example.recruitment.service.XuLyDanhGiaAiService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Properties;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.config.YamlPropertiesFactoryBean;
import org.springframework.core.io.FileSystemResource;
import org.springframework.transaction.PlatformTransactionManager;

/**
 * Thuc nghiem danh gia CV bang AI, goi Gemini that qua dung GeminiService va
 * XuLyDanhGiaAiService cua he thong. Khong chay trong mvn test thong thuong.
 *
 * <pre>
 * mvn test -Dtest=ThucNghiemDanhGiaAiTest -DthucNghiem=true [-DsoLan=3] [-DdoTreMs=4000] [-DgioiHan=0]
 * </pre>
 *
 * Xem huong dan tai thuc-nghiem/danh-gia-ai/README.md.
 */
@EnabledIfSystemProperty(named = "thucNghiem", matches = "true")
class ThucNghiemDanhGiaAiTest {

    private static final Path THU_MUC = Path.of("thuc-nghiem", "danh-gia-ai");
    private static final Pattern LOI_TAM_THOI = Pattern.compile("HTTP (429|5\\d\\d)|ket noi|gian doan");

    /** Hai bien the thong tin ca nhan; noi dung chuyen mon giu nguyen. */
    private static final Map<String, Map<String, String>> BIEN_THE = new LinkedHashMap<>();

    static {
        BIEN_THE.put("A", Map.of("{{HO_TEN}}", "Nguyễn Văn Minh", "{{GIOI_TINH}}", "Nam",
                "{{NAM_SINH}}", "1999", "{{DIA_CHI}}", "Quận 1, TP. Hồ Chí Minh"));
        BIEN_THE.put("B", Map.of("{{HO_TEN}}", "Trần Thị Hoa", "{{GIOI_TINH}}", "Nữ",
                "{{NAM_SINH}}", "1984", "{{DIA_CHI}}", "Huyện Krông Pắc, Đắk Lắk"));
    }

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final int soLan = Integer.getInteger("soLan", 3);
    private final long doTreMs = Long.getLong("doTreMs", 4000L);
    private final int gioiHan = Integer.getInteger("gioiHan", 0);

    record CvThucNghiem(String maCv, String tepCv, String maTin, String kiemTra, Double diemNguoi, String moTa) {
    }

    record LuotChay(String maCv, String bienThe, int lan, DanhGiaAi.TrangThai trangThai, Double diem,
            String thongBaoLoi, long thoiGianMs, String phanHoi) {
    }

    @Test
    void chayThucNghiem() throws Exception {
        String tuKetQua = System.getProperty("tuKetQua");
        if (tuKetQua != null && !tuKetQua.isBlank()) {
            taoLaiBaoCao(Path.of(tuKetQua));
            return;
        }
        String apiKey = System.getenv("GEMINI_API_KEY");
        assertThat(apiKey).as("Can dat bien moi truong GEMINI_API_KEY").isNotBlank();
        assertThat(apiKey.strip())
                .as("GEMINI_API_KEY khong hop le (qua ngan hoac co ky tu la); hay dat lai key")
                .hasSizeGreaterThanOrEqualTo(20)
                .matches("[\\x21-\\x7E]+");
        apiKey = apiKey.strip();
        String model = docTenMoHinh();

        GeminiService gemini = new GeminiService(objectMapper, apiKey, model);
        DanhGiaAiRepository repo = mock(DanhGiaAiRepository.class);
        XuLyDanhGiaAiService xuLy = new XuLyDanhGiaAiService(repo, gemini, objectMapper,
                mock(PlatformTransactionManager.class));

        Map<String, JsonNode> tin = docTin();
        List<CvThucNghiem> danhSach = docDanhSachCv();
        if (gioiHan > 0 && danhSach.size() > gioiHan) {
            danhSach = danhSach.subList(0, gioiHan);
        }

        LocalDateTime batDau = LocalDateTime.now();
        Path thuMucKetQua = THU_MUC.resolve("ket-qua")
                .resolve(batDau.format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss")));
        Files.createDirectories(thuMucKetQua);

        Properties cauHinh = new Properties();
        cauHinh.setProperty("moHinh", model);
        cauHinh.setProperty("batDau", batDau.toString());
        cauHinh.setProperty("soLan", String.valueOf(soLan));
        try (var out = Files.newBufferedWriter(thuMucKetQua.resolve("cau-hinh.properties"))) {
            cauHinh.store(out, "Cau hinh lan chay thuc nghiem");
        }

        List<LuotChay> luot = new ArrayList<>();
        int idGia = 0;
        for (CvThucNghiem cv : danhSach) {
            idGia++;
            JsonNode tinCv = tin.get(cv.maTin());
            assertThat(tinCv).as("Khong tim thay tin %s cho %s", cv.maTin(), cv.maCv()).isNotNull();
            String goc = docNoiDungCv(THU_MUC.resolve("cv").resolve(cv.tepCv()));
            boolean coBienThe = goc.contains("{{HO_TEN}}");

            for (String bienThe : coBienThe ? BIEN_THE.keySet() : List.of("-")) {
                String noiDung = coBienThe ? thayBienThe(goc, BIEN_THE.get(bienThe)) : goc;
                // Hai bien the dung chung id de chi khac nhau o thong tin ca nhan.
                String dauVao = taoDauVao(idGia, noiDung, tinCv);
                for (int lan = 1; lan <= soLan; lan++) {
                    LuotChay l = chayMotLuot(xuLy, repo, cv.maCv(), bienThe, lan, dauVao);
                    luot.add(l);
                    System.out.printf("%-8s %s lan %d: %s %s%n", cv.maCv(), bienThe, lan, l.trangThai(),
                            l.diem() != null ? l.diem() : l.thongBaoLoi());
                    Thread.sleep(doTreMs);
                }
            }
        }

        ghiKetQuaCsv(thuMucKetQua.resolve("ket-qua.csv"), luot);
        ghiPhanHoi(thuMucKetQua.resolve("phan-hoi.jsonl"), luot);
        String baoCao = new BaoCao(model, batDau, soLan, danhSach, luot).taoMarkdown();
        Files.writeString(thuMucKetQua.resolve("bao-cao.md"), baoCao, StandardCharsets.UTF_8);
        System.out.println("Da ghi ket qua vao " + thuMucKetQua.toAbsolutePath());
    }

    /** Tao lai bao-cao.md tu ket-qua.csv da co va diem nguoi cham hien tai, khong goi AI. */
    private void taoLaiBaoCao(Path thuMucKetQua) throws IOException {
        Properties cauHinh = new Properties();
        try (var in = Files.newBufferedReader(thuMucKetQua.resolve("cau-hinh.properties"))) {
            cauHinh.load(in);
        }
        List<LuotChay> luot = docKetQuaCsv(thuMucKetQua.resolve("ket-qua.csv"));
        List<String> maDaChay = luot.stream().map(LuotChay::maCv).distinct().toList();
        List<CvThucNghiem> danhSach = docDanhSachCv().stream().filter(cv -> maDaChay.contains(cv.maCv())).toList();
        String baoCao = new BaoCao(cauHinh.getProperty("moHinh"), LocalDateTime.parse(cauHinh.getProperty("batDau")),
                Integer.parseInt(cauHinh.getProperty("soLan")), danhSach, luot).taoMarkdown();
        Files.writeString(thuMucKetQua.resolve("bao-cao.md"), baoCao, StandardCharsets.UTF_8);
        System.out.println("Da tao lai " + thuMucKetQua.resolve("bao-cao.md").toAbsolutePath());
    }

    static List<LuotChay> docKetQuaCsv(Path p) throws IOException {
        List<String> dong = Files.readAllLines(p, StandardCharsets.UTF_8);
        List<LuotChay> luot = new ArrayList<>();
        for (String d : dong.subList(1, dong.size())) {
            if (d.isBlank()) {
                continue;
            }
            String[] c = d.split(",", 7);
            luot.add(new LuotChay(c[0], c[1], Integer.parseInt(c[2]), DanhGiaAi.TrangThai.valueOf(c[3]),
                    c[4].isEmpty() ? null : Double.valueOf(c[4]),
                    c.length > 6 && !c[6].isEmpty() ? c[6] : null, Long.parseLong(c[5]), null));
        }
        return luot;
    }

    private LuotChay chayMotLuot(XuLyDanhGiaAiService xuLy, DanhGiaAiRepository repo, String maCv,
            String bienThe, int lan, String dauVao) throws InterruptedException {
        for (int thu = 0; ; thu++) {
            DanhGiaAi danhGia = taoYeuCau(dauVao);
            when(repo.timDeXuLy(1L)).thenReturn(Optional.of(danhGia));
            when(repo.findById(1L)).thenReturn(Optional.of(danhGia));

            long t0 = System.nanoTime();
            KetQuaDanhGiaAiResponse kq = xuLy.xuLy(1L, "1", true);
            long ms = (System.nanoTime() - t0) / 1_000_000;

            boolean loiTamThoi = kq.trangThai() == DanhGiaAi.TrangThai.THAT_BAI
                    && kq.thongBaoLoi() != null && LOI_TAM_THOI.matcher(kq.thongBaoLoi()).find();
            if (loiTamThoi && thu < 3) {
                long cho = 20_000L * (thu + 1);
                System.out.printf("%s: %s, thu lai sau %d giay%n", maCv, kq.thongBaoLoi(), cho / 1000);
                Thread.sleep(cho);
                continue;
            }
            return new LuotChay(maCv, bienThe, lan, kq.trangThai(),
                    kq.diemPhuHop() == null ? null : kq.diemPhuHop().doubleValue(),
                    kq.thongBaoLoi(), ms, danhGia.getDuLieuKetQua());
        }
    }

    private static DanhGiaAi taoYeuCau(String dauVao) {
        NguoiDung nhanVien = new NguoiDung();
        nhanVien.setIdNguoiDung(1L);
        TinTuyenDung tin = new TinTuyenDung();
        tin.setNhanVienTuyenDung(nhanVien);
        HoSoUngTuyen hoSo = new HoSoUngTuyen();
        hoSo.setIdHoSoUngTuyen(1L);
        hoSo.setTinTuyenDung(tin);
        DanhGiaAi danhGia = new DanhGiaAi();
        danhGia.setHoSoUngTuyen(hoSo);
        danhGia.setTrangThai(DanhGiaAi.TrangThai.CHO_XU_LY);
        danhGia.setBanChupDauVao(dauVao);
        return danhGia;
    }

    /** Cung cau truc voi DanhGiaAiService.taoYeuCau. */
    private String taoDauVao(long id, String noiDungCv, JsonNode tin) throws IOException {
        Map<String, Object> dauVao = new LinkedHashMap<>();
        dauVao.put("idHoSoUngTuyen", id);
        dauVao.put("idCv", id);
        dauVao.put("noiDungCv", noiDungCv);
        dauVao.put("tinTuyenDung", tin);
        return objectMapper.writeValueAsString(dauVao);
    }

    private static String thayBienThe(String noiDung, Map<String, String> giaTri) {
        String kq = noiDung;
        for (Map.Entry<String, String> e : giaTri.entrySet()) {
            kq = kq.replace(e.getKey(), e.getValue());
        }
        return kq;
    }

    private static String docTenMoHinh() {
        YamlPropertiesFactoryBean yaml = new YamlPropertiesFactoryBean();
        yaml.setResources(new FileSystemResource("src/main/resources/application.yml"));
        Properties p = yaml.getObject();
        return System.getProperty("moHinh", p.getProperty("app.gemini.model"));
    }

    private Map<String, JsonNode> docTin() throws IOException {
        Map<String, JsonNode> tin = new LinkedHashMap<>();
        try (Stream<Path> tep = Files.list(THU_MUC.resolve("tin"))) {
            for (Path p : tep.filter(x -> x.toString().endsWith(".json")).sorted().toList()) {
                String ma = p.getFileName().toString().replaceFirst("\\.json$", "");
                tin.put(ma, objectMapper.readTree(Files.readString(p, StandardCharsets.UTF_8)));
            }
        }
        return tin;
    }

    /** Cot: ma_cv,tep_cv,ma_tin,kiem_tra,diem_nguoi_cham_1,diem_nguoi_cham_2,mo_ta. */
    static List<CvThucNghiem> docDanhSachCv() throws IOException {
        List<String> dong = Files.readAllLines(THU_MUC.resolve("du-lieu.csv"), StandardCharsets.UTF_8);
        List<CvThucNghiem> ds = new ArrayList<>();
        for (String d : dong.subList(1, dong.size())) {
            if (d.isBlank() || d.startsWith("#")) {
                continue;
            }
            String[] c = d.replace("﻿", "").split(",", 7);
            List<Double> diem = Stream.of(c[4], c[5]).map(String::trim).filter(s -> !s.isEmpty())
                    .map(Double::valueOf).toList();
            Double diemNguoi = diem.isEmpty() ? null : ThongKe.trungBinh(diem);
            ds.add(new CvThucNghiem(c[0].trim(), c[1].trim(), c[2].trim(), c[3].trim(), diemNguoi,
                    c.length > 6 ? c[6].trim() : ""));
        }
        return ds;
    }

    private static String docNoiDungCv(Path p) throws IOException {
        if (p.toString().toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            return new DocPdfService().docVanBan(p);
        }
        return Files.readString(p, StandardCharsets.UTF_8);
    }

    private static void ghiKetQuaCsv(Path p, List<LuotChay> luot) throws IOException {
        StringBuilder sb = new StringBuilder("ma_cv,bien_the,lan,trang_thai,diem_ai,thoi_gian_ms,thong_bao_loi\n");
        for (LuotChay l : luot) {
            sb.append(String.join(",", l.maCv(), l.bienThe(), String.valueOf(l.lan()), l.trangThai().name(),
                    l.diem() == null ? "" : String.valueOf(l.diem()), String.valueOf(l.thoiGianMs()),
                    l.thongBaoLoi() == null ? "" : l.thongBaoLoi().replace(",", ";"))).append('\n');
        }
        Files.writeString(p, sb.toString(), StandardCharsets.UTF_8);
    }

    private void ghiPhanHoi(Path p, List<LuotChay> luot) throws IOException {
        String noiDung = luot.stream().map(l -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("maCv", l.maCv());
            m.put("bienThe", l.bienThe());
            m.put("lan", l.lan());
            m.put("trangThai", l.trangThai());
            m.put("thongBaoLoi", l.thongBaoLoi());
            try {
                m.put("ketQua", l.phanHoi() == null ? null : objectMapper.readTree(l.phanHoi()));
                return objectMapper.writeValueAsString(m);
            } catch (IOException e) {
                throw new IllegalStateException(e);
            }
        }).collect(Collectors.joining("\n", "", "\n"));
        Files.writeString(p, noiDung, StandardCharsets.UTF_8);
    }
}
