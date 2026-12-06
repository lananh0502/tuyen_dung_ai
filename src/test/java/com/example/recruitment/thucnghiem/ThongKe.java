package com.example.recruitment.thucnghiem;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.IntStream;

/** Cac chi so dung de so sanh diem AI voi diem nguoi cham. */
final class ThongKe {

    private ThongKe() {
    }

    static double trungBinh(List<Double> x) {
        return x.stream().mapToDouble(Double::doubleValue).average().orElse(Double.NaN);
    }

    /** Do lech chuan mau (chia n-1); NaN neu it hon 2 gia tri. */
    static double doLechChuan(List<Double> x) {
        if (x.size() < 2) {
            return Double.NaN;
        }
        double tb = trungBinh(x);
        double tong = x.stream().mapToDouble(v -> (v - tb) * (v - tb)).sum();
        return Math.sqrt(tong / (x.size() - 1));
    }

    /** Sai so tuyet doi trung binh (MAE). */
    static double mae(List<Double> ai, List<Double> nguoi) {
        kiemTraCungDoDai(ai, nguoi);
        return IntStream.range(0, ai.size())
                .mapToDouble(i -> Math.abs(ai.get(i) - nguoi.get(i))).average().orElse(Double.NaN);
    }

    /** Can bac hai sai so binh phuong trung binh (RMSE). */
    static double rmse(List<Double> ai, List<Double> nguoi) {
        kiemTraCungDoDai(ai, nguoi);
        double tb = IntStream.range(0, ai.size())
                .mapToDouble(i -> Math.pow(ai.get(i) - nguoi.get(i), 2)).average().orElse(Double.NaN);
        return Math.sqrt(tb);
    }

    /** Ti le cap diem lech khong qua nguong. */
    static double tiLeTrongNguong(List<Double> ai, List<Double> nguoi, double nguong) {
        kiemTraCungDoDai(ai, nguoi);
        if (ai.isEmpty()) {
            return Double.NaN;
        }
        long dat = IntStream.range(0, ai.size())
                .filter(i -> Math.abs(ai.get(i) - nguoi.get(i)) <= nguong).count();
        return (double) dat / ai.size();
    }

    /** He so tuong quan Pearson; NaN neu mot ben khong bien thien. */
    static double pearson(List<Double> x, List<Double> y) {
        kiemTraCungDoDai(x, y);
        if (x.size() < 2) {
            return Double.NaN;
        }
        double tbX = trungBinh(x);
        double tbY = trungBinh(y);
        double tu = 0;
        double mauX = 0;
        double mauY = 0;
        for (int i = 0; i < x.size(); i++) {
            double dx = x.get(i) - tbX;
            double dy = y.get(i) - tbY;
            tu += dx * dy;
            mauX += dx * dx;
            mauY += dy * dy;
        }
        if (mauX == 0 || mauY == 0) {
            return Double.NaN;
        }
        return tu / Math.sqrt(mauX * mauY);
    }

    /** He so tuong quan hang Spearman (Pearson tren hang, diem bang nhau lay hang trung binh). */
    static double spearman(List<Double> x, List<Double> y) {
        kiemTraCungDoDai(x, y);
        return pearson(xepHang(x), xepHang(y));
    }

    static List<Double> xepHang(List<Double> x) {
        Integer[] chiSo = IntStream.range(0, x.size()).boxed().toArray(Integer[]::new);
        Arrays.sort(chiSo, Comparator.comparingDouble(x::get));
        Double[] hang = new Double[x.size()];
        int i = 0;
        while (i < chiSo.length) {
            int j = i;
            while (j + 1 < chiSo.length && x.get(chiSo[j + 1]).equals(x.get(chiSo[i]))) {
                j++;
            }
            double hangTb = (i + j) / 2.0 + 1;
            for (int k = i; k <= j; k++) {
                hang[chiSo[k]] = hangTb;
            }
            i = j + 1;
        }
        return Arrays.asList(hang);
    }

    private static void kiemTraCungDoDai(List<Double> a, List<Double> b) {
        if (a.size() != b.size()) {
            throw new IllegalArgumentException("Hai day diem phai cung so phan tu");
        }
    }
}
