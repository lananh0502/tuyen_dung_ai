package com.example.recruitment.thucnghiem;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import org.junit.jupiter.api.Test;

/** Doi chieu cac chi so voi gia tri tinh tay. */
class ThongKeTest {

    private static final List<Double> AI = List.of(80.0, 60.0, 90.0, 40.0);
    private static final List<Double> NGUOI = List.of(70.0, 65.0, 85.0, 50.0);

    @Test
    void maeVaRmse() {
        // Do lech: 10, 5, 5, 10
        assertThat(ThongKe.mae(AI, NGUOI)).isCloseTo(7.5, within(1e-9));
        assertThat(ThongKe.rmse(AI, NGUOI)).isCloseTo(Math.sqrt(62.5), within(1e-9));
    }

    @Test
    void tiLeTrongNguong() {
        assertThat(ThongKe.tiLeTrongNguong(AI, NGUOI, 5)).isEqualTo(0.5);
        assertThat(ThongKe.tiLeTrongNguong(AI, NGUOI, 10)).isEqualTo(1.0);
    }

    @Test
    void pearsonTinhTay() {
        // tbAI=67.5, tbNguoi=67.5
        // lech AI: 12.5, -7.5, 22.5, -27.5; lech nguoi: 2.5, -2.5, 17.5, -17.5
        // tu=925, mauAI=1475, mauNguoi=625
        assertThat(ThongKe.pearson(AI, NGUOI)).isCloseTo(925 / Math.sqrt(1475.0 * 625.0), within(1e-9));
    }

    @Test
    void pearsonBangMotKhiTuyenTinhDongBien() {
        assertThat(ThongKe.pearson(List.of(1.0, 2.0, 3.0), List.of(10.0, 20.0, 30.0))).isCloseTo(1.0, within(1e-9));
        assertThat(ThongKe.pearson(List.of(1.0, 2.0, 3.0), List.of(3.0, 2.0, 1.0))).isCloseTo(-1.0, within(1e-9));
    }

    @Test
    void pearsonKhongXacDinhKhiKhongBienThien() {
        assertThat(ThongKe.pearson(List.of(5.0, 5.0, 5.0), List.of(1.0, 2.0, 3.0))).isNaN();
    }

    @Test
    void spearmanChiPhuThuocThuTu() {
        // Cung thu tu nhung khong tuyen tinh -> Spearman = 1
        assertThat(ThongKe.spearman(List.of(1.0, 2.0, 3.0, 4.0), List.of(1.0, 4.0, 9.0, 100.0)))
                .isCloseTo(1.0, within(1e-9));
    }

    @Test
    void xepHangLayHangTrungBinhKhiBangDiem() {
        assertThat(ThongKe.xepHang(List.of(50.0, 70.0, 50.0, 90.0))).containsExactly(1.5, 3.0, 1.5, 4.0);
    }

    @Test
    void doLechChuanMau() {
        assertThat(ThongKe.doLechChuan(List.of(2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0)))
                .isCloseTo(Math.sqrt(32.0 / 7), within(1e-9));
        assertThat(ThongKe.doLechChuan(List.of(5.0))).isNaN();
    }

    @Test
    void baoLoiKhiKhacSoPhanTu() {
        assertThatThrownBy(() -> ThongKe.mae(List.of(1.0), List.of(1.0, 2.0)))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
