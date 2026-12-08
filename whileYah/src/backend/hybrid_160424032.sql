-- 1. MEMBUAT DATABASE

CREATE DATABASE IF NOT EXISTS `hybrid_160424032`
DEFAULT CHARACTER SET utf8;

USE `hybrid_160424032`;

-- 2. TABEL TOKO

CREATE TABLE IF NOT EXISTS `toko` (
    `id_toko` INT NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(45) NOT NULL,
    `alamat` TEXT NOT NULL,
    `bio` TEXT NOT NULL,
    `jam_buka` TIME NOT NULL,
    `jam_tutup` TIME NOT NULL,
    `instagram` VARCHAR(45) NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `latitude` DOUBLE NOT NULL,
    PRIMARY KEY (`id_toko`)
) ENGINE=InnoDB;

-- 3. TABEL PENGGUNA

CREATE TABLE IF NOT EXISTS `pengguna` (
    `id_pengguna` INT NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(45) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `nama_lengkap` VARCHAR(100) NOT NULL,
    `email` VARCHAR(45) NOT NULL,
    `nomor_telepon` VARCHAR(15) NOT NULL,
    `id_toko` INT NOT NULL,
    PRIMARY KEY (`id_pengguna`),
    UNIQUE INDEX `username_UNIQUE` (`username` ASC),
    UNIQUE INDEX `email_UNIQUE` (`email` ASC),
    INDEX `fk_pengguna_toko1_idx` (`id_toko` ASC),
    CONSTRAINT `fk_pengguna_toko1`
        FOREIGN KEY (`id_toko`)
        REFERENCES `toko` (`id_toko`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- 4. TABEL PRODUK

CREATE TABLE IF NOT EXISTS `produk` (
    `id_produk` INT NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(45) NOT NULL,
    `url_gambar` TEXT NOT NULL,
    `harga_beli` INT NOT NULL,
    `harga_jual` INT NOT NULL,
    `kategori` ENUM(
        'sembako',
        'camilan',
        'obat',
        'minuman',
        'kebersihan'
    ) NOT NULL,
    PRIMARY KEY (`id_produk`)
) ENGINE=InnoDB;

-- 5. TABEL TRANSAKSI

CREATE TABLE IF NOT EXISTS `transaksi` (
    `id_transaksi` INT NOT NULL AUTO_INCREMENT,
    `nomor_nota` VARCHAR(45) NOT NULL,
    `tanggal` DATETIME NOT NULL,
    `total_bayar` INT NOT NULL,
    `nama_pelanggan` VARCHAR(100) NOT NULL,
    `id_toko` INT NOT NULL,
    PRIMARY KEY (`id_transaksi`),
    INDEX `fk_transaksi_toko1_idx` (`id_toko` ASC),
    CONSTRAINT `fk_transaksi_toko1`
        FOREIGN KEY (`id_toko`)
        REFERENCES `toko` (`id_toko`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE=InnoDB;


-- 6. TABEL DETAIL_TRANSAKSI

CREATE TABLE IF NOT EXISTS `detail_transaksi` (
    `id_transaksi` INT NOT NULL,
    `id_produk` INT NOT NULL,
    `jumlah` INT NOT NULL,
    `subtotal` INT NOT NULL,
    `harga_beli` INT NOT NULL,
    PRIMARY KEY (`id_transaksi`, `id_produk`),
    INDEX `fk_transaksi_has_produk_produk1_idx` (`id_produk` ASC),
    INDEX `fk_transaksi_has_produk_transaksi1_idx` (`id_transaksi` ASC),
    CONSTRAINT `fk_transaksi_has_produk_transaksi1`
        FOREIGN KEY (`id_transaksi`)
        REFERENCES `transaksi` (`id_transaksi`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT `fk_transaksi_has_produk_produk1`
        FOREIGN KEY (`id_produk`)
        REFERENCES `produk` (`id_produk`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- 7. TABEL DETAIL_PRODUK

CREATE TABLE IF NOT EXISTS `detail_produk` (
    `toko_id_toko` INT NOT NULL,
    `produk_id_produk` INT NOT NULL,
    `stok` INT NOT NULL,
    PRIMARY KEY (`toko_id_toko`, `produk_id_produk`),
    INDEX `fk_toko_has_produk_produk1_idx` (`produk_id_produk` ASC),
    INDEX `fk_toko_has_produk_toko1_idx` (`toko_id_toko` ASC),
    CONSTRAINT `fk_toko_has_produk_toko1`
        FOREIGN KEY (`toko_id_toko`)
        REFERENCES `toko` (`id_toko`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT `fk_toko_has_produk_produk1`
        FOREIGN KEY (`produk_id_produk`)
        REFERENCES `produk` (`id_produk`)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
) ENGINE=InnoDB;
