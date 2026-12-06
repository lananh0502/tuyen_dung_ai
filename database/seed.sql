-- Du lieu toi thieu de he thong chay duoc sau khi tao bang tu schema.sql.
-- Khong chua du lieu ca nhan that.
SET NAMES utf8mb4;

INSERT INTO vai_tro (id_vai_tro, ma_vai_tro, ten_vai_tro, mo_ta) VALUES
  (1, 'QUAN_TRI', 'Quan tri', 'Quan ly he thong'),
  (2, 'NHAN_VIEN_TUYEN_DUNG', 'Nhan vien tuyen dung', 'Quan ly tuyen dung'),
  (3, 'UNG_VIEN', 'Ung vien', 'Ung tuyen va quan ly ho so');

-- Tai khoan quan tri mau: admin@demo.local / Admin@123 (doi mat khau sau khi dang nhap).
-- Mat khau bam bang Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8(), giong SecurityConfig.
INSERT INTO nguoi_dung (id_vai_tro, ho_ten, thu_dien_tu, mat_khau_bam, trang_thai) VALUES
  (1, 'Quan tri vien', 'admin@demo.local',
   'be716cae569914b191527e93326d4c9f7e617f1b4d3143d1d5ff0e33a9f7e0b301caef912105f80d93335763858b63d3',
   'HOAT_DONG');
