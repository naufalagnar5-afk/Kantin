-- ====================================================
-- Database: `kantin`
-- Dibuat untuk sistem Kantin Laravel di Laragon / phpMyAdmin
-- ====================================================

CREATE DATABASE IF NOT EXISTS `kantin` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `kantin`;

-- --------------------------------------------------------
-- 1. Tabel: `kategori`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `kategori` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_kategori` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 2. Tabel: `menu`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `menu` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kategori_id` BIGINT UNSIGNED NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `deskripsi` TEXT NULL,
  `harga` DECIMAL(12, 2) NOT NULL,
  `foto` VARCHAR(255) NULL,
  `stok` INT NOT NULL DEFAULT 0,
  `tersedia` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_menu_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 3. Tabel: `pesanan`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pesanan` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_pesanan` VARCHAR(255) NOT NULL UNIQUE,
  `nama_pembeli` VARCHAR(255) NOT NULL,
  `no_hp` VARCHAR(255) NULL,
  `total` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `metode_bayar` VARCHAR(255) NOT NULL DEFAULT 'cash',
  `status` VARCHAR(255) NOT NULL DEFAULT 'menunggu',
  `waktu` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 4. Tabel: `detail_pesanan`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `detail_pesanan` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `pesanan_id` BIGINT UNSIGNED NOT NULL,
  `menu_id` BIGINT UNSIGNED NOT NULL,
  `jumlah` INT UNSIGNED NOT NULL,
  `harga_satuan` DECIMAL(12, 2) NOT NULL,
  `catatan` TEXT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_detail_pesanan_pesanan` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_detail_pesanan_menu` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 5. Tabel: `admin`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `remember_token` VARCHAR(100) NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Data Awal (Sample Data)
-- Password admin: admin123 (bcrypt hash)
-- --------------------------------------------------------
INSERT INTO `admin` (`id`, `username`, `password`, `nama`, `created_at`, `updated_at`) 
VALUES (1, 'admin', '$2y$12$vyXQy87ybFpj0.HWXn9.furEcTG7KTGj7iRJ8O8qqykDE/ZDSxk8u', 'Administrator Kantin', NOW(), NOW())
ON DUPLICATE KEY UPDATE `username`=`username`;

INSERT INTO `kategori` (`id`, `nama_kategori`, `created_at`, `updated_at`) VALUES
(1, 'Makanan', NOW(), NOW()),
(2, 'Minuman', NOW(), NOW()),
(3, 'Es Krim', NOW(), NOW())
ON DUPLICATE KEY UPDATE `nama_kategori`=VALUES(`nama_kategori`);

INSERT INTO `menu` (`id`, `kategori_id`, `nama`, `deskripsi`, `harga`, `foto`, `stok`, `tersedia`, `created_at`, `updated_at`) VALUES
(1, 1, 'Ayam Geprek', NULL, 15000.00, NULL, 50, 1, NOW(), NOW()),
(2, 1, 'Nasi Goreng Original', NULL, 15000.00, NULL, 50, 1, NOW(), NOW()),
(3, 1, 'Nasi Goreng Cumi Asin', NULL, 15000.00, NULL, 50, 1, NOW(), NOW()),
(4, 1, 'Nasi Goreng Teri', NULL, 15000.00, NULL, 50, 1, NOW(), NOW()),
(5, 1, 'Sup Ubi', NULL, 20000.00, NULL, 30, 1, NOW(), NOW()),
(6, 1, 'Nasi Kotak', 'Ayam + Tahu/Tempe + Sayur + Krupuk + Sambal', 25000.00, NULL, 30, 1, NOW(), NOW()),
(7, 1, 'Nasi Ayam', NULL, 18000.00, NULL, 40, 1, NOW(), NOW()),
(8, 1, 'Nasi Ikan', NULL, 18000.00, NULL, 40, 1, NOW(), NOW()),
(9, 1, 'Tahu Isi', '2 pcs', 5000.00, NULL, 50, 1, NOW(), NOW()),
(10, 1, 'Risol Mayo', '3 pcs', 10000.00, NULL, 40, 1, NOW(), NOW()),
(11, 1, 'Ubi Goreng', '3 pcs', 5000.00, NULL, 50, 1, NOW(), NOW()),
(12, 1, 'Pisang Goreng', '4 pcs', 5000.00, NULL, 50, 1, NOW(), NOW()),
(13, 1, 'Kroket Singkong', '2 pcs', 5000.00, NULL, 50, 1, NOW(), NOW()),
(14, 2, 'Es Teh', NULL, 5000.00, NULL, 100, 1, NOW(), NOW()),
(15, 2, 'Green Tea', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(16, 2, 'Thai Tea', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(17, 2, 'Dark Chocolate', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(18, 2, 'Tiramisu', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(19, 2, 'Red Velvet', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(20, 2, 'Capucino', NULL, 10000.00, NULL, 50, 1, NOW(), NOW()),
(21, 2, 'Bear Brand', NULL, 12000.00, NULL, 40, 1, NOW(), NOW()),
(22, 2, 'You C1000', NULL, 10000.00, NULL, 40, 1, NOW(), NOW()),
(23, 2, 'Air Mineral 330 ml', NULL, 3000.00, NULL, 100, 1, NOW(), NOW()),
(24, 2, 'Air Mineral 600 ml', NULL, 5000.00, NULL, 100, 1, NOW(), NOW()),
(25, 3, 'Aice Mochi Vanilla', NULL, 6000.00, NULL, 20, 1, NOW(), NOW()),
(26, 3, 'Aice Mochi Chocolate', NULL, 6000.00, NULL, 20, 1, NOW(), NOW()),
(27, 3, 'Aice Sweet Corn', NULL, 5000.00, NULL, 20, 1, NOW(), NOW()),
(28, 3, 'Aice Choco Cheese', NULL, 5000.00, NULL, 20, 1, NOW(), NOW()),
(29, 3, 'Aice Mango Stick', NULL, 3000.00, NULL, 20, 1, NOW(), NOW()),
(30, 3, 'Aice Chocolate Crispy Cone', NULL, 7000.00, NULL, 20, 1, NOW(), NOW()),
(31, 3, 'Aice Vanilla Crispy Cone', NULL, 7000.00, NULL, 20, 1, NOW(), NOW()),
(32, 3, 'Aice Milk Melon', NULL, 3000.00, NULL, 20, 1, NOW(), NOW()),
(33, 3, 'Aice Red Bean', NULL, 3000.00, NULL, 20, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE `kategori_id`=VALUES(`kategori_id`), `nama`=VALUES(`nama`), `deskripsi`=VALUES(`deskripsi`), `harga`=VALUES(`harga`), `stok`=VALUES(`stok`), `tersedia`=VALUES(`tersedia`);

