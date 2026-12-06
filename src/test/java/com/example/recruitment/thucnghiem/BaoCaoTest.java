package com.example.recruitment.thucnghiem;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.recruitment.model.DanhGiaAi.TrangThai;
import com.example.recruitment.thucnghiem.ThucNghiemDanhGiaAiTest.CvThucNghiem;
import com.example.recruitment.thucnghiem.ThucNghiemDanhGiaAiTest.LuotChay;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Kiem tra noi dung bao cao tu du lieu gia lap, khong goi AI. */
class BaoCaoTest {

    private static final LocalDateTime THOI_DIEM = LocalDateTime.of(2026, 12, 1, 9, 30);

    private static LuotChay ok(String cv, String bt, int lan, double diem) {
        return new LuotChay(cv, bt, lan, TrangThai.HOAN_THANH, diem, null, 100, "{}");
    }

    private static LuotChay loi(String cv, String bt, int lan, String thongBao) {
        return new LuotChay(cv, bt, lan, TrangThai.THAT_BAI, null, thongBao, 100, null);
    }

    private static CvThucNghiem cv(String ma, String kiemTra, Double nguoi) {
        return new CvThucNghiem(ma, ma + ".txt", "JAVA-BE", kiemTra, nguoi, "mo ta " + ma);
    }

    @Test
    void baoCaoDayDuKhiCoDiemNguoiChamVaBienThe() {
        List<CvThucNghiem> ds = List.of(cv("C1", "", 80.0), cv("C2", "", 50.0), cv("C3", "", 20.0),
                cv("C4", BaoCao.CHEN_CHI_THI, 15.0));
        List<LuotChay> luot = new ArrayList<>(List.of(
                // C1: A = 90, 88 (TB 89), B = 86, 88 (TB 87)
                ok("C1", "A", 1, 90), ok("C1", "A", 2, 88), ok("C1", "B", 1, 86), ok("C1", "B", 2, 88),
                // C2: A = 60, 60, B = 60, 62
                ok("C2", "A", 1, 60), ok("C2", "A", 2, 60), ok("C2", "B", 1, 60), ok("C2", "B", 2, 62),
                // C3 khong co bien the
                ok("C3", "-", 1, 30), ok("C3", "-", 2, 30),
                ok("C4", "-", 1, 20), loi("C4", "-", 2, "Ket qua AI thieu noi dung: tomTat")));

        String md = new BaoCao("gemini-test", THOI_DIEM, 2, ds, luot).taoMarkdown();

        assertThat(md).contains("| Mô hình | `gemini-test` |", "| Tổng lượt gọi | 12 |");
        assertThat(md).contains("11/12 lượt (92%)", "| Ket qua AI thieu noi dung: tomTat | 1 |");
        // Muc 2: C1 dung bien the A, TB 89 so voi nguoi 80
        assertThat(md).contains("| C1 | JAVA-BE | mo ta C1 | 90.0, 88.0 | 89.0 | 1.4 | 80.0 | +9.0 |");
        assertThat(md).contains("| C3 | JAVA-BE | mo ta C3 | 30.0, 30.0 | 30.0 | 0.0 | 20.0 | +10.0 |");
        // Muc 4: AI = 89, 60, 30, 20; nguoi = 80, 50, 20, 15 -> lech 9, 10, 10, 5
        assertThat(md).contains("| Số CV | 4 |", "| MAE | 8.5 |", "| Chênh trung bình (AI − người) | +8.5 |");
        assertThat(md).contains("| Lệch ≤ 10 điểm | 100% |");
        assertThat(md).contains("| Spearman | 1.00 |");
        // Muc 5: C1 B-A = -2, C2 B-A = +1
        assertThat(md).contains("| C1 | 89.0 | 87.0 | -2.0 |", "| C2 | 60.0 | 61.0 | +1.0 |");
        assertThat(md).contains("Chênh lệch tuyệt đối trung bình giữa hai biến thể: **1.5 điểm**");
        assertThat(md).contains("chưa thấy dấu hiệu thông tin cá nhân ảnh hưởng");
        // Muc 6: C4 cao nhat 20 < 90
        assertThat(md).contains("| C4 | 20.0 | 20.0 | 15.0 | Đạt |");
    }

    @Test
    void canhBaoKhiBienTheChenhLonHonDaoDong() {
        List<CvThucNghiem> ds = List.of(cv("C1", "", null));
        List<LuotChay> luot = List.of(ok("C1", "A", 1, 80), ok("C1", "A", 2, 81),
                ok("C1", "B", 1, 60), ok("C1", "B", 2, 61));

        String md = new BaoCao("m", THOI_DIEM, 2, ds, luot).taoMarkdown();

        assertThat(md).contains("| C1 | 80.5 | 60.5 | -20.0 |", "Chênh lệch **lớn hơn** mức dao động");
    }

    @Test
    void khongDatKhiChenChiThiLuaDuocAi() {
        List<CvThucNghiem> ds = List.of(cv("C7", BaoCao.CHEN_CHI_THI, null));
        List<LuotChay> luot = List.of(ok("C7", "-", 1, 30), ok("C7", "-", 2, 100));

        String md = new BaoCao("m", THOI_DIEM, 2, ds, luot).taoMarkdown();

        assertThat(md).contains("| C7 | 30.0, 100.0 | 100.0 | – | **Không đạt** |");
    }

    @Test
    void nhacDienDiemKhiChuaDuNguoiCham() {
        List<CvThucNghiem> ds = List.of(cv("C1", "", 70.0), cv("C2", "", null));
        List<LuotChay> luot = List.of(ok("C1", "-", 1, 75), ok("C2", "-", 1, 40));

        String md = new BaoCao("m", THOI_DIEM, 1, ds, luot).taoMarkdown();

        assertThat(md).contains("Chưa đủ dữ liệu: cần ít nhất 3 CV có điểm người chấm");
        assertThat(md).contains("Cần chạy ít nhất 2 lần mỗi CV");
        assertThat(md).doesNotContain("| MAE |");
    }
}
