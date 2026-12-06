-- DU LIEU MAU TRINH DIEN. Sinh tu dong boi TaoDuLieuMauTest, khong sua tay.
-- Toan bo nguoi, email, so dien thoai la hu cau. Mat khau moi tai khoan mau: Demo@123
-- Chay lai nhieu lan duoc: phan dau xoa du lieu mau cu (theo khoang id rieng).
-- Thoi gian tinh tuong doi theo ngay nap, viet theo gio Viet Nam roi doi sang UTC
-- (ung dung luu gio UTC: hibernate.jdbc.time_zone = UTC).
SET NAMES utf8mb4;
SET @hom_nay = DATE(UTC_TIMESTAMP() + INTERVAL 7 HOUR);
START TRANSACTION;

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

INSERT INTO phong_ban (id_phong_ban, ma_phong_ban, ten_phong_ban, mo_ta, trang_thai, ngay_tao, ngay_cap_nhat) VALUES
  (101, 'PTPM', 'Phòng Phát triển phần mềm', 'Xây dựng và vận hành các sản phẩm phần mềm của công ty.', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (102, 'DLAI', 'Phòng Dữ liệu và Trí tuệ nhân tạo', 'Phân tích dữ liệu, xây dựng mô hình học máy phục vụ sản phẩm.', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (103, 'KDDN', 'Phòng Kinh doanh doanh nghiệp', 'Bán giải pháp phần mềm cho khách hàng doanh nghiệp (B2B).', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (104, 'MKT', 'Phòng Marketing', 'Truyền thông thương hiệu, nội dung và quảng cáo số.', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (105, 'NS', 'Phòng Nhân sự', 'Tuyển dụng, đào tạo và chính sách nhân sự.', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (106, 'KTTC', 'Phòng Kế toán - Tài chính', 'Kế toán, thuế, ngân sách và kiểm soát nội bộ.', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (107, 'CSKH', 'Phòng Chăm sóc khách hàng', 'Đã sáp nhập vào Phòng Kinh doanh doanh nghiệp từ quý trước.', 'NGUNG_HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 75 DAY, '09:00:00') - INTERVAL 7 HOUR));

INSERT INTO nguoi_dung (id_nguoi_dung, id_vai_tro, ho_ten, thu_dien_tu, mat_khau_bam, so_dien_thoai, trang_thai, ngay_tao, ngay_cap_nhat, phien_ban_token) VALUES
  (901, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'NHAN_VIEN_TUYEN_DUNG'), 'Phạm Thu Hà', 'ha.pham@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000901', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), 0),
  (902, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'NHAN_VIEN_TUYEN_DUNG'), 'Lê Quang Huy', 'huy.le@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000902', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), 0),
  (903, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'NHAN_VIEN_TUYEN_DUNG'), 'Vũ Ngọc Lan', 'lan.vu@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000903', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), 0),
  (904, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'NHAN_VIEN_TUYEN_DUNG'), 'Trần Đức Mạnh', 'manh.tran@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000904', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), 0),
  (905, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'NHAN_VIEN_TUYEN_DUNG'), 'Hoàng Mai Anh', 'anh.hoang@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000905', 'BI_KHOA', (TIMESTAMP(@hom_nay - INTERVAL 400 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 60 DAY, '09:00:00') - INTERVAL 7 HOUR), 1);

INSERT INTO nguoi_dung (id_nguoi_dung, id_vai_tro, ho_ten, thu_dien_tu, mat_khau_bam, so_dien_thoai, trang_thai, ngay_tao, ngay_cap_nhat, phien_ban_token) VALUES
  (999, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'QUAN_TRI'), 'Quản trị viên (mẫu)', 'quantri@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900000999', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 500 DAY, '09:00:00') - INTERVAL 7 HOUR), 0);

INSERT INTO nguoi_dung (id_nguoi_dung, id_vai_tro, ho_ten, thu_dien_tu, mat_khau_bam, so_dien_thoai, trang_thai, ngay_tao, ngay_cap_nhat, phien_ban_token) VALUES
  (1001, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Nguyễn Hoàng Nam', 'nam.nguyen@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001001', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '10:00:00') - INTERVAL 7 HOUR), 0),
  (1002, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Trần Minh Khoa', 'khoa.tran@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001002', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 83 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 83 DAY, '10:45:00') - INTERVAL 7 HOUR), 0),
  (1003, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Lê Thị Thu Trang', 'trang.le@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001003', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '11:30:00') - INTERVAL 7 HOUR), 0),
  (1004, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Phạm Đức Anh', 'ducanh.pham@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001004', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '12:15:00') - INTERVAL 7 HOUR), 0),
  (1005, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Đỗ Ngọc Hân', 'han.do@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001005', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 41 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 41 DAY, '13:00:00') - INTERVAL 7 HOUR), 0),
  (1006, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Bùi Quang Vinh', 'vinh.bui@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001006', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '13:45:00') - INTERVAL 7 HOUR), 0),
  (1007, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Vũ Thị Hồng Nhung', 'nhung.vu@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001007', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '14:30:00') - INTERVAL 7 HOUR), 0),
  (1008, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Ngô Gia Bảo', 'bao.ngo@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001008', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:00:00') - INTERVAL 7 HOUR), 0),
  (1009, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Đặng Thảo Vy', 'vy.dang@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001009', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '10:45:00') - INTERVAL 7 HOUR), 0),
  (1010, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Hoàng Văn Long', 'long.hoang@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001010', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '11:30:00') - INTERVAL 7 HOUR), 0),
  (1011, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Phan Thị Mai', 'mai.phan@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001011', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '12:15:00') - INTERVAL 7 HOUR), 0),
  (1012, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Trịnh Văn Tùng', 'tung.trinh@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001012', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '13:00:00') - INTERVAL 7 HOUR), 0),
  (1013, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Lý Minh Tuấn', 'tuan.ly@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001013', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '13:45:00') - INTERVAL 7 HOUR), 0),
  (1014, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Mai Anh Dũng', 'dung.mai@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001014', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '14:30:00') - INTERVAL 7 HOUR), 0),
  (1015, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Cao Thị Yến', 'yen.cao@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001015', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 50 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 50 DAY, '10:00:00') - INTERVAL 7 HOUR), 0),
  (1016, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Đinh Quốc Việt', 'viet.dinh@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001016', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '10:45:00') - INTERVAL 7 HOUR), 0),
  (1017, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Nguyễn Thị Lan Phương', 'phuong.nguyen@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001017', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 122 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 122 DAY, '11:30:00') - INTERVAL 7 HOUR), 0),
  (1018, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Trương Hải Đăng', 'dang.truong@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001018', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '12:15:00') - INTERVAL 7 HOUR), 0),
  (1019, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Kiều Bích Ngọc', 'ngoc.kieu@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001019', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 53 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 53 DAY, '13:00:00') - INTERVAL 7 HOUR), 0),
  (1020, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Lâm Chí Thanh', 'thanh.lam@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001020', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 106 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 106 DAY, '13:45:00') - INTERVAL 7 HOUR), 0),
  (1021, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Hồ Thị Kim Oanh', 'oanh.ho@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001021', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 131 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 131 DAY, '14:30:00') - INTERVAL 7 HOUR), 0),
  (1022, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Tạ Văn Hiếu', 'hieu.ta@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001022', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 119 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 119 DAY, '10:00:00') - INTERVAL 7 HOUR), 0),
  (1023, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Dương Khánh Linh', 'linh.duong@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001023', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 37 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 37 DAY, '10:45:00') - INTERVAL 7 HOUR), 0),
  (1024, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Châu Minh Nhật', 'nhat.chau@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001024', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '11:30:00') - INTERVAL 7 HOUR), 0),
  (1025, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Lại Thị Hà My', 'my.lai@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001025', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 59 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 59 DAY, '12:15:00') - INTERVAL 7 HOUR), 0),
  (1026, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Quách Thanh Hương', 'huong.quach@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001026', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '13:00:00') - INTERVAL 7 HOUR), 0),
  (1027, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Tô Văn Thịnh', 'thinh.to@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001027', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 66 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 66 DAY, '13:45:00') - INTERVAL 7 HOUR), 0),
  (1028, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Âu Thị Diệu Linh', 'linh.au@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001028', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 48 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 48 DAY, '14:30:00') - INTERVAL 7 HOUR), 0),
  (1029, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Nghiêm Xuân Trường', 'truong.nghiem@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001029', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 134 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 134 DAY, '10:00:00') - INTERVAL 7 HOUR), 0),
  (1030, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Võ Thị Ngọc Ánh', 'anh.vo@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001030', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '10:45:00') - INTERVAL 7 HOUR), 0),
  (1031, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Hà Đức Thắng', 'thang.ha@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001031', 'BI_KHOA', (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '10:00:00') - INTERVAL 7 HOUR), 1),
  (1032, (SELECT id_vai_tro FROM vai_tro WHERE ma_vai_tro = 'UNG_VIEN'), 'Lưu Thị Phương Thảo', 'thao.luu@demo.local', '125f796fd2ce6d0d40ab44979e0d254b74bc32456920fe2f494cd4059dba95965ff366622b3bd5c7d0c2b0693110a04b', '0900001032', 'HOAT_DONG', (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '12:15:00') - INTERVAL 7 HOUR), 0);

INSERT INTO ho_so_ung_vien (id_ung_vien, tieu_de_ho_so, dia_chi, gioi_thieu, hoc_van, kinh_nghiem, ky_nang, ngay_sinh, ngay_tao, ngay_cap_nhat) VALUES
  (1001, 'Senior Java Backend Developer', 'Cầu Giấy, Hà Nội', '6 năm phát triển hệ thống backend quy mô lớn với Java và Spring. Mong muốn tham gia sản phẩm SaaS và hướng dẫn các bạn junior.', 'Kỹ sư Công nghệ thông tin, Đại học Bách khoa Hà Nội (2013 - 2018), GPA 3.2/4.', '2021 - nay: Senior Backend Developer, Công ty phần mềm Sao Mai. Thiết kế microservice Spring Boot cho hệ thống thanh toán, xử lý 2 triệu giao dịch/ngày.
2018 - 2021: Java Developer, Công ty TNHH Giải pháp Số An Phát. Xây dựng REST API, tối ưu truy vấn MySQL giảm 60% thời gian phản hồi.', 'Java 17, Spring Boot, Spring Security, JPA/Hibernate, MySQL, PostgreSQL, Redis, Kafka, Docker, Kubernetes cơ bản, JUnit, Mockito, Git, CI/CD với GitLab', '1995-06-22', (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1002, 'Java Developer', 'Quận 7, Hồ Chí Minh', '3 năm kinh nghiệm phát triển API bằng Spring Boot, muốn làm việc tại Hà Nội.', 'Cử nhân Khoa học máy tính, Đại học Khoa học Tự nhiên TP.HCM (2016 - 2020).', '2021 - nay: Java Developer, Công ty Công nghệ Bình Minh. Phát triển API quản lý kho cho chuỗi bán lẻ, viết unit test đạt độ phủ 75%.
2020 - 2021: Thực tập sinh Java, Công ty Phần mềm Hải Âu.', 'Java, Spring Boot, JPA, MySQL, REST API, JUnit, Mockito, Docker, Git', '1998-07-23', (TIMESTAMP(@hom_nay - INTERVAL 83 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1003, 'Backend Developer (Java)', 'Hai Bà Trưng, Hà Nội', '2 năm làm backend Java, quan tâm kiến trúc microservice và hiệu năng hệ thống.', 'Kỹ sư Hệ thống thông tin, Học viện Công nghệ Bưu chính Viễn thông (2018 - 2022).', '2022 - nay: Backend Developer, Công ty Giải pháp Phần mềm Trường Sơn. Phát triển module đặt hàng bằng Spring Boot, tích hợp cổng thanh toán, viết test với JUnit.', 'Java, Spring Boot, MySQL, REST API, RabbitMQ cơ bản, JUnit, Git, Postman', '2000-08-24', (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1004, 'Lập trình viên Java mới tốt nghiệp', 'Hải Châu, Đà Nẵng', 'Mới tốt nghiệp, có 3 tháng thực tập Java, mong muốn phát triển ở vị trí backend.', 'Kỹ sư Công nghệ phần mềm, Đại học Bách khoa Đà Nẵng (2020 - 2025), GPA 3.4/4.', '06/2024 - 09/2024: Thực tập sinh Java, Công ty Phần mềm Sông Hàn. Viết API CRUD với Spring Boot và sửa lỗi theo yêu cầu của người hướng dẫn.', 'Java, Spring Boot cơ bản, MySQL, HTML/CSS, Git', '2003-09-25', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1005, 'Sinh viên năm 4 ngành Công nghệ thông tin', 'Thanh Xuân, Hà Nội', 'Sinh viên năm cuối, tìm kiếm vị trí thực tập Java để áp dụng kiến thức vào dự án thật.', 'Sinh viên năm 4 ngành Công nghệ thông tin, Đại học Công nghệ - ĐHQG Hà Nội, GPA 3.5/4.', 'Trợ giảng môn Lập trình hướng đối tượng (2024 - nay).', 'Java, OOP, Spring Boot cơ bản, SQL, Git', '2004-10-26', (TIMESTAMP(@hom_nay - INTERVAL 41 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1006, 'PHP Developer chuyển hướng Java', 'Bình Thạnh, Hồ Chí Minh', '4 năm làm PHP/Laravel, đang tự học Java Spring Boot để chuyển hướng backend Java.', 'Cử nhân Công nghệ thông tin, Đại học Công nghiệp TP.HCM (2015 - 2019).', '2019 - nay: PHP Developer, Công ty Thiết kế Web Đại Dương. Xây dựng website thương mại điện tử bằng Laravel, quản trị máy chủ Linux cơ bản.', 'PHP, Laravel, MySQL, JavaScript, Linux, Docker cơ bản, Java (tự học)', '1997-11-27', (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1007, 'Frontend Developer (ReactJS)', 'Đống Đa, Hà Nội', '4 năm phát triển giao diện web với React, chú trọng trải nghiệm người dùng và hiệu năng.', 'Kỹ sư Công nghệ thông tin, Đại học Thủy lợi (2017 - 2021).', '2021 - nay: Frontend Developer, Công ty Công nghệ Ánh Dương. Phát triển dashboard quản trị bằng React, TypeScript, Redux Toolkit; viết test với Jest.', 'ReactJS, TypeScript, JavaScript, Redux Toolkit, Next.js, HTML/CSS, Tailwind, Jest, Git', '1999-12-28', (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1008, 'Frontend Developer', 'Thủ Đức, Hồ Chí Minh', '1,5 năm làm React, muốn phát triển thêm về TypeScript và mobile.', 'Cử nhân Kỹ thuật phần mềm, Đại học FPT TP.HCM (2019 - 2023).', '2023 - nay: Frontend Developer, Công ty Khởi nghiệp Lá Xanh. Xây dựng trang đặt món ăn bằng React, gọi REST API, quản lý state bằng Zustand.', 'ReactJS, JavaScript, TypeScript cơ bản, Zustand, HTML/CSS, Git, Flutter cơ bản', '2001-01-01', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1009, 'Mobile Developer (Flutter)', 'TP. Huế', '2 năm phát triển ứng dụng Flutter, đã phát hành 3 ứng dụng lên cửa hàng.', 'Kỹ sư Công nghệ thông tin, Đại học Khoa học Huế (2020 - 2024).', '2023 - nay: Flutter Developer, Công ty Phần mềm Cố Đô. Phát triển ứng dụng đặt tour du lịch (Bloc, REST API), đã phát hành trên App Store và Google Play.', 'Flutter, Dart, Bloc, Provider, Firebase, REST API, Git, Kotlin cơ bản', '2002-02-02', (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 42 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1010, 'Android Developer (Kotlin)', 'Long Biên, Hà Nội', '5 năm phát triển ứng dụng Android, đang mở rộng sang Flutter.', 'Kỹ sư Điện tử viễn thông, Đại học Bách khoa Hà Nội (2014 - 2019).', '2019 - nay: Android Developer, Công ty Ví điện tử Thiên Long. Phát triển ứng dụng ví điện tử với Kotlin, Jetpack Compose; 1 năm làm thêm module Flutter.', 'Kotlin, Java, Android SDK, Jetpack Compose, Flutter, Dart, REST API, Git', '1996-03-03', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1011, 'QA Engineer', 'Hoàng Mai, Hà Nội', '3 năm kiểm thử phần mềm, 1 năm kiểm thử tự động với Selenium.', 'Cử nhân Hệ thống thông tin, Đại học Kinh tế Quốc dân (2016 - 2020).', '2020 - nay: QA Engineer, Công ty Phần mềm Hồng Hà. Viết test case, kiểm thử API bằng Postman, xây dựng bộ test tự động Selenium + Java cho 120 kịch bản.', 'Kiểm thử thủ công, Selenium, Postman, Jira, SQL, Java cơ bản', '1998-04-04', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 34 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1012, 'Tester', 'Nam Từ Liêm, Hà Nội', '1 năm kiểm thử thủ công ứng dụng web, đang học kiểm thử tự động.', 'Cử nhân Công nghệ thông tin, Đại học Mỏ - Địa chất (2018 - 2022).', '2023 - nay: Tester, Công ty Giải pháp Số Việt Tiến. Kiểm thử chức năng web bán hàng, viết báo cáo lỗi trên Jira.', 'Kiểm thử thủ công, Jira, Postman cơ bản, SQL cơ bản', '2000-05-05', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 34 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1013, 'DevOps Engineer', 'Quận 1, Hồ Chí Minh', '7 năm quản trị hệ thống và DevOps, có kinh nghiệm vận hành Kubernetes trên AWS.', 'Kỹ sư Mạng máy tính, Đại học Bách khoa TP.HCM (2011 - 2016).', '2020 - nay: DevOps Engineer, Công ty Thương mại điện tử Phương Nam. Vận hành cụm Kubernetes 60 node trên AWS, xây dựng CI/CD với GitLab CI và Terraform.
2016 - 2020: System Administrator, Công ty Viễn thông Sài Gòn Net.', 'Linux, Docker, Kubernetes, AWS, Terraform, GitLab CI, Jenkins, Prometheus, Grafana, Bash', '1993-06-06', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1014, 'System Administrator', 'Hà Đông, Hà Nội', '3 năm quản trị máy chủ Linux, đang chuyển hướng sang DevOps.', 'Cử nhân Mạng máy tính, Học viện Kỹ thuật Mật mã (2017 - 2021).', '2021 - nay: System Administrator, Công ty Dịch vụ Dữ liệu Hà Thành. Quản trị 50 máy chủ Linux, triển khai Docker cho môi trường test, viết script Bash.', 'Linux, Bash, Docker, Nginx, Jenkins cơ bản, Zabbix', '1999-07-07', (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1015, 'UI/UX Designer', 'Quận 3, Hồ Chí Minh', '5 năm thiết kế sản phẩm số, từng xây dựng design system cho ứng dụng tài chính.', 'Cử nhân Thiết kế đồ họa, Đại học Kiến trúc TP.HCM (2015 - 2019).', '2020 - nay: Product Designer, Công ty Fintech Kim Long. Thiết kế ứng dụng ngân hàng số, xây dựng design system 200 thành phần trên Figma.', 'Figma, Design system, User research, Prototyping, Adobe XD, HTML/CSS cơ bản', '1997-08-08', (TIMESTAMP(@hom_nay - INTERVAL 50 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 49 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1016, 'Graphic Designer', 'Tây Hồ, Hà Nội', '2 năm thiết kế ấn phẩm truyền thông, muốn chuyển sang thiết kế UI.', 'Cử nhân Thiết kế đồ họa, Đại học Mỹ thuật Công nghiệp (2019 - 2023).', '2023 - nay: Graphic Designer, Công ty Truyền thông Sao Việt. Thiết kế banner, ấn phẩm mạng xã hội; tự học Figma qua 2 dự án cá nhân.', 'Photoshop, Illustrator, Figma cơ bản, viết nội dung mạng xã hội', '2001-09-09', (TIMESTAMP(@hom_nay - INTERVAL 44 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1017, 'Data Analyst', 'Cầu Giấy, Hà Nội', '3 năm phân tích dữ liệu bán hàng và hành vi người dùng.', 'Cử nhân Toán ứng dụng, Đại học Khoa học Tự nhiên - ĐHQG Hà Nội (2016 - 2020).', '2020 - nay: Data Analyst, Công ty Thương mại điện tử Hà Nội Mart. Xây dựng dashboard Power BI cho ban giám đốc, phân tích A/B testing bằng Python.', 'SQL, Python (pandas, matplotlib), Power BI, Excel, thống kê, A/B testing', '1998-10-10', (TIMESTAMP(@hom_nay - INTERVAL 122 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1018, 'Machine Learning Engineer', 'Gò Vấp, Hồ Chí Minh', '2 năm xây dựng mô hình học máy, có kinh nghiệm triển khai mô hình bằng FastAPI.', 'Kỹ sư Khoa học dữ liệu, Đại học Bách khoa TP.HCM (2018 - 2022).', '2022 - nay: ML Engineer, Công ty AI Tầm Nhìn. Huấn luyện mô hình phân loại văn bản bằng PyTorch, triển khai bằng FastAPI và Docker.', 'Python, PyTorch, scikit-learn, pandas, SQL, FastAPI, Docker', '2000-11-11', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1019, 'Cử nhân Toán - Tin mới tốt nghiệp', 'Ba Đình, Hà Nội', 'Mới tốt nghiệp, yêu thích phân tích dữ liệu, sẵn sàng học hỏi.', 'Cử nhân Toán - Tin, Đại học Sư phạm Hà Nội (2021 - 2025), GPA 3.6/4.', 'Thực tập 2 tháng tại phòng dữ liệu, Công ty Bảo hiểm An Tâm: làm sạch dữ liệu bằng Excel.', 'Excel, SQL cơ bản, Python cơ bản, Java cơ bản', '2003-12-12', (TIMESTAMP(@hom_nay - INTERVAL 53 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 52 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1020, 'Chuyên viên kinh doanh phần mềm B2B', 'Quận 10, Hồ Chí Minh', '6 năm bán giải pháp phần mềm cho doanh nghiệp, vượt chỉ tiêu doanh số 4 năm liên tiếp.', 'Cử nhân Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2012 - 2016).', '2019 - nay: Senior Account Executive, Công ty Phần mềm ERP Phương Đông. Quản lý 80 khách hàng doanh nghiệp, doanh số 6 tỷ đồng/năm, dùng Salesforce.
2016 - 2019: Nhân viên kinh doanh, Công ty Thiết bị văn phòng Hưng Thịnh.', 'Bán hàng B2B, đàm phán, thuyết trình, Salesforce, HubSpot, tiếng Anh giao tiếp', '1994-01-13', (TIMESTAMP(@hom_nay - INTERVAL 106 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 105 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1021, 'Nhân viên kinh doanh', 'Phú Nhuận, Hồ Chí Minh', '3 năm bán lẻ, muốn chuyển sang kinh doanh B2B.', 'Cử nhân Marketing, Đại học Tài chính - Marketing (2017 - 2021).', '2021 - nay: Nhân viên bán hàng, Chuỗi điện máy Gia Phát. Tư vấn khách hàng cá nhân, đạt doanh số cao nhất cửa hàng 5 tháng.', 'Tư vấn bán hàng, chăm sóc khách hàng, giao tiếp, Excel', '1999-02-14', (TIMESTAMP(@hom_nay - INTERVAL 131 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 130 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1022, 'Sales Manager', 'Bình Thạnh, Hồ Chí Minh', '10 năm kinh doanh, 4 năm quản lý đội 8 người trong lĩnh vực phần mềm doanh nghiệp.', 'Thạc sĩ Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2015 - 2017).', '2020 - nay: Sales Manager, Công ty Giải pháp Nhân sự Việt. Quản lý đội 8 người, doanh số đội 25 tỷ đồng/năm.
2014 - 2020: Trưởng nhóm kinh doanh, Công ty Phần mềm Kế toán Minh Phúc.', 'Quản lý đội kinh doanh, lập kế hoạch doanh số, đàm phán hợp đồng lớn, CRM', '1990-03-15', (TIMESTAMP(@hom_nay - INTERVAL 119 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 118 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1023, 'Content Writer', 'Quận 5, Hồ Chí Minh', '2 năm viết nội dung blog, fanpage; hiểu SEO cơ bản.', 'Cử nhân Báo chí, Đại học Khoa học Xã hội và Nhân văn TP.HCM (2020 - 2024).', '2023 - nay: Content Writer (bán thời gian), Công ty Truyền thông Mây Trắng. Viết 60 bài blog chuẩn SEO, kịch bản video TikTok.', 'Viết nội dung, SEO cơ bản, Canva, CapCut', '2002-04-16', (TIMESTAMP(@hom_nay - INTERVAL 37 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 36 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1024, 'Performance Marketing Specialist', 'Đống Đa, Hà Nội', '4 năm chạy quảng cáo Facebook, Google cho sản phẩm phần mềm và giáo dục.', 'Cử nhân Marketing, Đại học Thương mại (2016 - 2020).', '2020 - nay: Performance Marketing, Công ty Giáo dục Trực tuyến Tri Thức. Quản lý ngân sách 500 triệu/tháng, giảm chi phí mỗi khách hàng tiềm năng 35%.', 'Facebook Ads, Google Ads, Google Analytics 4, Looker Studio, Excel', '1998-05-17', (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 38 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1025, 'IT Recruiter', 'Thanh Xuân, Hà Nội', '4 năm tuyển dụng IT, tuyển thành công hơn 120 vị trí kỹ sư phần mềm.', 'Cử nhân Quản trị nhân lực, Đại học Lao động - Xã hội (2015 - 2019).', '2020 - nay: IT Recruiter, Công ty Phần mềm Bình An. Tìm nguồn ứng viên qua LinkedIn, ITviec; phỏng vấn sơ bộ, đàm phán offer.', 'Tuyển dụng IT, LinkedIn Recruiter, phỏng vấn, employer branding, Excel', '1997-06-18', (TIMESTAMP(@hom_nay - INTERVAL 59 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 58 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1026, 'Chuyên viên nhân sự', 'Lê Chân, Hải Phòng', '1 năm làm nhân sự tổng hợp, muốn phát triển chuyên sâu về tuyển dụng.', 'Cử nhân Quản trị nhân lực, Đại học Hải Phòng (2019 - 2023).', '2023 - nay: Nhân viên nhân sự, Công ty May mặc Hải Phòng. Đăng tin tuyển dụng, sắp xếp lịch phỏng vấn, quản lý hồ sơ nhân viên.', 'Tuyển dụng cơ bản, hành chính nhân sự, Excel, giao tiếp', '2001-07-19', (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '13:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 120 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1027, 'Kế toán tổng hợp', 'Hoàn Kiếm, Hà Nội', '8 năm kế toán tổng hợp tại doanh nghiệp thương mại và công nghệ.', 'Cử nhân Kế toán, Học viện Tài chính (2010 - 2014).', '2018 - nay: Kế toán tổng hợp, Công ty Công nghệ Phương Bắc. Lập báo cáo tài chính, quyết toán thuế, làm việc với kiểm toán độc lập.
2014 - 2018: Kế toán viên, Công ty Thương mại Hòa Bình.', 'Kế toán tổng hợp, MISA, Excel nâng cao, thuế GTGT, TNDN, TNCN', '1992-08-20', (TIMESTAMP(@hom_nay - INTERVAL 66 DAY, '13:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 65 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1028, 'Kế toán thuế', 'Quận 11, Hồ Chí Minh', '2 năm làm kế toán thuế, muốn phát triển lên kế toán tổng hợp.', 'Cử nhân Kế toán, Đại học Kinh tế TP.HCM (2018 - 2022).', '2022 - nay: Kế toán thuế, Công ty Dịch vụ Kế toán Tín Việt. Kê khai thuế cho 15 doanh nghiệp nhỏ, sử dụng MISA.', 'Kê khai thuế, MISA, Excel, hóa đơn điện tử', '2000-09-21', (TIMESTAMP(@hom_nay - INTERVAL 48 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 47 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1029, 'Nhân viên chăm sóc khách hàng', 'Hà Đông, Hà Nội', '3 năm làm tổng đài chăm sóc khách hàng ngành viễn thông.', 'Cao đẳng Quản trị kinh doanh, Cao đẳng Thương mại Hà Nội (2017 - 2020).', '2020 - nay: Tổng đài viên, Trung tâm CSKH Viễn thông Kết Nối. Xử lý 80 cuộc gọi/ngày, điểm hài lòng khách hàng 4,7/5.', 'Chăm sóc khách hàng, xử lý khiếu nại, giao tiếp qua điện thoại', '1999-10-22', (TIMESTAMP(@hom_nay - INTERVAL 134 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 133 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1030, 'Sinh viên Marketing', 'Ninh Kiều, Cần Thơ', 'Sinh viên năm 3 ngành Marketing, năng động, thích viết nội dung.', 'Sinh viên năm 3 ngành Marketing, Đại học Cần Thơ.', 'Cộng tác viên fanpage câu lạc bộ Truyền thông của trường (2024 - nay).', 'Viết nội dung mạng xã hội, Canva, chụp ảnh', '2004-11-23', (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '10:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 120 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1031, 'Lập trình viên Java', 'Bắc Từ Liêm, Hà Nội', 'Tài khoản bị khóa do gửi hồ sơ rác hàng loạt.', 'Cử nhân Công nghệ thông tin.', 'Không cung cấp.', 'Java', '1995-12-24', (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '11:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 66 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (1032, 'Business Analyst', 'Hai Bà Trưng, Hà Nội', '4 năm làm BA cho dự án ngân hàng, mạnh về phân tích dữ liệu và SQL.', 'Cử nhân Hệ thống thông tin quản lý, Học viện Ngân hàng (2014 - 2018).', '2019 - nay: Business Analyst, Công ty Phần mềm Ngân hàng Thịnh Vượng. Viết tài liệu đặc tả, phân tích dữ liệu giao dịch bằng SQL, xây dựng báo cáo Power BI.', 'Phân tích nghiệp vụ, SQL, Power BI, Excel, BPMN, Jira', '1996-01-25', (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '12:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 61 DAY, '15:00:00') - INTERVAL 7 HOUR));

INSERT INTO cv (id_cv, id_ung_vien, ten_tep_goc, duong_dan_luu_tru, loai_tep, kich_thuoc_byte, noi_dung_trich_xuat, ngay_an, ngay_tao) VALUES
  (3001, 1001, 'CV_nam_nguyen.pdf', 'uploads/cv/mau/uv-1001.pdf', 'application/pdf', 48325, 'NGUYỄN HOÀNG NAM
Senior Java Backend Developer
Email: nam.nguyen@demo.local   |   Điện thoại: 0900001001
Địa chỉ: Cầu Giấy, Hà Nội   |   Năm sinh: 1995
MỤC TIÊU NGHỀ NGHIỆP
6 năm phát triển hệ thống backend quy mô lớn với Java và Spring. Mong muốn tham gia sản phẩm
SaaS và hướng dẫn các bạn junior.
HỌC VẤN
Kỹ sư Công nghệ thông tin, Đại học Bách khoa Hà Nội (2013 - 2018), GPA 3.2/4.
KINH NGHIỆM LÀM VIỆC
• 2021 - nay: Senior Backend Developer, Công ty phần mềm Sao Mai. Thiết kế microservice Spring
Boot cho hệ thống thanh toán, xử lý 2 triệu giao dịch/ngày.
• 2018 - 2021: Java Developer, Công ty TNHH Giải pháp Số An Phát. Xây dựng REST API, tối ưu truy
vấn MySQL giảm 60% thời gian phản hồi.
KỸ NĂNG
Java 17, Spring Boot, Spring Security, JPA/Hibernate, MySQL, PostgreSQL, Redis, Kafka, Docker,
Kubernetes cơ bản, JUnit, Mockito, Git, CI/CD với GitLab
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ Oracle Certified Professional Java SE 11.
• Dẫn dắt nhóm 4 người chuyển hệ thống monolith sang microservice.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3002, 1002, 'CV_khoa_tran.pdf', 'uploads/cv/mau/uv-1002.pdf', 'application/pdf', 45511, 'TRẦN MINH KHOA
Java Developer
Email: khoa.tran@demo.local   |   Điện thoại: 0900001002
Địa chỉ: Quận 7, Hồ Chí Minh   |   Năm sinh: 1998
MỤC TIÊU NGHỀ NGHIỆP
3 năm kinh nghiệm phát triển API bằng Spring Boot, muốn làm việc tại Hà Nội.
HỌC VẤN
Cử nhân Khoa học máy tính, Đại học Khoa học Tự nhiên TP.HCM (2016 - 2020).
KINH NGHIỆM LÀM VIỆC
• 2021 - nay: Java Developer, Công ty Công nghệ Bình Minh. Phát triển API quản lý kho cho chuỗi
bán lẻ, viết unit test đạt độ phủ 75%.
• 2020 - 2021: Thực tập sinh Java, Công ty Phần mềm Hải Âu.
KỸ NĂNG
Java, Spring Boot, JPA, MySQL, REST API, JUnit, Mockito, Docker, Git
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Dự án cá nhân: hệ thống đặt lịch khám bệnh (Spring Boot + React).
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3003, 1003, 'CV_trang_le.pdf', 'uploads/cv/mau/uv-1003.pdf', 'application/pdf', 44491, 'LÊ THỊ THU TRANG
Backend Developer (Java)
Email: trang.le@demo.local   |   Điện thoại: 0900001003
Địa chỉ: Hai Bà Trưng, Hà Nội   |   Năm sinh: 2000
MỤC TIÊU NGHỀ NGHIỆP
2 năm làm backend Java, quan tâm kiến trúc microservice và hiệu năng hệ thống.
HỌC VẤN
Kỹ sư Hệ thống thông tin, Học viện Công nghệ Bưu chính Viễn thông (2018 - 2022).
KINH NGHIỆM LÀM VIỆC
• 2022 - nay: Backend Developer, Công ty Giải pháp Phần mềm Trường Sơn. Phát triển module đặt
hàng bằng Spring Boot, tích hợp cổng thanh toán, viết test với JUnit.
KỸ NĂNG
Java, Spring Boot, MySQL, REST API, RabbitMQ cơ bản, JUnit, Git, Postman
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Đồ án tốt nghiệp: hệ thống quản lý thư viện theo kiến trúc microservice.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3101, 1003, 'CV_trang_le_cu.pdf', 'uploads/cv/mau/uv-1003-cu.pdf', 'application/pdf', 44041, 'LÊ THỊ THU TRANG
Thực tập sinh Java
Email: trang.le@demo.local   |   Điện thoại: 0900001003
Địa chỉ: Hai Bà Trưng, Hà Nội   |   Năm sinh: 2000
MỤC TIÊU NGHỀ NGHIỆP
2 năm làm backend Java, quan tâm kiến trúc microservice và hiệu năng hệ thống.
HỌC VẤN
Kỹ sư Hệ thống thông tin, Học viện Công nghệ Bưu chính Viễn thông (2018 - 2022).
KINH NGHIỆM LÀM VIỆC
• 2021 - 2022: Thực tập sinh Java, Công ty Giải pháp Phần mềm Trường Sơn.
KỸ NĂNG
Java, Spring Boot, MySQL, REST API, RabbitMQ cơ bản, JUnit, Git, Postman
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Đồ án tốt nghiệp: hệ thống quản lý thư viện theo kiến trúc microservice.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '16:40:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '11:40:00') - INTERVAL 7 HOUR)),
  (3004, 1004, 'CV_ducanh_pham.pdf', 'uploads/cv/mau/uv-1004.pdf', 'application/pdf', 46704, 'PHẠM ĐỨC ANH
Lập trình viên Java mới tốt nghiệp
Email: ducanh.pham@demo.local   |   Điện thoại: 0900001004
Địa chỉ: Hải Châu, Đà Nẵng   |   Năm sinh: 2003
MỤC TIÊU NGHỀ NGHIỆP
Mới tốt nghiệp, có 3 tháng thực tập Java, mong muốn phát triển ở vị trí backend.
HỌC VẤN
Kỹ sư Công nghệ phần mềm, Đại học Bách khoa Đà Nẵng (2020 - 2025), GPA 3.4/4.
KINH NGHIỆM LÀM VIỆC
• 06/2024 - 09/2024: Thực tập sinh Java, Công ty Phần mềm Sông Hàn. Viết API CRUD với Spring
Boot và sửa lỗi theo yêu cầu của người hướng dẫn.
KỸ NĂNG
Java, Spring Boot cơ bản, MySQL, HTML/CSS, Git
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Đồ án: website bán sách (Spring Boot + Thymeleaf).
• TOEIC 750.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3005, 1005, 'CV_han_do.pdf', 'uploads/cv/mau/uv-1005.pdf', 'application/pdf', 44506, 'ĐỖ NGỌC HÂN
Sinh viên năm 4 ngành Công nghệ thông tin
Email: han.do@demo.local   |   Điện thoại: 0900001005
Địa chỉ: Thanh Xuân, Hà Nội   |   Năm sinh: 2004
MỤC TIÊU NGHỀ NGHIỆP
Sinh viên năm cuối, tìm kiếm vị trí thực tập Java để áp dụng kiến thức vào dự án thật.
HỌC VẤN
Sinh viên năm 4 ngành Công nghệ thông tin, Đại học Công nghệ - ĐHQG Hà Nội, GPA 3.5/4.
KINH NGHIỆM LÀM VIỆC
• Trợ giảng môn Lập trình hướng đối tượng (2024 - nay).
KỸ NĂNG
Java, OOP, Spring Boot cơ bản, SQL, Git
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Đồ án môn học: ứng dụng quản lý chi tiêu với Spring Boot và MySQL.
• Giải Khuyến khích Olympic Tin học sinh viên cấp trường.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3006, 1006, 'CV_vinh_bui.pdf', 'uploads/cv/mau/uv-1006.pdf', 'application/pdf', 45642, 'BÙI QUANG VINH
PHP Developer chuyển hướng Java
Email: vinh.bui@demo.local   |   Điện thoại: 0900001006
Địa chỉ: Bình Thạnh, Hồ Chí Minh   |   Năm sinh: 1997
MỤC TIÊU NGHỀ NGHIỆP
4 năm làm PHP/Laravel, đang tự học Java Spring Boot để chuyển hướng backend Java.
HỌC VẤN
Cử nhân Công nghệ thông tin, Đại học Công nghiệp TP.HCM (2015 - 2019).
KINH NGHIỆM LÀM VIỆC
• 2019 - nay: PHP Developer, Công ty Thiết kế Web Đại Dương. Xây dựng website thương mại điện
tử bằng Laravel, quản trị máy chủ Linux cơ bản.
KỸ NĂNG
PHP, Laravel, MySQL, JavaScript, Linux, Docker cơ bản, Java (tự học)
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Khóa học Spring Boot trực tuyến (hoàn thành 2025).
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3007, 1007, 'CV_nhung_vu.pdf', 'uploads/cv/mau/uv-1007.pdf', 'application/pdf', 44931, 'VŨ THỊ HỒNG NHUNG
Frontend Developer (ReactJS)
Email: nhung.vu@demo.local   |   Điện thoại: 0900001007
Địa chỉ: Đống Đa, Hà Nội   |   Năm sinh: 1999
MỤC TIÊU NGHỀ NGHIỆP
4 năm phát triển giao diện web với React, chú trọng trải nghiệm người dùng và hiệu năng.
HỌC VẤN
Kỹ sư Công nghệ thông tin, Đại học Thủy lợi (2017 - 2021).
KINH NGHIỆM LÀM VIỆC
• 2021 - nay: Frontend Developer, Công ty Công nghệ Ánh Dương. Phát triển dashboard quản trị
bằng React, TypeScript, Redux Toolkit; viết test với Jest.
KỸ NĂNG
ReactJS, TypeScript, JavaScript, Redux Toolkit, Next.js, HTML/CSS, Tailwind, Jest, Git
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Tối ưu tốc độ tải trang từ 4,2s xuống 1,6s.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3008, 1008, 'CV_bao_ngo.pdf', 'uploads/cv/mau/uv-1008.pdf', 'application/pdf', 44808, 'NGÔ GIA BẢO
Frontend Developer
Email: bao.ngo@demo.local   |   Điện thoại: 0900001008
Địa chỉ: Thủ Đức, Hồ Chí Minh   |   Năm sinh: 2001
MỤC TIÊU NGHỀ NGHIỆP
1,5 năm làm React, muốn phát triển thêm về TypeScript và mobile.
HỌC VẤN
Cử nhân Kỹ thuật phần mềm, Đại học FPT TP.HCM (2019 - 2023).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Frontend Developer, Công ty Khởi nghiệp Lá Xanh. Xây dựng trang đặt món ăn bằng
React, gọi REST API, quản lý state bằng Zustand.
KỸ NĂNG
ReactJS, JavaScript, TypeScript cơ bản, Zustand, HTML/CSS, Git, Flutter cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Ứng dụng ghi chú cá nhân bằng Flutter (dự án học tập).
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3009, 1009, 'CV_vy_dang.pdf', 'uploads/cv/mau/uv-1009.pdf', 'application/pdf', 43256, 'ĐẶNG THẢO VY
Mobile Developer (Flutter)
Email: vy.dang@demo.local   |   Điện thoại: 0900001009
Địa chỉ: TP. Huế   |   Năm sinh: 2002
MỤC TIÊU NGHỀ NGHIỆP
2 năm phát triển ứng dụng Flutter, đã phát hành 3 ứng dụng lên cửa hàng.
HỌC VẤN
Kỹ sư Công nghệ thông tin, Đại học Khoa học Huế (2020 - 2024).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Flutter Developer, Công ty Phần mềm Cố Đô. Phát triển ứng dụng đặt tour du lịch (Bloc,
REST API), đã phát hành trên App Store và Google Play.
KỸ NĂNG
Flutter, Dart, Bloc, Provider, Firebase, REST API, Git, Kotlin cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Ứng dụng đặt tour đạt 50.000 lượt tải.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 42 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3010, 1010, 'CV_long_hoang.pdf', 'uploads/cv/mau/uv-1010.pdf', 'application/pdf', 42199, 'HOÀNG VĂN LONG
Android Developer (Kotlin)
Email: long.hoang@demo.local   |   Điện thoại: 0900001010
Địa chỉ: Long Biên, Hà Nội   |   Năm sinh: 1996
MỤC TIÊU NGHỀ NGHIỆP
5 năm phát triển ứng dụng Android, đang mở rộng sang Flutter.
HỌC VẤN
Kỹ sư Điện tử viễn thông, Đại học Bách khoa Hà Nội (2014 - 2019).
KINH NGHIỆM LÀM VIỆC
• 2019 - nay: Android Developer, Công ty Ví điện tử Thiên Long. Phát triển ứng dụng ví điện tử với
Kotlin, Jetpack Compose; 1 năm làm thêm module Flutter.
KỸ NĂNG
Kotlin, Java, Android SDK, Jetpack Compose, Flutter, Dart, REST API, Git
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Phát hành 4 ứng dụng trên Google Play.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3011, 1011, 'CV_mai_phan.pdf', 'uploads/cv/mau/uv-1011.pdf', 'application/pdf', 43218, 'PHAN THỊ MAI
QA Engineer
Email: mai.phan@demo.local   |   Điện thoại: 0900001011
Địa chỉ: Hoàng Mai, Hà Nội   |   Năm sinh: 1998
MỤC TIÊU NGHỀ NGHIỆP
3 năm kiểm thử phần mềm, 1 năm kiểm thử tự động với Selenium.
HỌC VẤN
Cử nhân Hệ thống thông tin, Đại học Kinh tế Quốc dân (2016 - 2020).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: QA Engineer, Công ty Phần mềm Hồng Hà. Viết test case, kiểm thử API bằng Postman,
xây dựng bộ test tự động Selenium + Java cho 120 kịch bản.
KỸ NĂNG
Kiểm thử thủ công, Selenium, Postman, Jira, SQL, Java cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ ISTQB Foundation Level.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 34 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3012, 1012, 'CV_tung_trinh.pdf', 'uploads/cv/mau/uv-1012.pdf', 'application/pdf', 42838, 'TRỊNH VĂN TÙNG
Tester
Email: tung.trinh@demo.local   |   Điện thoại: 0900001012
Địa chỉ: Nam Từ Liêm, Hà Nội   |   Năm sinh: 2000
MỤC TIÊU NGHỀ NGHIỆP
1 năm kiểm thử thủ công ứng dụng web, đang học kiểm thử tự động.
HỌC VẤN
Cử nhân Công nghệ thông tin, Đại học Mỏ - Địa chất (2018 - 2022).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Tester, Công ty Giải pháp Số Việt Tiến. Kiểm thử chức năng web bán hàng, viết báo cáo
lỗi trên Jira.
KỸ NĂNG
Kiểm thử thủ công, Jira, Postman cơ bản, SQL cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Đang học khóa Cypress.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 34 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3013, 1013, 'CV_tuan_ly.pdf', 'uploads/cv/mau/uv-1013.pdf', 'application/pdf', 45136, 'LÝ MINH TUẤN
DevOps Engineer
Email: tuan.ly@demo.local   |   Điện thoại: 0900001013
Địa chỉ: Quận 1, Hồ Chí Minh   |   Năm sinh: 1993
MỤC TIÊU NGHỀ NGHIỆP
7 năm quản trị hệ thống và DevOps, có kinh nghiệm vận hành Kubernetes trên AWS.
HỌC VẤN
Kỹ sư Mạng máy tính, Đại học Bách khoa TP.HCM (2011 - 2016).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: DevOps Engineer, Công ty Thương mại điện tử Phương Nam. Vận hành cụm
Kubernetes 60 node trên AWS, xây dựng CI/CD với GitLab CI và Terraform.
• 2016 - 2020: System Administrator, Công ty Viễn thông Sài Gòn Net.
KỸ NĂNG
Linux, Docker, Kubernetes, AWS, Terraform, GitLab CI, Jenkins, Prometheus, Grafana, Bash
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• AWS Certified Solutions Architect - Associate.
• Certified Kubernetes Administrator.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3014, 1014, 'CV_dung_mai.pdf', 'uploads/cv/mau/uv-1014.pdf', 'application/pdf', 44421, 'MAI ANH DŨNG
System Administrator
Email: dung.mai@demo.local   |   Điện thoại: 0900001014
Địa chỉ: Hà Đông, Hà Nội   |   Năm sinh: 1999
MỤC TIÊU NGHỀ NGHIỆP
3 năm quản trị máy chủ Linux, đang chuyển hướng sang DevOps.
HỌC VẤN
Cử nhân Mạng máy tính, Học viện Kỹ thuật Mật mã (2017 - 2021).
KINH NGHIỆM LÀM VIỆC
• 2021 - nay: System Administrator, Công ty Dịch vụ Dữ liệu Hà Thành. Quản trị 50 máy chủ Linux,
triển khai Docker cho môi trường test, viết script Bash.
KỸ NĂNG
Linux, Bash, Docker, Nginx, Jenkins cơ bản, Zabbix
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ RHCSA.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3015, 1015, 'CV_yen_cao.pdf', 'uploads/cv/mau/uv-1015.pdf', 'application/pdf', 43448, 'CAO THỊ YẾN
UI/UX Designer
Email: yen.cao@demo.local   |   Điện thoại: 0900001015
Địa chỉ: Quận 3, Hồ Chí Minh   |   Năm sinh: 1997
MỤC TIÊU NGHỀ NGHIỆP
5 năm thiết kế sản phẩm số, từng xây dựng design system cho ứng dụng tài chính.
HỌC VẤN
Cử nhân Thiết kế đồ họa, Đại học Kiến trúc TP.HCM (2015 - 2019).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: Product Designer, Công ty Fintech Kim Long. Thiết kế ứng dụng ngân hàng số, xây
dựng design system 200 thành phần trên Figma.
KỸ NĂNG
Figma, Design system, User research, Prototyping, Adobe XD, HTML/CSS cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Portfolio: 12 dự án có tài liệu nghiên cứu người dùng.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 49 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3016, 1016, 'CV_viet_dinh.pdf', 'uploads/cv/mau/uv-1016.pdf', 'application/pdf', 42919, 'ĐINH QUỐC VIỆT
Graphic Designer
Email: viet.dinh@demo.local   |   Điện thoại: 0900001016
Địa chỉ: Tây Hồ, Hà Nội   |   Năm sinh: 2001
MỤC TIÊU NGHỀ NGHIỆP
2 năm thiết kế ấn phẩm truyền thông, muốn chuyển sang thiết kế UI.
HỌC VẤN
Cử nhân Thiết kế đồ họa, Đại học Mỹ thuật Công nghiệp (2019 - 2023).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Graphic Designer, Công ty Truyền thông Sao Việt. Thiết kế banner, ấn phẩm mạng xã
hội; tự học Figma qua 2 dự án cá nhân.
KỸ NĂNG
Photoshop, Illustrator, Figma cơ bản, viết nội dung mạng xã hội
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Thiết kế lại giao diện ứng dụng đặt lịch (dự án cá nhân).
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3017, 1017, 'CV_phuong_nguyen.pdf', 'uploads/cv/mau/uv-1017.pdf', 'application/pdf', 46225, 'NGUYỄN THỊ LAN PHƯƠNG
Data Analyst
Email: phuong.nguyen@demo.local   |   Điện thoại: 0900001017
Địa chỉ: Cầu Giấy, Hà Nội   |   Năm sinh: 1998
MỤC TIÊU NGHỀ NGHIỆP
3 năm phân tích dữ liệu bán hàng và hành vi người dùng.
HỌC VẤN
Cử nhân Toán ứng dụng, Đại học Khoa học Tự nhiên - ĐHQG Hà Nội (2016 - 2020).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: Data Analyst, Công ty Thương mại điện tử Hà Nội Mart. Xây dựng dashboard Power BI
cho ban giám đốc, phân tích A/B testing bằng Python.
KỸ NĂNG
SQL, Python (pandas, matplotlib), Power BI, Excel, thống kê, A/B testing
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Google Data Analytics Certificate.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3018, 1018, 'CV_dang_truong.pdf', 'uploads/cv/mau/uv-1018.pdf', 'application/pdf', 43893, 'TRƯƠNG HẢI ĐĂNG
Machine Learning Engineer
Email: dang.truong@demo.local   |   Điện thoại: 0900001018
Địa chỉ: Gò Vấp, Hồ Chí Minh   |   Năm sinh: 2000
MỤC TIÊU NGHỀ NGHIỆP
2 năm xây dựng mô hình học máy, có kinh nghiệm triển khai mô hình bằng FastAPI.
HỌC VẤN
Kỹ sư Khoa học dữ liệu, Đại học Bách khoa TP.HCM (2018 - 2022).
KINH NGHIỆM LÀM VIỆC
• 2022 - nay: ML Engineer, Công ty AI Tầm Nhìn. Huấn luyện mô hình phân loại văn bản bằng
PyTorch, triển khai bằng FastAPI và Docker.
KỸ NĂNG
Python, PyTorch, scikit-learn, pandas, SQL, FastAPI, Docker
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Top 10% cuộc thi Kaggle về phân loại văn bản.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3019, 1019, 'CV_ngoc_kieu.pdf', 'uploads/cv/mau/uv-1019.pdf', 'application/pdf', 44384, 'KIỀU BÍCH NGỌC
Cử nhân Toán - Tin mới tốt nghiệp
Email: ngoc.kieu@demo.local   |   Điện thoại: 0900001019
Địa chỉ: Ba Đình, Hà Nội   |   Năm sinh: 2003
MỤC TIÊU NGHỀ NGHIỆP
Mới tốt nghiệp, yêu thích phân tích dữ liệu, sẵn sàng học hỏi.
HỌC VẤN
Cử nhân Toán - Tin, Đại học Sư phạm Hà Nội (2021 - 2025), GPA 3.6/4.
KINH NGHIỆM LÀM VIỆC
• Thực tập 2 tháng tại phòng dữ liệu, Công ty Bảo hiểm An Tâm: làm sạch dữ liệu bằng Excel.
KỸ NĂNG
Excel, SQL cơ bản, Python cơ bản, Java cơ bản
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Khóa luận: dự báo doanh số bằng hồi quy tuyến tính.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 52 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3020, 1020, 'CV_thanh_lam.pdf', 'uploads/cv/mau/uv-1020.pdf', 'application/pdf', 43992, 'LÂM CHÍ THANH
Chuyên viên kinh doanh phần mềm B2B
Email: thanh.lam@demo.local   |   Điện thoại: 0900001020
Địa chỉ: Quận 10, Hồ Chí Minh   |   Năm sinh: 1994
MỤC TIÊU NGHỀ NGHIỆP
6 năm bán giải pháp phần mềm cho doanh nghiệp, vượt chỉ tiêu doanh số 4 năm liên tiếp.
HỌC VẤN
Cử nhân Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2012 - 2016).
KINH NGHIỆM LÀM VIỆC
• 2019 - nay: Senior Account Executive, Công ty Phần mềm ERP Phương Đông. Quản lý 80 khách
hàng doanh nghiệp, doanh số 6 tỷ đồng/năm, dùng Salesforce.
• 2016 - 2019: Nhân viên kinh doanh, Công ty Thiết bị văn phòng Hưng Thịnh.
KỸ NĂNG
Bán hàng B2B, đàm phán, thuyết trình, Salesforce, HubSpot, tiếng Anh giao tiếp
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Nhân viên kinh doanh xuất sắc năm 2022 và 2023.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 105 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3021, 1021, 'CV_oanh_ho.pdf', 'uploads/cv/mau/uv-1021.pdf', 'application/pdf', 41000, 'HỒ THỊ KIM OANH
Nhân viên kinh doanh
Email: oanh.ho@demo.local   |   Điện thoại: 0900001021
Địa chỉ: Phú Nhuận, Hồ Chí Minh   |   Năm sinh: 1999
MỤC TIÊU NGHỀ NGHIỆP
3 năm bán lẻ, muốn chuyển sang kinh doanh B2B.
HỌC VẤN
Cử nhân Marketing, Đại học Tài chính - Marketing (2017 - 2021).
KINH NGHIỆM LÀM VIỆC
• 2021 - nay: Nhân viên bán hàng, Chuỗi điện máy Gia Phát. Tư vấn khách hàng cá nhân, đạt doanh
số cao nhất cửa hàng 5 tháng.
KỸ NĂNG
Tư vấn bán hàng, chăm sóc khách hàng, giao tiếp, Excel
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Khóa học Bán hàng B2B cơ bản (2025).
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 130 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3022, 1022, 'CV_hieu_ta.pdf', 'uploads/cv/mau/uv-1022.pdf', 'application/pdf', 44982, 'TẠ VĂN HIẾU
Sales Manager
Email: hieu.ta@demo.local   |   Điện thoại: 0900001022
Địa chỉ: Bình Thạnh, Hồ Chí Minh   |   Năm sinh: 1990
MỤC TIÊU NGHỀ NGHIỆP
10 năm kinh doanh, 4 năm quản lý đội 8 người trong lĩnh vực phần mềm doanh nghiệp.
HỌC VẤN
Thạc sĩ Quản trị kinh doanh, Đại học Kinh tế TP.HCM (2015 - 2017).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: Sales Manager, Công ty Giải pháp Nhân sự Việt. Quản lý đội 8 người, doanh số đội 25
tỷ đồng/năm.
• 2014 - 2020: Trưởng nhóm kinh doanh, Công ty Phần mềm Kế toán Minh Phúc.
KỸ NĂNG
Quản lý đội kinh doanh, lập kế hoạch doanh số, đàm phán hợp đồng lớn, CRM
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Xây dựng quy trình bán hàng giúp tăng tỷ lệ chốt đơn 30%.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 118 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3023, 1023, 'CV_linh_duong.pdf', 'uploads/cv/mau/uv-1023.pdf', 'application/pdf', 44463, 'DƯƠNG KHÁNH LINH
Content Writer
Email: linh.duong@demo.local   |   Điện thoại: 0900001023
Địa chỉ: Quận 5, Hồ Chí Minh   |   Năm sinh: 2002
MỤC TIÊU NGHỀ NGHIỆP
2 năm viết nội dung blog, fanpage; hiểu SEO cơ bản.
HỌC VẤN
Cử nhân Báo chí, Đại học Khoa học Xã hội và Nhân văn TP.HCM (2020 - 2024).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Content Writer (bán thời gian), Công ty Truyền thông Mây Trắng. Viết 60 bài blog chuẩn
SEO, kịch bản video TikTok.
KỸ NĂNG
Viết nội dung, SEO cơ bản, Canva, CapCut
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Bài viết mẫu: chuỗi 10 bài về kỹ năng phỏng vấn.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 36 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3024, 1024, 'CV_nhat_chau.pdf', 'uploads/cv/mau/uv-1024.pdf', 'application/pdf', 44362, 'CHÂU MINH NHẬT
Performance Marketing Specialist
Email: nhat.chau@demo.local   |   Điện thoại: 0900001024
Địa chỉ: Đống Đa, Hà Nội   |   Năm sinh: 1998
MỤC TIÊU NGHỀ NGHIỆP
4 năm chạy quảng cáo Facebook, Google cho sản phẩm phần mềm và giáo dục.
HỌC VẤN
Cử nhân Marketing, Đại học Thương mại (2016 - 2020).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: Performance Marketing, Công ty Giáo dục Trực tuyến Tri Thức. Quản lý ngân sách 500
triệu/tháng, giảm chi phí mỗi khách hàng tiềm năng 35%.
KỸ NĂNG
Facebook Ads, Google Ads, Google Analytics 4, Looker Studio, Excel
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ Google Ads Search.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 38 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3025, 1025, 'CV_my_lai.pdf', 'uploads/cv/mau/uv-1025.pdf', 'application/pdf', 43845, 'LẠI THỊ HÀ MY
IT Recruiter
Email: my.lai@demo.local   |   Điện thoại: 0900001025
Địa chỉ: Thanh Xuân, Hà Nội   |   Năm sinh: 1997
MỤC TIÊU NGHỀ NGHIỆP
4 năm tuyển dụng IT, tuyển thành công hơn 120 vị trí kỹ sư phần mềm.
HỌC VẤN
Cử nhân Quản trị nhân lực, Đại học Lao động - Xã hội (2015 - 2019).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: IT Recruiter, Công ty Phần mềm Bình An. Tìm nguồn ứng viên qua LinkedIn, ITviec;
phỏng vấn sơ bộ, đàm phán offer.
KỸ NĂNG
Tuyển dụng IT, LinkedIn Recruiter, phỏng vấn, employer branding, Excel
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Xây dựng chương trình giới thiệu ứng viên nội bộ, đóng góp 30% số tuyển mới.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 58 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3026, 1026, 'CV_huong_quach.pdf', 'uploads/cv/mau/uv-1026.pdf', 'application/pdf', 40236, 'QUÁCH THANH HƯƠNG
Chuyên viên nhân sự
Email: huong.quach@demo.local   |   Điện thoại: 0900001026
Địa chỉ: Lê Chân, Hải Phòng   |   Năm sinh: 2001
MỤC TIÊU NGHỀ NGHIỆP
1 năm làm nhân sự tổng hợp, muốn phát triển chuyên sâu về tuyển dụng.
HỌC VẤN
Cử nhân Quản trị nhân lực, Đại học Hải Phòng (2019 - 2023).
KINH NGHIỆM LÀM VIỆC
• 2023 - nay: Nhân viên nhân sự, Công ty May mặc Hải Phòng. Đăng tin tuyển dụng, sắp xếp lịch
phỏng vấn, quản lý hồ sơ nhân viên.
KỸ NĂNG
Tuyển dụng cơ bản, hành chính nhân sự, Excel, giao tiếp
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 120 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3027, 1027, 'CV_thinh_to.pdf', 'uploads/cv/mau/uv-1027.pdf', 'application/pdf', 42868, 'TÔ VĂN THỊNH
Kế toán tổng hợp
Email: thinh.to@demo.local   |   Điện thoại: 0900001027
Địa chỉ: Hoàn Kiếm, Hà Nội   |   Năm sinh: 1992
MỤC TIÊU NGHỀ NGHIỆP
8 năm kế toán tổng hợp tại doanh nghiệp thương mại và công nghệ.
HỌC VẤN
Cử nhân Kế toán, Học viện Tài chính (2010 - 2014).
KINH NGHIỆM LÀM VIỆC
• 2018 - nay: Kế toán tổng hợp, Công ty Công nghệ Phương Bắc. Lập báo cáo tài chính, quyết toán
thuế, làm việc với kiểm toán độc lập.
• 2014 - 2018: Kế toán viên, Công ty Thương mại Hòa Bình.
KỸ NĂNG
Kế toán tổng hợp, MISA, Excel nâng cao, thuế GTGT, TNDN, TNCN
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ Kế toán trưởng.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 65 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3028, 1028, 'CV_linh_au.pdf', 'uploads/cv/mau/uv-1028.pdf', 'application/pdf', 40749, 'ÂU THỊ DIỆU LINH
Kế toán thuế
Email: linh.au@demo.local   |   Điện thoại: 0900001028
Địa chỉ: Quận 11, Hồ Chí Minh   |   Năm sinh: 2000
MỤC TIÊU NGHỀ NGHIỆP
2 năm làm kế toán thuế, muốn phát triển lên kế toán tổng hợp.
HỌC VẤN
Cử nhân Kế toán, Đại học Kinh tế TP.HCM (2018 - 2022).
KINH NGHIỆM LÀM VIỆC
• 2022 - nay: Kế toán thuế, Công ty Dịch vụ Kế toán Tín Việt. Kê khai thuế cho 15 doanh nghiệp nhỏ,
sử dụng MISA.
KỸ NĂNG
Kê khai thuế, MISA, Excel, hóa đơn điện tử
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 47 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3029, 1029, 'CV_truong_nghiem.pdf', 'uploads/cv/mau/uv-1029.pdf', 'application/pdf', 42140, 'NGHIÊM XUÂN TRƯỜNG
Nhân viên chăm sóc khách hàng
Email: truong.nghiem@demo.local   |   Điện thoại: 0900001029
Địa chỉ: Hà Đông, Hà Nội   |   Năm sinh: 1999
MỤC TIÊU NGHỀ NGHIỆP
3 năm làm tổng đài chăm sóc khách hàng ngành viễn thông.
HỌC VẤN
Cao đẳng Quản trị kinh doanh, Cao đẳng Thương mại Hà Nội (2017 - 2020).
KINH NGHIỆM LÀM VIỆC
• 2020 - nay: Tổng đài viên, Trung tâm CSKH Viễn thông Kết Nối. Xử lý 80 cuộc gọi/ngày, điểm hài
lòng khách hàng 4,7/5.
KỸ NĂNG
Chăm sóc khách hàng, xử lý khiếu nại, giao tiếp qua điện thoại
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 133 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3030, 1030, 'CV_anh_vo.pdf', 'uploads/cv/mau/uv-1030.pdf', 'application/pdf', 42080, 'VÕ THỊ NGỌC ÁNH
Sinh viên Marketing
Email: anh.vo@demo.local   |   Điện thoại: 0900001030
Địa chỉ: Ninh Kiều, Cần Thơ   |   Năm sinh: 2004
MỤC TIÊU NGHỀ NGHIỆP
Sinh viên năm 3 ngành Marketing, năng động, thích viết nội dung.
HỌC VẤN
Sinh viên năm 3 ngành Marketing, Đại học Cần Thơ.
KINH NGHIỆM LÀM VIỆC
• Cộng tác viên fanpage câu lạc bộ Truyền thông của trường (2024 - nay).
KỸ NĂNG
Viết nội dung mạng xã hội, Canva, chụp ảnh
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Giải Nhì cuộc thi Ý tưởng truyền thông sinh viên 2025.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 120 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3031, 1031, 'CV_thang_ha.pdf', 'uploads/cv/mau/uv-1031.pdf', 'application/pdf', 37637, 'HÀ ĐỨC THẮNG
Lập trình viên Java
Email: thang.ha@demo.local   |   Điện thoại: 0900001031
Địa chỉ: Bắc Từ Liêm, Hà Nội   |   Năm sinh: 1995
MỤC TIÊU NGHỀ NGHIỆP
Tài khoản bị khóa do gửi hồ sơ rác hàng loạt.
HỌC VẤN
Cử nhân Công nghệ thông tin.
KINH NGHIỆM LÀM VIỆC
• Không cung cấp.
KỸ NĂNG
Java
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 66 DAY, '15:30:00') - INTERVAL 7 HOUR)),
  (3032, 1032, 'CV_thao_luu.pdf', 'uploads/cv/mau/uv-1032.pdf', 'application/pdf', 44456, 'LƯU THỊ PHƯƠNG THẢO
Business Analyst
Email: thao.luu@demo.local   |   Điện thoại: 0900001032
Địa chỉ: Hai Bà Trưng, Hà Nội   |   Năm sinh: 1996
MỤC TIÊU NGHỀ NGHIỆP
4 năm làm BA cho dự án ngân hàng, mạnh về phân tích dữ liệu và SQL.
HỌC VẤN
Cử nhân Hệ thống thông tin quản lý, Học viện Ngân hàng (2014 - 2018).
KINH NGHIỆM LÀM VIỆC
• 2019 - nay: Business Analyst, Công ty Phần mềm Ngân hàng Thịnh Vượng. Viết tài liệu đặc tả, phân
tích dữ liệu giao dịch bằng SQL, xây dựng báo cáo Power BI.
KỸ NĂNG
Phân tích nghiệp vụ, SQL, Power BI, Excel, BPMN, Jira
DỰ ÁN, CHỨNG CHỈ, THÀNH TÍCH
• Chứng chỉ IIBA ECBA.
CV mẫu - thông tin hư cấu, chỉ dùng để trình diễn hệ thống.', NULL, (TIMESTAMP(@hom_nay - INTERVAL 61 DAY, '15:30:00') - INTERVAL 7 HOUR));

INSERT INTO tin_tuyen_dung (id_tin_tuyen_dung, id_phong_ban, id_nhan_vien_tuyen_dung, tieu_de, mo_ta, yeu_cau, quyen_loi, dia_diem, hinh_thuc_lam_viec, luong_toi_thieu, luong_toi_da, so_luong_tuyen, han_nop_ho_so, trang_thai, ngay_dang, ngay_tao, ngay_cap_nhat) VALUES
  (2001, 101, 901, 'Lập trình viên Java Backend (Spring Boot)', 'Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.', '- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.
- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.
- Biết viết unit test (JUnit, Mockito), dùng Git.
- Ưu tiên: Docker, Redis, kinh nghiệm microservice.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 20000000, 35000000, 2, (TIMESTAMP(@hom_nay - INTERVAL -25 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 41 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 40 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2002, 101, 904, 'Lập trình viên Frontend ReactJS', 'Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.', '- Tối thiểu 1 năm kinh nghiệm ReactJS.
- Nắm vững JavaScript/TypeScript, HTML, CSS.
- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).
- Ưu tiên: Next.js, viết test giao diện.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 15000000, 28000000, 2, (TIMESTAMP(@hom_nay - INTERVAL -30 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2003, 101, 904, 'Lập trình viên Mobile Flutter', 'Phát triển ứng dụng di động chấm công và nghỉ phép cho nhân viên khách hàng.', '- Tối thiểu 1 năm kinh nghiệm Flutter/Dart.
- Đã phát hành ít nhất 1 ứng dụng lên App Store hoặc Google Play.
- Hiểu về quản lý state (Bloc, Provider), gọi REST API.
- Ưu tiên: biết Kotlin hoặc Swift.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hồ Chí Minh', 'TOAN_THOI_GIAN', 18000000, 30000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -20 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2004, 101, 901, 'Kỹ sư kiểm thử phần mềm (Tester)', 'Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.', '- Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.
- Viết được test case, test plan, báo lỗi rõ ràng (Jira).
- Biết kiểm thử API bằng Postman.
- Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 12000000, 22000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -15 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 36 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2005, 101, 904, 'Kỹ sư DevOps', 'Vận hành hạ tầng cloud, xây dựng quy trình CI/CD cho các đội phát triển.', '- Tối thiểu 3 năm kinh nghiệm quản trị hệ thống Linux.
- Thành thạo Docker, có kinh nghiệm Kubernetes.
- Xây dựng pipeline CI/CD (GitLab CI, GitHub Actions hoặc Jenkins).
- Ưu tiên: AWS hoặc GCP, Terraform, giám sát với Prometheus/Grafana.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 30000000, 50000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -10 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 45 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 46 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 45 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2006, 101, 901, 'Thực tập sinh lập trình Java', 'Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.', '- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.
- Nắm vững lập trình hướng đối tượng và Java cơ bản.
- Biết SQL cơ bản.
- Ưu tiên: đã làm đồ án với Spring Boot.', '- Trợ cấp 5 triệu đồng/tháng.
- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.', 'Hà Nội', 'THUC_TAP', 5000000, 5000000, 5, (TIMESTAMP(@hom_nay - INTERVAL -30 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2007, 101, 901, 'Chuyên viên phân tích nghiệp vụ (BA)', 'Làm việc với khách hàng để thu thập yêu cầu và viết tài liệu đặc tả.', '- Tối thiểu 2 năm kinh nghiệm BA trong dự án phần mềm.
- Viết được tài liệu SRS, use case, vẽ BPMN.
- Giao tiếp tốt với khách hàng.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 18000000, 30000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -45 DAY, '23:59:00') - INTERVAL 7 HOUR), 'BAN_NHAP', NULL, (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (2008, 101, 904, 'Thiết kế UI/UX (hợp đồng 6 tháng)', 'Thiết kế lại giao diện ứng dụng web và di động theo hệ thống thiết kế mới.', '- Tối thiểu 2 năm kinh nghiệm thiết kế UI/UX sản phẩm số.
- Thành thạo Figma, biết xây dựng design system.
- Có portfolio thể hiện quy trình nghiên cứu người dùng.', '- Thù lao theo hợp đồng, thanh toán hằng tháng.
- Làm việc từ xa hoàn toàn.', 'Làm việc từ xa', 'HOP_DONG', 20000000, 30000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -20 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 36 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 35 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2009, 102, 901, 'Chuyên viên phân tích dữ liệu', 'Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.', '- Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.
- Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.
- Biết Python (pandas) để xử lý dữ liệu.
- Ưu tiên: kiến thức thống kê, A/B testing.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 15000000, 25000000, 2, (TIMESTAMP(@hom_nay - INTERVAL -22 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2010, 102, 901, 'Kỹ sư AI/Machine Learning', 'Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.', '- Tối thiểu 2 năm kinh nghiệm Python, học máy.
- Thành thạo scikit-learn, PyTorch hoặc TensorFlow.
- Có kinh nghiệm đưa mô hình lên môi trường production.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 30000000, 55000000, 1, (TIMESTAMP(@hom_nay - INTERVAL 70 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DA_DONG', (TIMESTAMP(@hom_nay - INTERVAL 110 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 111 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 70 DAY, '18:00:00') - INTERVAL 7 HOUR)),
  (2011, 103, 902, 'Nhân viên kinh doanh phần mềm B2B', 'Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.', '- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.
- Kỹ năng thuyết trình, đàm phán tốt.
- Biết sử dụng CRM (HubSpot, Salesforce...).', '- Lương cứng 12 triệu + hoa hồng không giới hạn.
- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hồ Chí Minh', 'TOAN_THOI_GIAN', 12000000, 40000000, 3, (TIMESTAMP(@hom_nay - INTERVAL -18 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 38 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 39 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 38 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2012, 103, 902, 'Trưởng nhóm kinh doanh', 'Quản lý nhóm 6 nhân viên kinh doanh, chịu trách nhiệm doanh số khu vực phía Nam.', '- Tối thiểu 5 năm kinh nghiệm kinh doanh, 2 năm quản lý nhóm.
- Có mạng lưới khách hàng doanh nghiệp.', '- Thu nhập 35-60 triệu theo doanh số.
- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hồ Chí Minh', 'TOAN_THOI_GIAN', 35000000, 60000000, 1, (TIMESTAMP(@hom_nay - INTERVAL 55 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DA_DONG', (TIMESTAMP(@hom_nay - INTERVAL 95 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 55 DAY, '18:00:00') - INTERVAL 7 HOUR)),
  (2013, 104, 902, 'Cộng tác viên viết nội dung', 'Viết bài blog, kịch bản video ngắn về chủ đề nhân sự và tuyển dụng.', '- Viết tiếng Việt mạch lạc, đúng chính tả.
- Có bài viết mẫu (blog, fanpage).
- Ưu tiên: hiểu SEO cơ bản.', '- Nhuận bút theo bài, làm việc linh hoạt 20 giờ/tuần.', 'Làm việc từ xa', 'BAN_THOI_GIAN', 5000000, 8000000, 2, (TIMESTAMP(@hom_nay - INTERVAL -25 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2014, 104, 902, 'Chuyên viên quảng cáo số', 'Lập kế hoạch và tối ưu chiến dịch quảng cáo Facebook, Google cho sản phẩm phần mềm.', '- Tối thiểu 2 năm chạy quảng cáo Facebook Ads, Google Ads.
- Quản lý ngân sách từ 200 triệu/tháng, đo lường bằng Google Analytics.
- Ưu tiên: kinh nghiệm marketing B2B.', '- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hà Nội', 'TOAN_THOI_GIAN', 15000000, 25000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -12 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 33 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 34 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 33 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2015, 105, 903, 'Chuyên viên tuyển dụng', 'Tuyển dụng nhân sự khối công nghệ và kinh doanh, xây dựng thương hiệu tuyển dụng.', '- Tối thiểu 2 năm kinh nghiệm tuyển dụng, ưu tiên tuyển dụng IT.
- Thành thạo tìm nguồn ứng viên qua LinkedIn, TopCV, ITviec.
- Kỹ năng phỏng vấn sơ bộ, đàm phán lương.', '- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hà Nội', 'TOAN_THOI_GIAN', 14000000, 22000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -20 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2016, 106, 903, 'Kế toán tổng hợp', 'Phụ trách sổ sách kế toán, báo cáo tài chính và quyết toán thuế.', '- Tốt nghiệp chuyên ngành Kế toán, Kiểm toán.
- Tối thiểu 3 năm kinh nghiệm kế toán tổng hợp.
- Thành thạo MISA, Excel; nắm vững luật thuế hiện hành.', '- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hà Nội', 'TOAN_THOI_GIAN', 15000000, 22000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -8 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 42 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 43 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 42 DAY, '08:30:00') - INTERVAL 7 HOUR)),
  (2017, 106, 903, 'Chuyên viên kiểm toán nội bộ', 'Đánh giá quy trình kiểm soát nội bộ và tuân thủ.', '- Tối thiểu 3 năm kinh nghiệm kiểm toán (ưu tiên Big4).
- Có chứng chỉ ACCA hoặc CPA là lợi thế.', '- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hà Nội', 'TOAN_THOI_GIAN', 20000000, 32000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -60 DAY, '23:59:00') - INTERVAL 7 HOUR), 'BAN_NHAP', NULL, (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '15:00:00') - INTERVAL 7 HOUR)),
  (2018, 107, 905, 'Nhân viên chăm sóc khách hàng', 'Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.', '- Giọng nói rõ ràng, kiên nhẫn.
- Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.', '- Lương 9-12 triệu, phụ cấp ca tối.
- Lương tháng 13, xét tăng lương 2 lần/năm.
- Đóng bảo hiểm đầy đủ theo lương thực tế.
- Du lịch công ty hằng năm, môi trường trẻ.', 'Hà Nội', 'TOAN_THOI_GIAN', 9000000, 12000000, 2, (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DA_DONG', (TIMESTAMP(@hom_nay - INTERVAL 120 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 121 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '18:00:00') - INTERVAL 7 HOUR)),
  (2019, 102, 901, 'Kỹ sư dữ liệu (Data Engineer)', 'Xây dựng kho dữ liệu và các luồng ETL phục vụ báo cáo, phân tích.', '- Tối thiểu 1 năm kinh nghiệm xây dựng ETL hoặc kho dữ liệu.
- Thành thạo SQL và Python.
- Ưu tiên: Airflow, Spark, dịch vụ dữ liệu trên cloud.', '- Lương tháng 13, thưởng hiệu quả theo quý.
- Bảo hiểm sức khỏe cho nhân viên và người thân.
- Làm việc linh hoạt, 2 ngày/tuần từ xa.
- Ngân sách học tập 10 triệu đồng/năm.', 'Hà Nội', 'TOAN_THOI_GIAN', 20000000, 35000000, 1, (TIMESTAMP(@hom_nay - INTERVAL -40 DAY, '23:59:00') - INTERVAL 7 HOUR), 'DANG_MO', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '08:30:00') - INTERVAL 7 HOUR));

INSERT INTO ho_so_ung_tuyen (id_ho_so_ung_tuyen, id_tin_tuyen_dung, id_ung_vien, id_cv, thu_gioi_thieu, ban_chup_tin_tuyen_dung, trang_thai, ngay_nop, ngay_cap_nhat) VALUES
  (4001, 2001, 1001, 3001, 'Kính gửi Phòng Nhân sự, tôi là Nguyễn Hoàng Nam, Senior Java Backend Developer. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '11:37:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4002, 2001, 1002, 3002, 'Kính gửi Phòng Nhân sự, tôi là Trần Minh Khoa, Java Developer. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DE_NGHI_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '17:21:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (4003, 2010, 1002, 3002, 'Kính gửi Phòng Nhân sự, tôi là Trần Minh Khoa, Java Developer. Tôi rất quan tâm đến vị trí Kỹ sư AI/Machine Learning và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư AI/Machine Learning","moTa":"Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Python, học máy.\\n- Thành thạo scikit-learn, PyTorch hoặc TensorFlow.\\n- Có kinh nghiệm đưa mô hình lên môi trường production.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 75 DAY, '18:21:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4004, 2001, 1003, 3003, NULL, '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '18:53:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4005, 2002, 1003, 3003, 'Kính gửi Phòng Nhân sự, tôi là Lê Thị Thu Trang, Backend Developer (Java). Tôi rất quan tâm đến vị trí Lập trình viên Frontend ReactJS và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Frontend ReactJS","moTa":"Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm ReactJS.\\n- Nắm vững JavaScript/TypeScript, HTML, CSS.\\n- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).\\n- Ưu tiên: Next.js, viết test giao diện.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '09:01:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '09:01:00') - INTERVAL 7 HOUR)),
  (4006, 2001, 1004, 3004, 'Kính gửi Phòng Nhân sự, tôi là Phạm Đức Anh, Lập trình viên Java mới tốt nghiệp. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '14:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (4007, 2004, 1004, 3004, 'Kính gửi Phòng Nhân sự, tôi là Phạm Đức Anh, Lập trình viên Java mới tốt nghiệp. Tôi rất quan tâm đến vị trí Kỹ sư kiểm thử phần mềm (Tester) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư kiểm thử phần mềm (Tester)","moTa":"Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.\\n- Viết được test case, test plan, báo lỗi rõ ràng (Jira).\\n- Biết kiểm thử API bằng Postman.\\n- Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'SANG_LOC', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '15:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (4008, 2006, 1004, 3004, NULL, '{"tieuDe":"Thực tập sinh lập trình Java","moTa":"Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.","yeuCau":"- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.\\n- Nắm vững lập trình hướng đối tượng và Java cơ bản.\\n- Biết SQL cơ bản.\\n- Ưu tiên: đã làm đồ án với Spring Boot.","quyenLoi":"- Trợ cấp 5 triệu đồng/tháng.\\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.","diaDiem":"Hà Nội","soLuongTuyen":5}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '16:17:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4009, 2006, 1005, 3005, 'Kính gửi Phòng Nhân sự, tôi là Đỗ Ngọc Hân, Sinh viên năm 4 ngành Công nghệ thông tin. Tôi rất quan tâm đến vị trí Thực tập sinh lập trình Java và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thực tập sinh lập trình Java","moTa":"Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.","yeuCau":"- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.\\n- Nắm vững lập trình hướng đối tượng và Java cơ bản.\\n- Biết SQL cơ bản.\\n- Ưu tiên: đã làm đồ án với Spring Boot.","quyenLoi":"- Trợ cấp 5 triệu đồng/tháng.\\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.","diaDiem":"Hà Nội","soLuongTuyen":5}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '19:25:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4010, 2001, 1005, 3005, 'Kính gửi Phòng Nhân sự, tôi là Đỗ Ngọc Hân, Sinh viên năm 4 ngành Công nghệ thông tin. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '10:01:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '20:30:00') - INTERVAL 7 HOUR)),
  (4011, 2001, 1006, 3006, 'Kính gửi Phòng Nhân sự, tôi là Bùi Quang Vinh, PHP Developer chuyển hướng Java. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 32 DAY, '13:09:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (4012, 2005, 1006, 3006, NULL, '{"tieuDe":"Kỹ sư DevOps","moTa":"Vận hành hạ tầng cloud, xây dựng quy trình CI/CD cho các đội phát triển.","yeuCau":"- Tối thiểu 3 năm kinh nghiệm quản trị hệ thống Linux.\\n- Thành thạo Docker, có kinh nghiệm Kubernetes.\\n- Xây dựng pipeline CI/CD (GitLab CI, GitHub Actions hoặc Jenkins).\\n- Ưu tiên: AWS hoặc GCP, Terraform, giám sát với Prometheus/Grafana.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '13:41:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '13:41:00') - INTERVAL 7 HOUR)),
  (4013, 2002, 1007, 3007, 'Kính gửi Phòng Nhân sự, tôi là Vũ Thị Hồng Nhung, Frontend Developer (ReactJS). Tôi rất quan tâm đến vị trí Lập trình viên Frontend ReactJS và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Frontend ReactJS","moTa":"Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm ReactJS.\\n- Nắm vững JavaScript/TypeScript, HTML, CSS.\\n- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).\\n- Ưu tiên: Next.js, viết test giao diện.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '16:49:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4014, 2008, 1007, 3007, 'Kính gửi Phòng Nhân sự, tôi là Vũ Thị Hồng Nhung, Frontend Developer (ReactJS). Tôi rất quan tâm đến vị trí Thiết kế UI/UX (hợp đồng 6 tháng) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thiết kế UI/UX (hợp đồng 6 tháng)","moTa":"Thiết kế lại giao diện ứng dụng web và di động theo hệ thống thiết kế mới.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm thiết kế UI/UX sản phẩm số.\\n- Thành thạo Figma, biết xây dựng design system.\\n- Có portfolio thể hiện quy trình nghiên cứu người dùng.","quyenLoi":"- Thù lao theo hợp đồng, thanh toán hằng tháng.\\n- Làm việc từ xa hoàn toàn.","diaDiem":"Làm việc từ xa","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '20:25:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '20:25:00') - INTERVAL 7 HOUR)),
  (4015, 2002, 1008, 3008, 'Kính gửi Phòng Nhân sự, tôi là Ngô Gia Bảo, Frontend Developer. Tôi rất quan tâm đến vị trí Lập trình viên Frontend ReactJS và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Frontend ReactJS","moTa":"Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm ReactJS.\\n- Nắm vững JavaScript/TypeScript, HTML, CSS.\\n- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).\\n- Ưu tiên: Next.js, viết test giao diện.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'SANG_LOC', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '10:33:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (4016, 2003, 1008, 3008, NULL, '{"tieuDe":"Lập trình viên Mobile Flutter","moTa":"Phát triển ứng dụng di động chấm công và nghỉ phép cho nhân viên khách hàng.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm Flutter/Dart.\\n- Đã phát hành ít nhất 1 ứng dụng lên App Store hoặc Google Play.\\n- Hiểu về quản lý state (Bloc, Provider), gọi REST API.\\n- Ưu tiên: biết Kotlin hoặc Swift.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '18:54:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '18:54:00') - INTERVAL 7 HOUR)),
  (4017, 2003, 1009, 3009, 'Kính gửi Phòng Nhân sự, tôi là Đặng Thảo Vy, Mobile Developer (Flutter). Tôi rất quan tâm đến vị trí Lập trình viên Mobile Flutter và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Mobile Flutter","moTa":"Phát triển ứng dụng di động chấm công và nghỉ phép cho nhân viên khách hàng.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm Flutter/Dart.\\n- Đã phát hành ít nhất 1 ứng dụng lên App Store hoặc Google Play.\\n- Hiểu về quản lý state (Bloc, Provider), gọi REST API.\\n- Ưu tiên: biết Kotlin hoặc Swift.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:02:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4018, 2002, 1009, 3009, 'Kính gửi Phòng Nhân sự, tôi là Đặng Thảo Vy, Mobile Developer (Flutter). Tôi rất quan tâm đến vị trí Lập trình viên Frontend ReactJS và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Frontend ReactJS","moTa":"Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm ReactJS.\\n- Nắm vững JavaScript/TypeScript, HTML, CSS.\\n- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).\\n- Ưu tiên: Next.js, viết test giao diện.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '14:46:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (4019, 2003, 1010, 3010, 'Kính gửi Phòng Nhân sự, tôi là Hoàng Văn Long, Android Developer (Kotlin). Tôi rất quan tâm đến vị trí Lập trình viên Mobile Flutter và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Mobile Flutter","moTa":"Phát triển ứng dụng di động chấm công và nghỉ phép cho nhân viên khách hàng.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm Flutter/Dart.\\n- Đã phát hành ít nhất 1 ứng dụng lên App Store hoặc Google Play.\\n- Hiểu về quản lý state (Bloc, Provider), gọi REST API.\\n- Ưu tiên: biết Kotlin hoặc Swift.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '17:54:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4020, 2001, 1010, 3010, NULL, '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'SANG_LOC', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '16:18:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (4021, 2004, 1011, 3011, 'Kính gửi Phòng Nhân sự, tôi là Phan Thị Mai, QA Engineer. Tôi rất quan tâm đến vị trí Kỹ sư kiểm thử phần mềm (Tester) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư kiểm thử phần mềm (Tester)","moTa":"Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.\\n- Viết được test case, test plan, báo lỗi rõ ràng (Jira).\\n- Biết kiểm thử API bằng Postman.\\n- Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '19:26:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4022, 2004, 1012, 3012, 'Kính gửi Phòng Nhân sự, tôi là Trịnh Văn Tùng, Tester. Tôi rất quan tâm đến vị trí Kỹ sư kiểm thử phần mềm (Tester) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư kiểm thử phần mềm (Tester)","moTa":"Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.\\n- Viết được test case, test plan, báo lỗi rõ ràng (Jira).\\n- Biết kiểm thử API bằng Postman.\\n- Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '12:10:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4023, 2006, 1012, 3012, 'Kính gửi Phòng Nhân sự, tôi là Trịnh Văn Tùng, Tester. Tôi rất quan tâm đến vị trí Thực tập sinh lập trình Java và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thực tập sinh lập trình Java","moTa":"Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.","yeuCau":"- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.\\n- Nắm vững lập trình hướng đối tượng và Java cơ bản.\\n- Biết SQL cơ bản.\\n- Ưu tiên: đã làm đồ án với Spring Boot.","quyenLoi":"- Trợ cấp 5 triệu đồng/tháng.\\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.","diaDiem":"Hà Nội","soLuongTuyen":5}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '15:18:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '20:00:00') - INTERVAL 7 HOUR)),
  (4024, 2005, 1013, 3013, NULL, '{"tieuDe":"Kỹ sư DevOps","moTa":"Vận hành hạ tầng cloud, xây dựng quy trình CI/CD cho các đội phát triển.","yeuCau":"- Tối thiểu 3 năm kinh nghiệm quản trị hệ thống Linux.\\n- Thành thạo Docker, có kinh nghiệm Kubernetes.\\n- Xây dựng pipeline CI/CD (GitLab CI, GitHub Actions hoặc Jenkins).\\n- Ưu tiên: AWS hoặc GCP, Terraform, giám sát với Prometheus/Grafana.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DE_NGHI_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '13:42:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (4025, 2010, 1013, 3013, 'Kính gửi Phòng Nhân sự, tôi là Lý Minh Tuấn, DevOps Engineer. Tôi rất quan tâm đến vị trí Kỹ sư AI/Machine Learning và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư AI/Machine Learning","moTa":"Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Python, học máy.\\n- Thành thạo scikit-learn, PyTorch hoặc TensorFlow.\\n- Có kinh nghiệm đưa mô hình lên môi trường production.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 78 DAY, '16:50:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 75 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (4026, 2005, 1014, 3014, 'Kính gửi Phòng Nhân sự, tôi là Mai Anh Dũng, System Administrator. Tôi rất quan tâm đến vị trí Kỹ sư DevOps và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư DevOps","moTa":"Vận hành hạ tầng cloud, xây dựng quy trình CI/CD cho các đội phát triển.","yeuCau":"- Tối thiểu 3 năm kinh nghiệm quản trị hệ thống Linux.\\n- Thành thạo Docker, có kinh nghiệm Kubernetes.\\n- Xây dựng pipeline CI/CD (GitLab CI, GitHub Actions hoặc Jenkins).\\n- Ưu tiên: AWS hoặc GCP, Terraform, giám sát với Prometheus/Grafana.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '09:34:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4027, 2008, 1015, 3015, 'Kính gửi Phòng Nhân sự, tôi là Cao Thị Yến, UI/UX Designer. Tôi rất quan tâm đến vị trí Thiết kế UI/UX (hợp đồng 6 tháng) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thiết kế UI/UX (hợp đồng 6 tháng)","moTa":"Thiết kế lại giao diện ứng dụng web và di động theo hệ thống thiết kế mới.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm thiết kế UI/UX sản phẩm số.\\n- Thành thạo Figma, biết xây dựng design system.\\n- Có portfolio thể hiện quy trình nghiên cứu người dùng.","quyenLoi":"- Thù lao theo hợp đồng, thanh toán hằng tháng.\\n- Làm việc từ xa hoàn toàn.","diaDiem":"Làm việc từ xa","soLuongTuyen":1}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '12:42:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4028, 2008, 1016, 3016, NULL, '{"tieuDe":"Thiết kế UI/UX (hợp đồng 6 tháng)","moTa":"Thiết kế lại giao diện ứng dụng web và di động theo hệ thống thiết kế mới.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm thiết kế UI/UX sản phẩm số.\\n- Thành thạo Figma, biết xây dựng design system.\\n- Có portfolio thể hiện quy trình nghiên cứu người dùng.","quyenLoi":"- Thù lao theo hợp đồng, thanh toán hằng tháng.\\n- Làm việc từ xa hoàn toàn.","diaDiem":"Làm việc từ xa","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '11:05:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4029, 2002, 1016, 3016, 'Kính gửi Phòng Nhân sự, tôi là Đinh Quốc Việt, Graphic Designer. Tôi rất quan tâm đến vị trí Lập trình viên Frontend ReactJS và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Frontend ReactJS","moTa":"Xây dựng giao diện web cho các sản phẩm SaaS, phối hợp với đội thiết kế và backend.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm ReactJS.\\n- Nắm vững JavaScript/TypeScript, HTML, CSS.\\n- Có kinh nghiệm gọi REST API, quản lý state (Redux, Zustand...).\\n- Ưu tiên: Next.js, viết test giao diện.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '14:13:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4030, 2013, 1016, 3016, 'Kính gửi Phòng Nhân sự, tôi là Đinh Quốc Việt, Graphic Designer. Tôi rất quan tâm đến vị trí Cộng tác viên viết nội dung và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Cộng tác viên viết nội dung","moTa":"Viết bài blog, kịch bản video ngắn về chủ đề nhân sự và tuyển dụng.","yeuCau":"- Viết tiếng Việt mạch lạc, đúng chính tả.\\n- Có bài viết mẫu (blog, fanpage).\\n- Ưu tiên: hiểu SEO cơ bản.","quyenLoi":"- Nhuận bút theo bài, làm việc linh hoạt 20 giờ/tuần.","diaDiem":"Làm việc từ xa","soLuongTuyen":2}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '19:58:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '19:58:00') - INTERVAL 7 HOUR)),
  (4031, 2009, 1017, 3017, 'Kính gửi Phòng Nhân sự, tôi là Nguyễn Thị Lan Phương, Data Analyst. Tôi rất quan tâm đến vị trí Chuyên viên phân tích dữ liệu và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên phân tích dữ liệu","moTa":"Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.\\n- Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.\\n- Biết Python (pandas) để xử lý dữ liệu.\\n- Ưu tiên: kiến thức thống kê, A/B testing.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '20:58:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4032, 2010, 1017, 3017, NULL, '{"tieuDe":"Kỹ sư AI/Machine Learning","moTa":"Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Python, học máy.\\n- Thành thạo scikit-learn, PyTorch hoặc TensorFlow.\\n- Có kinh nghiệm đưa mô hình lên môi trường production.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 99 DAY, '13:41:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (4033, 2010, 1018, 3018, 'Kính gửi Phòng Nhân sự, tôi là Trương Hải Đăng, Machine Learning Engineer. Tôi rất quan tâm đến vị trí Kỹ sư AI/Machine Learning và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư AI/Machine Learning","moTa":"Nghiên cứu và triển khai mô hình học máy cho tính năng gợi ý ứng viên.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Python, học máy.\\n- Thành thạo scikit-learn, PyTorch hoặc TensorFlow.\\n- Có kinh nghiệm đưa mô hình lên môi trường production.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 73 DAY, '14:41:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 59 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4034, 2009, 1018, 3018, 'Kính gửi Phòng Nhân sự, tôi là Trương Hải Đăng, Machine Learning Engineer. Tôi rất quan tâm đến vị trí Chuyên viên phân tích dữ liệu và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên phân tích dữ liệu","moTa":"Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.\\n- Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.\\n- Biết Python (pandas) để xử lý dữ liệu.\\n- Ưu tiên: kiến thức thống kê, A/B testing.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '20:25:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4035, 2001, 1018, 3018, 'Kính gửi Phòng Nhân sự, tôi là Trương Hải Đăng, Machine Learning Engineer. Tôi rất quan tâm đến vị trí Lập trình viên Java Backend (Spring Boot) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Lập trình viên Java Backend (Spring Boot)","moTa":"Phát triển và bảo trì các dịch vụ backend cho hệ thống quản lý nhân sự và tuyển dụng phục vụ hơn 200 doanh nghiệp. Tham gia thiết kế API, tối ưu truy vấn và review code.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm Java, Spring Boot.\\n- Thành thạo REST API, JPA/Hibernate, MySQL hoặc PostgreSQL.\\n- Biết viết unit test (JUnit, Mockito), dùng Git.\\n- Ưu tiên: Docker, Redis, kinh nghiệm microservice.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '10:33:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4036, 2019, 1018, 3018, NULL, '{"tieuDe":"Kỹ sư dữ liệu (Data Engineer)","moTa":"Xây dựng kho dữ liệu và các luồng ETL phục vụ báo cáo, phân tích.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm xây dựng ETL hoặc kho dữ liệu.\\n- Thành thạo SQL và Python.\\n- Ưu tiên: Airflow, Spark, dịch vụ dữ liệu trên cloud.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '08:57:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '08:57:00') - INTERVAL 7 HOUR)),
  (4037, 2009, 1019, 3019, 'Kính gửi Phòng Nhân sự, tôi là Kiều Bích Ngọc, Cử nhân Toán - Tin mới tốt nghiệp. Tôi rất quan tâm đến vị trí Chuyên viên phân tích dữ liệu và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên phân tích dữ liệu","moTa":"Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.\\n- Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.\\n- Biết Python (pandas) để xử lý dữ liệu.\\n- Ưu tiên: kiến thức thống kê, A/B testing.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'SANG_LOC', (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '12:05:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (4038, 2004, 1019, 3019, 'Kính gửi Phòng Nhân sự, tôi là Kiều Bích Ngọc, Cử nhân Toán - Tin mới tốt nghiệp. Tôi rất quan tâm đến vị trí Kỹ sư kiểm thử phần mềm (Tester) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư kiểm thử phần mềm (Tester)","moTa":"Đảm bảo chất lượng sản phẩm qua kiểm thử thủ công và tự động.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm kiểm thử phần mềm.\\n- Viết được test case, test plan, báo lỗi rõ ràng (Jira).\\n- Biết kiểm thử API bằng Postman.\\n- Ưu tiên: kiểm thử tự động với Selenium hoặc Cypress, chứng chỉ ISTQB.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '17:49:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (4039, 2006, 1019, 3019, 'Kính gửi Phòng Nhân sự, tôi là Kiều Bích Ngọc, Cử nhân Toán - Tin mới tốt nghiệp. Tôi rất quan tâm đến vị trí Thực tập sinh lập trình Java và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thực tập sinh lập trình Java","moTa":"Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.","yeuCau":"- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.\\n- Nắm vững lập trình hướng đối tượng và Java cơ bản.\\n- Biết SQL cơ bản.\\n- Ưu tiên: đã làm đồ án với Spring Boot.","quyenLoi":"- Trợ cấp 5 triệu đồng/tháng.\\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.","diaDiem":"Hà Nội","soLuongTuyen":5}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '20:57:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '20:57:00') - INTERVAL 7 HOUR)),
  (4040, 2011, 1020, 3020, NULL, '{"tieuDe":"Nhân viên kinh doanh phần mềm B2B","moTa":"Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.\\n- Kỹ năng thuyết trình, đàm phán tốt.\\n- Biết sử dụng CRM (HubSpot, Salesforce...).","quyenLoi":"- Lương cứng 12 triệu + hoa hồng không giới hạn.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":3}', 'DE_NGHI_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '19:21:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (4041, 2012, 1020, 3020, 'Kính gửi Phòng Nhân sự, tôi là Lâm Chí Thanh, Chuyên viên kinh doanh phần mềm B2B. Tôi rất quan tâm đến vị trí Trưởng nhóm kinh doanh và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Trưởng nhóm kinh doanh","moTa":"Quản lý nhóm 6 nhân viên kinh doanh, chịu trách nhiệm doanh số khu vực phía Nam.","yeuCau":"- Tối thiểu 5 năm kinh nghiệm kinh doanh, 2 năm quản lý nhóm.\\n- Có mạng lưới khách hàng doanh nghiệp.","quyenLoi":"- Thu nhập 35-60 triệu theo doanh số.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '09:29:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (4042, 2011, 1021, 3021, 'Kính gửi Phòng Nhân sự, tôi là Hồ Thị Kim Oanh, Nhân viên kinh doanh. Tôi rất quan tâm đến vị trí Nhân viên kinh doanh phần mềm B2B và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên kinh doanh phần mềm B2B","moTa":"Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.\\n- Kỹ năng thuyết trình, đàm phán tốt.\\n- Biết sử dụng CRM (HubSpot, Salesforce...).","quyenLoi":"- Lương cứng 12 triệu + hoa hồng không giới hạn.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":3}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '15:13:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4043, 2012, 1021, 3021, 'Kính gửi Phòng Nhân sự, tôi là Hồ Thị Kim Oanh, Nhân viên kinh doanh. Tôi rất quan tâm đến vị trí Trưởng nhóm kinh doanh và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Trưởng nhóm kinh doanh","moTa":"Quản lý nhóm 6 nhân viên kinh doanh, chịu trách nhiệm doanh số khu vực phía Nam.","yeuCau":"- Tối thiểu 5 năm kinh nghiệm kinh doanh, 2 năm quản lý nhóm.\\n- Có mạng lưới khách hàng doanh nghiệp.","quyenLoi":"- Thu nhập 35-60 triệu theo doanh số.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 94 DAY, '18:21:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4044, 2018, 1021, 3021, NULL, '{"tieuDe":"Nhân viên chăm sóc khách hàng","moTa":"Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.","yeuCau":"- Giọng nói rõ ràng, kiên nhẫn.\\n- Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.","quyenLoi":"- Lương 9-12 triệu, phụ cấp ca tối.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 104 DAY, '16:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 101 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (4045, 2012, 1022, 3022, 'Kính gửi Phòng Nhân sự, tôi là Tạ Văn Hiếu, Sales Manager. Tôi rất quan tâm đến vị trí Trưởng nhóm kinh doanh và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Trưởng nhóm kinh doanh","moTa":"Quản lý nhóm 6 nhân viên kinh doanh, chịu trách nhiệm doanh số khu vực phía Nam.","yeuCau":"- Tối thiểu 5 năm kinh nghiệm kinh doanh, 2 năm quản lý nhóm.\\n- Có mạng lưới khách hàng doanh nghiệp.","quyenLoi":"- Thu nhập 35-60 triệu theo doanh số.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":1}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '19:52:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 77 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4046, 2011, 1022, 3022, 'Kính gửi Phòng Nhân sự, tôi là Tạ Văn Hiếu, Sales Manager. Tôi rất quan tâm đến vị trí Nhân viên kinh doanh phần mềm B2B và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên kinh doanh phần mềm B2B","moTa":"Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.\\n- Kỹ năng thuyết trình, đàm phán tốt.\\n- Biết sử dụng CRM (HubSpot, Salesforce...).","quyenLoi":"- Lương cứng 12 triệu + hoa hồng không giới hạn.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":3}', 'SANG_LOC', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '12:37:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (4047, 2013, 1023, 3023, 'Kính gửi Phòng Nhân sự, tôi là Dương Khánh Linh, Content Writer. Tôi rất quan tâm đến vị trí Cộng tác viên viết nội dung và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Cộng tác viên viết nội dung","moTa":"Viết bài blog, kịch bản video ngắn về chủ đề nhân sự và tuyển dụng.","yeuCau":"- Viết tiếng Việt mạch lạc, đúng chính tả.\\n- Có bài viết mẫu (blog, fanpage).\\n- Ưu tiên: hiểu SEO cơ bản.","quyenLoi":"- Nhuận bút theo bài, làm việc linh hoạt 20 giờ/tuần.","diaDiem":"Làm việc từ xa","soLuongTuyen":2}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '15:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4048, 2014, 1023, 3023, NULL, '{"tieuDe":"Chuyên viên quảng cáo số","moTa":"Lập kế hoạch và tối ưu chiến dịch quảng cáo Facebook, Google cho sản phẩm phần mềm.","yeuCau":"- Tối thiểu 2 năm chạy quảng cáo Facebook Ads, Google Ads.\\n- Quản lý ngân sách từ 200 triệu/tháng, đo lường bằng Google Analytics.\\n- Ưu tiên: kinh nghiệm marketing B2B.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '11:05:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (4049, 2011, 1023, 3023, 'Kính gửi Phòng Nhân sự, tôi là Dương Khánh Linh, Content Writer. Tôi rất quan tâm đến vị trí Nhân viên kinh doanh phần mềm B2B và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên kinh doanh phần mềm B2B","moTa":"Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.\\n- Kỹ năng thuyết trình, đàm phán tốt.\\n- Biết sử dụng CRM (HubSpot, Salesforce...).","quyenLoi":"- Lương cứng 12 triệu + hoa hồng không giới hạn.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":3}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '14:13:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '14:13:00') - INTERVAL 7 HOUR)),
  (4050, 2014, 1024, 3024, 'Kính gửi Phòng Nhân sự, tôi là Châu Minh Nhật, Performance Marketing Specialist. Tôi rất quan tâm đến vị trí Chuyên viên quảng cáo số và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên quảng cáo số","moTa":"Lập kế hoạch và tối ưu chiến dịch quảng cáo Facebook, Google cho sản phẩm phần mềm.","yeuCau":"- Tối thiểu 2 năm chạy quảng cáo Facebook Ads, Google Ads.\\n- Quản lý ngân sách từ 200 triệu/tháng, đo lường bằng Google Analytics.\\n- Ưu tiên: kinh nghiệm marketing B2B.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '17:49:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4051, 2015, 1025, 3025, 'Kính gửi Phòng Nhân sự, tôi là Lại Thị Hà My, IT Recruiter. Tôi rất quan tâm đến vị trí Chuyên viên tuyển dụng và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên tuyển dụng","moTa":"Tuyển dụng nhân sự khối công nghệ và kinh doanh, xây dựng thương hiệu tuyển dụng.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm tuyển dụng, ưu tiên tuyển dụng IT.\\n- Thành thạo tìm nguồn ứng viên qua LinkedIn, TopCV, ITviec.\\n- Kỹ năng phỏng vấn sơ bộ, đàm phán lương.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DE_NGHI_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 28 DAY, '20:57:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (4052, 2015, 1026, 3026, NULL, '{"tieuDe":"Chuyên viên tuyển dụng","moTa":"Tuyển dụng nhân sự khối công nghệ và kinh doanh, xây dựng thương hiệu tuyển dụng.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm tuyển dụng, ưu tiên tuyển dụng IT.\\n- Thành thạo tìm nguồn ứng viên qua LinkedIn, TopCV, ITviec.\\n- Kỹ năng phỏng vấn sơ bộ, đàm phán lương.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '08:29:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4053, 2016, 1026, 3026, 'Kính gửi Phòng Nhân sự, tôi là Quách Thanh Hương, Chuyên viên nhân sự. Tôi rất quan tâm đến vị trí Kế toán tổng hợp và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kế toán tổng hợp","moTa":"Phụ trách sổ sách kế toán, báo cáo tài chính và quyết toán thuế.","yeuCau":"- Tốt nghiệp chuyên ngành Kế toán, Kiểm toán.\\n- Tối thiểu 3 năm kinh nghiệm kế toán tổng hợp.\\n- Thành thạo MISA, Excel; nắm vững luật thuế hiện hành.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '09:29:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4054, 2018, 1026, 3026, 'Kính gửi Phòng Nhân sự, tôi là Quách Thanh Hương, Chuyên viên nhân sự. Tôi rất quan tâm đến vị trí Nhân viên chăm sóc khách hàng và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên chăm sóc khách hàng","moTa":"Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.","yeuCau":"- Giọng nói rõ ràng, kiên nhẫn.\\n- Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.","quyenLoi":"- Lương 9-12 triệu, phụ cấp ca tối.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 89 DAY, '15:13:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 86 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4055, 2016, 1027, 3027, 'Kính gửi Phòng Nhân sự, tôi là Tô Văn Thịnh, Kế toán tổng hợp. Tôi rất quan tâm đến vị trí Kế toán tổng hợp và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kế toán tổng hợp","moTa":"Phụ trách sổ sách kế toán, báo cáo tài chính và quyết toán thuế.","yeuCau":"- Tốt nghiệp chuyên ngành Kế toán, Kiểm toán.\\n- Tối thiểu 3 năm kinh nghiệm kế toán tổng hợp.\\n- Thành thạo MISA, Excel; nắm vững luật thuế hiện hành.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'TRUNG_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 33 DAY, '18:21:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (4056, 2016, 1028, 3028, NULL, '{"tieuDe":"Kế toán tổng hợp","moTa":"Phụ trách sổ sách kế toán, báo cáo tài chính và quyết toán thuế.","yeuCau":"- Tốt nghiệp chuyên ngành Kế toán, Kiểm toán.\\n- Tối thiểu 3 năm kinh nghiệm kế toán tổng hợp.\\n- Thành thạo MISA, Excel; nắm vững luật thuế hiện hành.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '18:53:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4057, 2018, 1029, 3029, 'Kính gửi Phòng Nhân sự, tôi là Nghiêm Xuân Trường, Nhân viên chăm sóc khách hàng. Tôi rất quan tâm đến vị trí Nhân viên chăm sóc khách hàng và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên chăm sóc khách hàng","moTa":"Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.","yeuCau":"- Giọng nói rõ ràng, kiên nhẫn.\\n- Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.","quyenLoi":"- Lương 9-12 triệu, phụ cấp ca tối.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 99 DAY, '19:53:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (4058, 2011, 1029, 3029, 'Kính gửi Phòng Nhân sự, tôi là Nghiêm Xuân Trường, Nhân viên chăm sóc khách hàng. Tôi rất quan tâm đến vị trí Nhân viên kinh doanh phần mềm B2B và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên kinh doanh phần mềm B2B","moTa":"Tìm kiếm và chăm sóc khách hàng doanh nghiệp sử dụng phần mềm quản trị nhân sự.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm bán hàng B2B, ưu tiên lĩnh vực phần mềm.\\n- Kỹ năng thuyết trình, đàm phán tốt.\\n- Biết sử dụng CRM (HubSpot, Salesforce...).","quyenLoi":"- Lương cứng 12 triệu + hoa hồng không giới hạn.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hồ Chí Minh","soLuongTuyen":3}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '12:37:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (4059, 2015, 1029, 3029, 'Kính gửi Phòng Nhân sự, tôi là Nghiêm Xuân Trường, Nhân viên chăm sóc khách hàng. Tôi rất quan tâm đến vị trí Chuyên viên tuyển dụng và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên tuyển dụng","moTa":"Tuyển dụng nhân sự khối công nghệ và kinh doanh, xây dựng thương hiệu tuyển dụng.","yeuCau":"- Tối thiểu 2 năm kinh nghiệm tuyển dụng, ưu tiên tuyển dụng IT.\\n- Thành thạo tìm nguồn ứng viên qua LinkedIn, TopCV, ITviec.\\n- Kỹ năng phỏng vấn sơ bộ, đàm phán lương.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_RUT', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '15:45:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (4060, 2013, 1030, 3030, NULL, '{"tieuDe":"Cộng tác viên viết nội dung","moTa":"Viết bài blog, kịch bản video ngắn về chủ đề nhân sự và tuyển dụng.","yeuCau":"- Viết tiếng Việt mạch lạc, đúng chính tả.\\n- Có bài viết mẫu (blog, fanpage).\\n- Ưu tiên: hiểu SEO cơ bản.","quyenLoi":"- Nhuận bút theo bài, làm việc linh hoạt 20 giờ/tuần.","diaDiem":"Làm việc từ xa","soLuongTuyen":2}', 'PHONG_VAN', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '16:17:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (4061, 2014, 1030, 3030, 'Kính gửi Phòng Nhân sự, tôi là Võ Thị Ngọc Ánh, Sinh viên Marketing. Tôi rất quan tâm đến vị trí Chuyên viên quảng cáo số và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Chuyên viên quảng cáo số","moTa":"Lập kế hoạch và tối ưu chiến dịch quảng cáo Facebook, Google cho sản phẩm phần mềm.","yeuCau":"- Tối thiểu 2 năm chạy quảng cáo Facebook Ads, Google Ads.\\n- Quản lý ngân sách từ 200 triệu/tháng, đo lường bằng Google Analytics.\\n- Ưu tiên: kinh nghiệm marketing B2B.","quyenLoi":"- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '17:17:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '17:17:00') - INTERVAL 7 HOUR)),
  (4062, 2006, 1030, 3030, 'Kính gửi Phòng Nhân sự, tôi là Võ Thị Ngọc Ánh, Sinh viên Marketing. Tôi rất quan tâm đến vị trí Thực tập sinh lập trình Java và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Thực tập sinh lập trình Java","moTa":"Chương trình thực tập 3 tháng, có người hướng dẫn, cơ hội trở thành nhân viên chính thức.","yeuCau":"- Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp ngành CNTT.\\n- Nắm vững lập trình hướng đối tượng và Java cơ bản.\\n- Biết SQL cơ bản.\\n- Ưu tiên: đã làm đồ án với Spring Boot.","quyenLoi":"- Trợ cấp 5 triệu đồng/tháng.\\n- Được đào tạo bài bản, xét tuyển chính thức sau thực tập.","diaDiem":"Hà Nội","soLuongTuyen":5}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:01:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (4063, 2018, 1030, 3030, 'Kính gửi Phòng Nhân sự, tôi là Võ Thị Ngọc Ánh, Sinh viên Marketing. Tôi rất quan tâm đến vị trí Nhân viên chăm sóc khách hàng và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Nhân viên chăm sóc khách hàng","moTa":"Hỗ trợ khách hàng sử dụng phần mềm qua điện thoại, email và chat.","yeuCau":"- Giọng nói rõ ràng, kiên nhẫn.\\n- Ưu tiên có kinh nghiệm tổng đài hoặc hỗ trợ kỹ thuật.","quyenLoi":"- Lương 9-12 triệu, phụ cấp ca tối.\\n- Lương tháng 13, xét tăng lương 2 lần/năm.\\n- Đóng bảo hiểm đầy đủ theo lương thực tế.\\n- Du lịch công ty hằng năm, môi trường trẻ.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'TU_CHOI', (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '13:09:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 81 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (4064, 2009, 1032, 3032, NULL, '{"tieuDe":"Chuyên viên phân tích dữ liệu","moTa":"Xây dựng báo cáo, dashboard và phân tích hành vi người dùng để hỗ trợ ra quyết định.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm phân tích dữ liệu.\\n- Thành thạo SQL, Excel; dùng được Power BI hoặc Tableau.\\n- Biết Python (pandas) để xử lý dữ liệu.\\n- Ưu tiên: kiến thức thống kê, A/B testing.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":2}', 'DE_NGHI_TUYEN', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '16:44:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (4065, 2019, 1032, 3032, 'Kính gửi Phòng Nhân sự, tôi là Lưu Thị Phương Thảo, Business Analyst. Tôi rất quan tâm đến vị trí Kỹ sư dữ liệu (Data Engineer) và tin rằng kinh nghiệm của mình phù hợp với yêu cầu. Mong có cơ hội được trao đổi thêm.', '{"tieuDe":"Kỹ sư dữ liệu (Data Engineer)","moTa":"Xây dựng kho dữ liệu và các luồng ETL phục vụ báo cáo, phân tích.","yeuCau":"- Tối thiểu 1 năm kinh nghiệm xây dựng ETL hoặc kho dữ liệu.\\n- Thành thạo SQL và Python.\\n- Ưu tiên: Airflow, Spark, dịch vụ dữ liệu trên cloud.","quyenLoi":"- Lương tháng 13, thưởng hiệu quả theo quý.\\n- Bảo hiểm sức khỏe cho nhân viên và người thân.\\n- Làm việc linh hoạt, 2 ngày/tuần từ xa.\\n- Ngân sách học tập 10 triệu đồng/năm.","diaDiem":"Hà Nội","soLuongTuyen":1}', 'DA_NOP', (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '19:52:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '19:52:00') - INTERVAL 7 HOUR));

INSERT INTO lich_su_trang_thai (id_lich_su_trang_thai, id_ho_so_ung_tuyen, trang_thai_cu, trang_thai_moi, id_nguoi_thay_doi, ly_do, ngay_tao) VALUES
  (7001, 4001, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7002, 4001, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7003, 4001, 'PHONG_VAN', 'DE_NGHI_TUYEN', 901, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7004, 4001, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 901, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7005, 4002, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7006, 4002, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7007, 4002, 'PHONG_VAN', 'DE_NGHI_TUYEN', 901, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7008, 4003, 'DA_NOP', 'TU_CHOI', 901, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7009, 4004, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7010, 4004, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7011, 4006, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7012, 4006, 'SANG_LOC', 'TU_CHOI', 901, 'Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (7013, 4007, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7014, 4008, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7015, 4008, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7016, 4009, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7017, 4009, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7018, 4010, 'DA_NOP', 'DA_RUT', 1005, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '20:30:00') - INTERVAL 7 HOUR)),
  (7019, 4011, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7020, 4011, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7021, 4011, 'PHONG_VAN', 'TU_CHOI', 901, 'Kết quả phỏng vấn chưa đạt yêu cầu chuyên môn.', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (7022, 4013, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7023, 4013, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7024, 4015, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7025, 4017, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7026, 4017, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7027, 4018, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7028, 4018, 'SANG_LOC', 'DA_RUT', 1009, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (7029, 4019, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7030, 4019, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7031, 4020, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7032, 4021, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7033, 4021, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7034, 4021, 'PHONG_VAN', 'DE_NGHI_TUYEN', 901, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7035, 4021, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 901, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7036, 4022, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7037, 4022, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7038, 4023, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7039, 4023, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7040, 4023, 'PHONG_VAN', 'DA_RUT', 1012, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '20:00:00') - INTERVAL 7 HOUR)),
  (7041, 4024, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7042, 4024, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7043, 4024, 'PHONG_VAN', 'DE_NGHI_TUYEN', 904, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7044, 4025, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 76 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7045, 4025, 'SANG_LOC', 'DA_RUT', 1013, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 75 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (7046, 4026, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7047, 4026, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7048, 4027, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7049, 4027, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7050, 4027, 'PHONG_VAN', 'DE_NGHI_TUYEN', 904, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7051, 4027, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 904, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7052, 4028, 'DA_NOP', 'SANG_LOC', 904, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7053, 4028, 'SANG_LOC', 'PHONG_VAN', 904, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7054, 4029, 'DA_NOP', 'TU_CHOI', 904, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7055, 4031, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7056, 4031, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7057, 4032, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7058, 4032, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7059, 4032, 'PHONG_VAN', 'TU_CHOI', 901, 'Kết quả phỏng vấn chưa đạt yêu cầu chuyên môn.', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (7060, 4033, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 71 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7061, 4033, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 70 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7062, 4033, 'PHONG_VAN', 'DE_NGHI_TUYEN', 901, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7063, 4033, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 901, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 59 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7064, 4034, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7065, 4034, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7066, 4034, 'PHONG_VAN', 'TU_CHOI', 901, 'Đã có ứng viên phù hợp hơn sau vòng 1, dừng quy trình.', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7067, 4035, 'DA_NOP', 'TU_CHOI', 901, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7068, 4037, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 1 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7069, 4038, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7070, 4038, 'SANG_LOC', 'TU_CHOI', 901, 'Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (7071, 4040, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7072, 4040, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7073, 4040, 'PHONG_VAN', 'DE_NGHI_TUYEN', 902, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7074, 4041, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 78 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7075, 4041, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 77 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7076, 4041, 'PHONG_VAN', 'TU_CHOI', 902, 'Kết quả phỏng vấn chưa đạt yêu cầu chuyên môn.', (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (7077, 4042, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7078, 4042, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7079, 4043, 'DA_NOP', 'TU_CHOI', 902, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7080, 4044, 'DA_NOP', 'SANG_LOC', 905, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 102 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7081, 4044, 'SANG_LOC', 'DA_RUT', 1021, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 101 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (7082, 4045, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 89 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7083, 4045, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 88 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7084, 4045, 'PHONG_VAN', 'DE_NGHI_TUYEN', 902, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7085, 4045, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 902, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 77 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7086, 4046, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7087, 4047, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7088, 4047, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7089, 4048, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7090, 4048, 'SANG_LOC', 'TU_CHOI', 902, 'Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (7091, 4050, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7092, 4050, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7093, 4051, 'DA_NOP', 'SANG_LOC', 903, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7094, 4051, 'SANG_LOC', 'PHONG_VAN', 903, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7095, 4051, 'PHONG_VAN', 'DE_NGHI_TUYEN', 903, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7096, 4052, 'DA_NOP', 'SANG_LOC', 903, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7097, 4052, 'SANG_LOC', 'PHONG_VAN', 903, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7098, 4053, 'DA_NOP', 'TU_CHOI', 903, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7099, 4054, 'DA_NOP', 'TU_CHOI', 905, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 86 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7100, 4055, 'DA_NOP', 'SANG_LOC', 903, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 31 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7101, 4055, 'SANG_LOC', 'PHONG_VAN', 903, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7102, 4055, 'PHONG_VAN', 'DE_NGHI_TUYEN', 903, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '16:00:00') - INTERVAL 7 HOUR)),
  (7103, 4055, 'DE_NGHI_TUYEN', 'TRUNG_TUYEN', 903, 'Ứng viên đã nhận thư mời và xác nhận ngày đi làm.', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '10:30:00') - INTERVAL 7 HOUR)),
  (7104, 4056, 'DA_NOP', 'SANG_LOC', 903, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7105, 4056, 'SANG_LOC', 'PHONG_VAN', 903, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7106, 4057, 'DA_NOP', 'SANG_LOC', 905, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 97 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7107, 4057, 'SANG_LOC', 'PHONG_VAN', 905, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7108, 4057, 'PHONG_VAN', 'TU_CHOI', 905, 'Kết quả phỏng vấn chưa đạt yêu cầu chuyên môn.', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:10:00') - INTERVAL 7 HOUR)),
  (7109, 4058, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7110, 4058, 'SANG_LOC', 'TU_CHOI', 902, 'Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (7111, 4059, 'DA_NOP', 'SANG_LOC', 903, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7112, 4059, 'SANG_LOC', 'DA_RUT', 1029, 'Ung vien chu dong rut ho so', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '21:00:00') - INTERVAL 7 HOUR)),
  (7113, 4060, 'DA_NOP', 'SANG_LOC', 902, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7114, 4060, 'SANG_LOC', 'PHONG_VAN', 902, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7115, 4062, 'DA_NOP', 'TU_CHOI', 901, 'CV chưa đáp ứng yêu cầu bắt buộc của vị trí.', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '14:00:00') - INTERVAL 7 HOUR)),
  (7116, 4063, 'DA_NOP', 'SANG_LOC', 905, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 83 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7117, 4063, 'SANG_LOC', 'TU_CHOI', 905, 'Kinh nghiệm chưa phù hợp sau khi sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 81 DAY, '14:30:00') - INTERVAL 7 HOUR)),
  (7118, 4064, 'DA_NOP', 'SANG_LOC', 901, 'Hồ sơ đáp ứng yêu cầu cơ bản, chuyển sang sàng lọc chi tiết.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '09:15:00') - INTERVAL 7 HOUR)),
  (7119, 4064, 'SANG_LOC', 'PHONG_VAN', 901, 'Đạt vòng sàng lọc, mời phỏng vấn.', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (7120, 4064, 'PHONG_VAN', 'DE_NGHI_TUYEN', 901, 'Đạt cả hai vòng phỏng vấn, đề nghị tuyển dụng.', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '16:00:00') - INTERVAL 7 HOUR));

INSERT INTO lich_phong_van (id_lich_phong_van, id_ho_so_ung_tuyen, id_nguoi_phong_van, id_nguoi_tao, so_vong, thoi_gian_bat_dau, thoi_gian_ket_thuc, hinh_thuc, duong_dan_cuoc_hop, dia_diem, huong_dan, trang_thai, ngay_tao, ngay_cap_nhat) VALUES
  (5001, 4001, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '16:45:00') - INTERVAL 7 HOUR)),
  (5002, 4001, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5002', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5003, 4002, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5004, 4002, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '13:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '14:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5004', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '14:45:00') - INTERVAL 7 HOUR)),
  (5005, 4004, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5006, 4004, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL -2 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -2 DAY, '10:00:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5006', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5007, 4008, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5008, 4009, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL -3 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -3 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5008', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5009, 4011, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '13:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '14:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 29 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '14:45:00') - INTERVAL 7 HOUR)),
  (5010, 4013, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5010', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '16:45:00') - INTERVAL 7 HOUR)),
  (5011, 4017, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '13:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '14:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hồ Chí Minh', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '14:45:00') - INTERVAL 7 HOUR)),
  (5012, 4017, 904, 904, 2, (TIMESTAMP(@hom_nay - INTERVAL -4 DAY, '14:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -4 DAY, '15:00:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5012', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5013, 4019, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL -5 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -5 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hồ Chí Minh', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5014, 4021, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5014', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5015, 4021, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5016, 4022, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL -6 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -6 DAY, '10:00:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5016', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5017, 4023, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '11:00:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_HUY', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '20:00:00') - INTERVAL 7 HOUR)),
  (5018, 4024, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5018', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5019, 4024, 904, 904, 2, (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5020, 4026, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5020', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5021, 4026, 904, 904, 2, (TIMESTAMP(@hom_nay - INTERVAL -7 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -7 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5022, 4027, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5022', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5023, 4027, 904, 904, 2, (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5024, 4028, 904, 904, 1, (TIMESTAMP(@hom_nay - INTERVAL -8 DAY, '14:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -8 DAY, '15:00:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5024', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5025, 4031, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '16:45:00') - INTERVAL 7 HOUR)),
  (5026, 4031, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL -9 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -9 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5026', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5027, 4032, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5028, 4033, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5028', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 70 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5029, 4033, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 64 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 64 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 64 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5030, 4034, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5030', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5031, 4034, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '11:00:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_HUY', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '10:00:00') - INTERVAL 7 HOUR)),
  (5032, 4040, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5032', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5033, 4040, 902, 902, 2, (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hồ Chí Minh', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '16:45:00') - INTERVAL 7 HOUR)),
  (5034, 4041, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 74 DAY, '13:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 74 DAY, '14:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5034', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 77 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 74 DAY, '14:45:00') - INTERVAL 7 HOUR)),
  (5035, 4042, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hồ Chí Minh', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 17 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5036, 4045, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5036', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 88 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5037, 4045, 902, 902, 2, (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hồ Chí Minh', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5038, 4047, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL -10 DAY, '09:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -10 DAY, '10:00:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5038', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 5 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5039, 4050, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 6 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5040, 4050, 902, 902, 2, (TIMESTAMP(@hom_nay - INTERVAL -11 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -11 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5040', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5041, 4051, 903, 903, 1, (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 25 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5042, 4051, 903, 903, 2, (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5042', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5043, 4052, 903, 903, 1, (TIMESTAMP(@hom_nay - INTERVAL -12 DAY, '14:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -12 DAY, '15:00:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:15:00') - INTERVAL 7 HOUR)),
  (5044, 4055, 903, 903, 1, (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5044', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 30 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '16:45:00') - INTERVAL 7 HOUR)),
  (5045, 4055, 903, 903, 2, (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5046, 4056, 903, 903, 1, (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '08:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5046', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '09:45:00') - INTERVAL 7 HOUR)),
  (5047, 4057, 905, 905, 1, (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '09:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '10:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 96 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '10:45:00') - INTERVAL 7 HOUR)),
  (5048, 4060, 902, 902, 1, (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '14:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '15:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5048', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '15:45:00') - INTERVAL 7 HOUR)),
  (5049, 4060, 902, 902, 2, (TIMESTAMP(@hom_nay - INTERVAL -13 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL -13 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'DA_LEN_LICH', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '17:00:00') - INTERVAL 7 HOUR)),
  (5050, 4064, 901, 901, 1, (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '10:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '11:30:00') - INTERVAL 7 HOUR), 'TRUC_TUYEN', 'https://meet.demo.local/phong-van-5050', NULL, 'Vào phòng họp trước 5 phút, kiểm tra micro và camera.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 21 DAY, '10:15:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '11:45:00') - INTERVAL 7 HOUR)),
  (5051, 4064, 901, 901, 2, (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '15:30:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '16:30:00') - INTERVAL 7 HOUR), 'TRUC_TIEP', NULL, 'Phòng họp tầng 5, trụ sở công ty tại Hà Nội', 'Mang theo CCCD, báo lễ tân tên người phỏng vấn khi đến.', 'HOAN_THANH', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '16:45:00') - INTERVAL 7 HOUR));

INSERT INTO danh_gia_phong_van (id_danh_gia_phong_van, id_lich_phong_van, id_nguoi_danh_gia, diem_chuyen_mon, diem_giao_tiep, diem_thai_do, nhan_xet, ket_luan, ngay_tao, ngay_cap_nhat, loi_nhan_ung_vien, ngay_cong_bo) VALUES
  (6001, 5001, 901, 9.00, 7.50, 8.50, 'Nắm vững kiến thức chuyên môn cho vị trí Lập trình viên Java Backend (Spring Boot); trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Lập trình viên Java Backend (Spring Boot).', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6002, 5002, 901, 8.50, 7.50, 8.50, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 16 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Lập trình viên Java Backend (Spring Boot). Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6003, 5003, 901, 8.00, 8.50, 9.50, 'Nắm vững kiến thức chuyên môn cho vị trí Lập trình viên Java Backend (Spring Boot); trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 10 DAY, '10:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6004, 5004, 901, 8.50, 7.00, 9.50, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '15:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6005, 5005, 901, 8.00, 8.00, 8.00, 'Nắm vững kiến thức chuyên môn cho vị trí Lập trình viên Java Backend (Spring Boot); trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '12:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6006, 5007, 901, 6.00, 7.50, 7.50, 'Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu chính; cần so sánh thêm với các ứng viên khác.', 'CAN_CAN_NHAC', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '10:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6007, 5009, 901, 5.00, 4.50, 7.50, 'Chưa đáp ứng yêu cầu chuyên môn cốt lõi; nhiều câu hỏi tình huống chưa trả lời được.', 'KHONG_DAT', (TIMESTAMP(@hom_nay - INTERVAL 26 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '09:00:00') - INTERVAL 7 HOUR), 'Cảm ơn bạn đã tham gia phỏng vấn vị trí Lập trình viên Java Backend (Spring Boot). Rất tiếc lần này bạn chưa phù hợp với yêu cầu; chúng tôi sẽ lưu hồ sơ cho các cơ hội sau.', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (6008, 5010, 904, 7.50, 7.50, 7.50, 'Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu chính; cần so sánh thêm với các ứng viên khác.', 'CAN_CAN_NHAC', (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 13 DAY, '17:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6009, 5011, 904, 7.50, 7.50, 8.50, 'Nắm vững kiến thức chuyên môn cho vị trí Lập trình viên Mobile Flutter; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 2 DAY, '15:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6010, 5014, 901, 9.00, 8.00, 9.00, 'Nắm vững kiến thức chuyên môn cho vị trí Kỹ sư kiểm thử phần mềm (Tester); trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Kỹ sư kiểm thử phần mềm (Tester).', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6011, 5015, 901, 7.50, 7.00, 9.50, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 9 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Kỹ sư kiểm thử phần mềm (Tester). Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6012, 5018, 904, 8.00, 7.00, 8.50, 'Nắm vững kiến thức chuyên môn cho vị trí Kỹ sư DevOps; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 7 DAY, '16:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6013, 5019, 904, 7.50, 7.50, 9.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 4 DAY, '11:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6014, 5020, 904, 7.50, 7.50, 8.00, 'Nắm vững kiến thức chuyên môn cho vị trí Kỹ sư DevOps; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '10:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6015, 5022, 904, 7.50, 7.50, 9.50, 'Nắm vững kiến thức chuyên môn cho vị trí Thiết kế UI/UX (hợp đồng 6 tháng); trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 23 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Thiết kế UI/UX (hợp đồng 6 tháng).', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6016, 5023, 904, 8.00, 8.00, 8.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 20 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Thiết kế UI/UX (hợp đồng 6 tháng). Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6017, 5025, 901, 9.00, 7.50, 8.00, 'Nắm vững kiến thức chuyên môn cho vị trí Chuyên viên phân tích dữ liệu; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 12 DAY, '17:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6018, 5027, 901, 3.50, 4.50, 6.00, 'Chưa đáp ứng yêu cầu chuyên môn cốt lõi; nhiều câu hỏi tình huống chưa trả lời được.', 'KHONG_DAT', (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:00:00') - INTERVAL 7 HOUR), 'Cảm ơn bạn đã tham gia phỏng vấn vị trí Kỹ sư AI/Machine Learning. Rất tiếc lần này bạn chưa phù hợp với yêu cầu; chúng tôi sẽ lưu hồ sơ cho các cơ hội sau.', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (6019, 5028, 901, 8.00, 8.50, 9.00, 'Nắm vững kiến thức chuyên môn cho vị trí Kỹ sư AI/Machine Learning; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 67 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Kỹ sư AI/Machine Learning.', (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6020, 5029, 901, 7.50, 7.50, 9.50, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 64 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Kỹ sư AI/Machine Learning. Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 62 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6021, 5030, 901, 7.50, 6.50, 7.00, 'Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu chính; cần so sánh thêm với các ứng viên khác.', 'CAN_CAN_NHAC', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '12:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6022, 5032, 902, 8.50, 8.00, 9.00, 'Nắm vững kiến thức chuyên môn cho vị trí Nhân viên kinh doanh phần mềm B2B; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '12:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6023, 5033, 902, 7.50, 8.50, 9.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '17:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6024, 5034, 902, 4.50, 5.00, 6.50, 'Chưa đáp ứng yêu cầu chuyên môn cốt lõi; nhiều câu hỏi tình huống chưa trả lời được.', 'KHONG_DAT', (TIMESTAMP(@hom_nay - INTERVAL 74 DAY, '15:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '09:00:00') - INTERVAL 7 HOUR), 'Cảm ơn bạn đã tham gia phỏng vấn vị trí Trưởng nhóm kinh doanh. Rất tiếc lần này bạn chưa phù hợp với yêu cầu; chúng tôi sẽ lưu hồ sơ cho các cơ hội sau.', (TIMESTAMP(@hom_nay - INTERVAL 72 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (6025, 5035, 902, 6.00, 7.50, 8.00, 'Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu chính; cần so sánh thêm với các ứng viên khác.', 'CAN_CAN_NHAC', (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 14 DAY, '16:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6026, 5036, 902, 8.00, 8.00, 9.00, 'Nắm vững kiến thức chuyên môn cho vị trí Trưởng nhóm kinh doanh; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 85 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Trưởng nhóm kinh doanh.', (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6027, 5037, 902, 8.50, 8.50, 8.50, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 82 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Trưởng nhóm kinh doanh. Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 80 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6028, 5039, 902, 7.50, 8.00, 9.50, 'Nắm vững kiến thức chuyên môn cho vị trí Chuyên viên quảng cáo số; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 3 DAY, '10:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6029, 5041, 903, 8.00, 7.50, 8.50, 'Nắm vững kiến thức chuyên môn cho vị trí Chuyên viên tuyển dụng; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '11:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6030, 5042, 903, 9.00, 7.50, 8.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 19 DAY, '16:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6031, 5044, 903, 9.00, 8.00, 9.00, 'Nắm vững kiến thức chuyên môn cho vị trí Kế toán tổng hợp; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 27 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã vượt qua vòng phỏng vấn chuyên môn vị trí Kế toán tổng hợp.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6032, 5045, 903, 9.00, 8.00, 8.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 24 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '16:15:00') - INTERVAL 7 HOUR), 'Chúc mừng bạn đã được đề nghị tuyển dụng vị trí Kế toán tổng hợp. Phòng Nhân sự sẽ gửi thư mời nhận việc qua email.', (TIMESTAMP(@hom_nay - INTERVAL 22 DAY, '16:15:00') - INTERVAL 7 HOUR)),
  (6033, 5046, 903, 7.50, 7.00, 8.00, 'Kiến thức nền tảng ổn nhưng còn thiếu kinh nghiệm thực tế ở một số yêu cầu chính; cần so sánh thêm với các ứng viên khác.', 'CAN_CAN_NHAC', (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '10:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 8 DAY, '10:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6034, 5047, 905, 5.00, 5.00, 6.00, 'Chưa đáp ứng yêu cầu chuyên môn cốt lõi; nhiều câu hỏi tình huống chưa trả lời được.', 'KHONG_DAT', (TIMESTAMP(@hom_nay - INTERVAL 93 DAY, '11:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:00:00') - INTERVAL 7 HOUR), 'Cảm ơn bạn đã tham gia phỏng vấn vị trí Nhân viên chăm sóc khách hàng. Rất tiếc lần này bạn chưa phù hợp với yêu cầu; chúng tôi sẽ lưu hồ sơ cho các cơ hội sau.', (TIMESTAMP(@hom_nay - INTERVAL 91 DAY, '09:00:00') - INTERVAL 7 HOUR)),
  (6035, 5048, 902, 8.50, 8.50, 9.50, 'Nắm vững kiến thức chuyên môn cho vị trí Cộng tác viên viết nội dung; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '16:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 11 DAY, '16:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6036, 5050, 901, 8.50, 8.00, 8.50, 'Nắm vững kiến thức chuyên môn cho vị trí Chuyên viên phân tích dữ liệu; trả lời mạch lạc, có ví dụ thực tế từ công việc đã làm.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '12:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 18 DAY, '12:00:00') - INTERVAL 7 HOUR), NULL, NULL),
  (6037, 5051, 901, 8.50, 8.00, 9.00, 'Vòng 2 với trưởng bộ phận: tư duy giải quyết vấn đề tốt, phù hợp văn hóa đội, kỳ vọng lương nằm trong ngân sách.', 'DAT', (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '17:00:00') - INTERVAL 7 HOUR), (TIMESTAMP(@hom_nay - INTERVAL 15 DAY, '17:00:00') - INTERVAL 7 HOUR), NULL, NULL);

COMMIT;

-- Id tao moi sau nay nam ngoai khoang du lieu mau, de lan nap lai khong xoa nham.
ALTER TABLE phong_ban AUTO_INCREMENT = 200;
ALTER TABLE nguoi_dung AUTO_INCREMENT = 1100;
ALTER TABLE tin_tuyen_dung AUTO_INCREMENT = 2100;
ALTER TABLE cv AUTO_INCREMENT = 3200;
ALTER TABLE ho_so_ung_tuyen AUTO_INCREMENT = 4100;
ALTER TABLE lich_phong_van AUTO_INCREMENT = 5200;
ALTER TABLE danh_gia_phong_van AUTO_INCREMENT = 6200;
ALTER TABLE lich_su_trang_thai AUTO_INCREMENT = 7400;
