
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cv` (
  `id_cv` bigint NOT NULL AUTO_INCREMENT,
  `id_ung_vien` bigint NOT NULL,
  `ten_tep_goc` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `duong_dan_luu_tru` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loai_tep` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `kich_thuoc_byte` bigint NOT NULL,
  `noi_dung_trich_xuat` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ngay_an` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_cv`),
  UNIQUE KEY `uq_cv_1` (`id_cv`,`id_ung_vien`),
  KEY `fk_cv_1` (`id_ung_vien`),
  CONSTRAINT `fk_cv_1` FOREIGN KEY (`id_ung_vien`) REFERENCES `ho_so_ung_vien` (`id_ung_vien`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_cv_1` CHECK ((`kich_thuoc_byte` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `danh_gia_ai` (
  `id_danh_gia_ai` bigint NOT NULL AUTO_INCREMENT,
  `id_ho_so_ung_tuyen` bigint NOT NULL,
  `id_nguoi_yeu_cau` bigint NOT NULL,
  `trang_thai` enum('CHO_XU_LY','DANG_XU_LY','HOAN_THANH','THAT_BAI') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CHO_XU_LY',
  `diem_phu_hop` decimal(5,2) DEFAULT NULL,
  `diem_phu_hop_chi_tiet` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `diem_con_thieu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `du_lieu_ket_qua` json DEFAULT NULL,
  `ban_chup_dau_vao` json NOT NULL,
  `ten_mo_hinh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phien_ban_cau_lenh` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thong_bao_loi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ngay_hoan_thanh` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_danh_gia_ai`),
  KEY `ix_danh_gia_ai_1` (`id_ho_so_ung_tuyen`,`ngay_tao`),
  KEY `fk_danh_gia_ai_2` (`id_nguoi_yeu_cau`),
  CONSTRAINT `fk_danh_gia_ai_1` FOREIGN KEY (`id_ho_so_ung_tuyen`) REFERENCES `ho_so_ung_tuyen` (`id_ho_so_ung_tuyen`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_danh_gia_ai_2` FOREIGN KEY (`id_nguoi_yeu_cau`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_danh_gia_ai_1` CHECK (((`diem_phu_hop` is null) or ((`diem_phu_hop` >= 0) and (`diem_phu_hop` <= 100))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `danh_gia_phong_van` (
  `id_danh_gia_phong_van` bigint NOT NULL AUTO_INCREMENT,
  `id_lich_phong_van` bigint NOT NULL,
  `id_nguoi_danh_gia` bigint NOT NULL,
  `diem_chuyen_mon` decimal(4,2) NOT NULL,
  `diem_giao_tiep` decimal(4,2) NOT NULL,
  `diem_thai_do` decimal(4,2) NOT NULL,
  `nhan_xet` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ket_luan` enum('DAT','KHONG_DAT','CAN_CAN_NHAC') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `loi_nhan_ung_vien` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ngay_cong_bo` datetime DEFAULT NULL,
  PRIMARY KEY (`id_danh_gia_phong_van`),
  UNIQUE KEY `uq_danh_gia_phong_van` (`id_lich_phong_van`,`id_nguoi_danh_gia`),
  KEY `fk_danh_gia_phong_van_nguoi` (`id_nguoi_danh_gia`),
  CONSTRAINT `fk_danh_gia_phong_van_lich` FOREIGN KEY (`id_lich_phong_van`) REFERENCES `lich_phong_van` (`id_lich_phong_van`),
  CONSTRAINT `fk_danh_gia_phong_van_nguoi` FOREIGN KEY (`id_nguoi_danh_gia`) REFERENCES `nguoi_dung` (`id_nguoi_dung`),
  CONSTRAINT `chk_danh_gia_chuyen_mon` CHECK ((`diem_chuyen_mon` between 0 and 10)),
  CONSTRAINT `chk_danh_gia_giao_tiep` CHECK ((`diem_giao_tiep` between 0 and 10)),
  CONSTRAINT `chk_danh_gia_thai_do` CHECK ((`diem_thai_do` between 0 and 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ho_so_ung_tuyen` (
  `id_ho_so_ung_tuyen` bigint NOT NULL AUTO_INCREMENT,
  `id_tin_tuyen_dung` bigint NOT NULL,
  `id_ung_vien` bigint NOT NULL,
  `id_cv` bigint NOT NULL,
  `thu_gioi_thieu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ban_chup_tin_tuyen_dung` json NOT NULL,
  `trang_thai` enum('DA_NOP','SANG_LOC','PHONG_VAN','DE_NGHI_TUYEN','TRUNG_TUYEN','TU_CHOI','DA_RUT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DA_NOP',
  `ngay_nop` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_ho_so_ung_tuyen`),
  UNIQUE KEY `uq_ho_so_ung_tuyen_1` (`id_tin_tuyen_dung`,`id_ung_vien`),
  KEY `ix_ho_so_ung_tuyen_2` (`id_tin_tuyen_dung`,`trang_thai`),
  KEY `ix_ho_so_ung_tuyen_3` (`id_ung_vien`,`ngay_nop`),
  KEY `fk_ho_so_ung_tuyen_3` (`id_cv`,`id_ung_vien`),
  CONSTRAINT `fk_ho_so_ung_tuyen_1` FOREIGN KEY (`id_tin_tuyen_dung`) REFERENCES `tin_tuyen_dung` (`id_tin_tuyen_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_ho_so_ung_tuyen_2` FOREIGN KEY (`id_ung_vien`) REFERENCES `ho_so_ung_vien` (`id_ung_vien`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_ho_so_ung_tuyen_3` FOREIGN KEY (`id_cv`, `id_ung_vien`) REFERENCES `cv` (`id_cv`, `id_ung_vien`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ho_so_ung_vien` (
  `id_ung_vien` bigint NOT NULL,
  `tieu_de_ho_so` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dia_chi` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gioi_thieu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `hoc_van` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `kinh_nghiem` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ky_nang` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_sinh` date DEFAULT NULL,
  PRIMARY KEY (`id_ung_vien`),
  CONSTRAINT `fk_ho_so_ung_vien_1` FOREIGN KEY (`id_ung_vien`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ket_qua_phong_van` (
  `id_lich_phong_van` bigint NOT NULL,
  `id_nguoi_ghi_nhan` bigint NOT NULL,
  `diem_chuyen_mon` decimal(3,1) DEFAULT NULL,
  `diem_giao_tiep` decimal(3,1) DEFAULT NULL,
  `nhan_xet` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `de_xuat_ket_qua` enum('DAT','CHUA_DAT','CAN_NHAC') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_lich_phong_van`),
  KEY `fk_ket_qua_phong_van_2` (`id_nguoi_ghi_nhan`),
  CONSTRAINT `fk_ket_qua_phong_van_1` FOREIGN KEY (`id_lich_phong_van`) REFERENCES `lich_phong_van` (`id_lich_phong_van`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_ket_qua_phong_van_2` FOREIGN KEY (`id_nguoi_ghi_nhan`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_ket_qua_phong_van_1` CHECK (((`diem_chuyen_mon` is null) or ((`diem_chuyen_mon` >= 0) and (`diem_chuyen_mon` <= 10)))),
  CONSTRAINT `chk_ket_qua_phong_van_2` CHECK (((`diem_giao_tiep` is null) or ((`diem_giao_tiep` >= 0) and (`diem_giao_tiep` <= 10))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lich_phong_van` (
  `id_lich_phong_van` bigint NOT NULL AUTO_INCREMENT,
  `id_ho_so_ung_tuyen` bigint NOT NULL,
  `id_nguoi_phong_van` bigint NOT NULL,
  `id_nguoi_tao` bigint NOT NULL,
  `so_vong` int NOT NULL DEFAULT '1',
  `thoi_gian_bat_dau` datetime NOT NULL,
  `thoi_gian_ket_thuc` datetime NOT NULL,
  `hinh_thuc` enum('TRUC_TUYEN','TRUC_TIEP') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `duong_dan_cuoc_hop` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dia_diem` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `huong_dan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `trang_thai` enum('DA_LEN_LICH','HOAN_THANH','DA_HUY') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DA_LEN_LICH',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_lich_phong_van`),
  UNIQUE KEY `uq_lich_phong_van_1` (`id_ho_so_ung_tuyen`,`so_vong`),
  KEY `ix_lich_phong_van_2` (`id_nguoi_phong_van`,`thoi_gian_bat_dau`),
  KEY `fk_lich_phong_van_3` (`id_nguoi_tao`),
  CONSTRAINT `fk_lich_phong_van_1` FOREIGN KEY (`id_ho_so_ung_tuyen`) REFERENCES `ho_so_ung_tuyen` (`id_ho_so_ung_tuyen`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_lich_phong_van_2` FOREIGN KEY (`id_nguoi_phong_van`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_lich_phong_van_3` FOREIGN KEY (`id_nguoi_tao`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_lich_phong_van_1` CHECK ((`thoi_gian_ket_thuc` > `thoi_gian_bat_dau`)),
  CONSTRAINT `chk_lich_phong_van_2` CHECK ((`so_vong` > 0)),
  CONSTRAINT `chk_lich_phong_van_3` CHECK ((((`hinh_thuc` = _utf8mb4'TRUC_TUYEN') and (`duong_dan_cuoc_hop` is not null) and (char_length(trim(`duong_dan_cuoc_hop`)) > 0)) or ((`hinh_thuc` = _utf8mb4'TRUC_TIEP') and (`dia_diem` is not null) and (char_length(trim(`dia_diem`)) > 0))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lich_su_trang_thai` (
  `id_lich_su_trang_thai` bigint NOT NULL AUTO_INCREMENT,
  `id_ho_so_ung_tuyen` bigint NOT NULL,
  `trang_thai_cu` enum('DA_NOP','SANG_LOC','PHONG_VAN','DE_NGHI_TUYEN','TRUNG_TUYEN','TU_CHOI','DA_RUT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trang_thai_moi` enum('DA_NOP','SANG_LOC','PHONG_VAN','DE_NGHI_TUYEN','TRUNG_TUYEN','TU_CHOI','DA_RUT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_nguoi_thay_doi` bigint NOT NULL,
  `ly_do` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_lich_su_trang_thai`),
  KEY `ix_lich_su_trang_thai_1` (`id_ho_so_ung_tuyen`,`ngay_tao`),
  KEY `fk_lich_su_trang_thai_2` (`id_nguoi_thay_doi`),
  CONSTRAINT `fk_lich_su_trang_thai_1` FOREIGN KEY (`id_ho_so_ung_tuyen`) REFERENCES `ho_so_ung_tuyen` (`id_ho_so_ung_tuyen`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_lich_su_trang_thai_2` FOREIGN KEY (`id_nguoi_thay_doi`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nguoi_dung` (
  `id_nguoi_dung` bigint NOT NULL AUTO_INCREMENT,
  `id_vai_tro` bigint NOT NULL,
  `ho_ten` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `thu_dien_tu` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mat_khau_bam` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `so_dien_thoai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_anh_dai_dien` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trang_thai` enum('HOAT_DONG','BI_KHOA') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `phien_ban_token` bigint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_nguoi_dung`),
  UNIQUE KEY `uq_nguoi_dung_thu_dien_tu` (`thu_dien_tu`),
  KEY `fk_nguoi_dung_1` (`id_vai_tro`),
  CONSTRAINT `fk_nguoi_dung_1` FOREIGN KEY (`id_vai_tro`) REFERENCES `vai_tro` (`id_vai_tro`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `phong_ban` (
  `id_phong_ban` bigint NOT NULL AUTO_INCREMENT,
  `ma_phong_ban` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_phong_ban` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mo_ta` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `trang_thai` enum('HOAT_DONG','NGUNG_HOAT_DONG') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'HOAT_DONG',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_phong_ban`),
  UNIQUE KEY `uq_phong_ban_ma_phong_ban` (`ma_phong_ban`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quyen` (
  `id_quyen` bigint NOT NULL AUTO_INCREMENT,
  `ma_quyen` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_quyen` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_quyen`),
  UNIQUE KEY `uq_quyen_ma_quyen` (`ma_quyen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tin_tuyen_dung` (
  `id_tin_tuyen_dung` bigint NOT NULL AUTO_INCREMENT,
  `id_phong_ban` bigint NOT NULL,
  `id_nhan_vien_tuyen_dung` bigint NOT NULL,
  `tieu_de` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mo_ta` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `yeu_cau` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quyen_loi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `dia_diem` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `hinh_thuc_lam_viec` enum('TOAN_THOI_GIAN','BAN_THOI_GIAN','THUC_TAP','HOP_DONG') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `luong_toi_thieu` decimal(15,2) DEFAULT NULL,
  `luong_toi_da` decimal(15,2) DEFAULT NULL,
  `don_vi_tien_te` char(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VND',
  `so_luong_tuyen` int NOT NULL DEFAULT '1',
  `han_nop_ho_so` datetime NOT NULL,
  `trang_thai` enum('BAN_NHAP','DANG_MO','DA_DONG') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'BAN_NHAP',
  `ngay_dang` datetime DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_tin_tuyen_dung`),
  KEY `ix_tin_tuyen_dung_1` (`trang_thai`,`han_nop_ho_so`),
  KEY `ix_tin_tuyen_dung_2` (`id_phong_ban`,`trang_thai`),
  KEY `ix_tin_tuyen_dung_3` (`id_nhan_vien_tuyen_dung`,`trang_thai`),
  CONSTRAINT `fk_tin_tuyen_dung_1` FOREIGN KEY (`id_phong_ban`) REFERENCES `phong_ban` (`id_phong_ban`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_tin_tuyen_dung_2` FOREIGN KEY (`id_nhan_vien_tuyen_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_tin_tuyen_dung_1` CHECK ((`so_luong_tuyen` > 0)),
  CONSTRAINT `chk_tin_tuyen_dung_2` CHECK (((`luong_toi_thieu` is null) or (`luong_toi_thieu` >= 0))),
  CONSTRAINT `chk_tin_tuyen_dung_3` CHECK (((`luong_toi_da` is null) or (`luong_toi_da` >= 0))),
  CONSTRAINT `chk_tin_tuyen_dung_4` CHECK (((`luong_toi_thieu` is null) or (`luong_toi_da` is null) or (`luong_toi_da` >= `luong_toi_thieu`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vai_tro` (
  `id_vai_tro` bigint NOT NULL AUTO_INCREMENT,
  `ma_vai_tro` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_vai_tro` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mo_ta` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_vai_tro`),
  UNIQUE KEY `uq_vai_tro_ma_vai_tro` (`ma_vai_tro`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vai_tro_quyen` (
  `id_vai_tro` bigint NOT NULL,
  `id_quyen` bigint NOT NULL,
  PRIMARY KEY (`id_vai_tro`,`id_quyen`),
  KEY `fk_vai_tro_quyen_2` (`id_quyen`),
  CONSTRAINT `fk_vai_tro_quyen_1` FOREIGN KEY (`id_vai_tro`) REFERENCES `vai_tro` (`id_vai_tro`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_vai_tro_quyen_2` FOREIGN KEY (`id_quyen`) REFERENCES `quyen` (`id_quyen`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

