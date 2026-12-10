<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
$servername = "localhost";
$username = "hybrid_160424032";
$password = "ubaya";
$dbname = "hybrid_160424032";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
   die("Connection failed: " . $conn->connect_error);
}

extract($_POST);
$stmt = $conn->prepare(
   "INSERT INTO transaksi (nomor_nota, tanggal, total_bayar, nama_pelanggan, id_toko) VALUES (?, ?, ?, ?, ?)"
);

$nota_awal = "";
$stmt->bind_param("ssisi", $nota_awal, $tanggal, $total_bayar, $nama_pelanggan, $id_toko);

if ($stmt->execute()) {
   $id_transaksi = $conn->insert_id;
   $nomor_nota = "TRX-" . $id_transaksi;

   $stmtNota = $conn->prepare("UPDATE transaksi SET nomor_nota=? WHERE id_transaksi=?");
   $stmtNota->bind_param("si", $nomor_nota, $id_transaksi);
   $stmtNota->execute();
   $stmtNota->close();

   $itemsArr = json_decode($items, true);
   $berhasil = true;

   if ($itemsArr) {
      foreach ($itemsArr as $item) {
         $id_produk = $item['id'];
         $jumlah = $item['jumlah'];
         $harga_jual = $item['harga_jual'];
         $subtotal = $jumlah * $harga_jual;

         $stmtProduk = $conn->prepare("SELECT harga_beli FROM produk WHERE id_produk=?");
         $stmtProduk->bind_param("i", $id_produk);
         $stmtProduk->execute();
         $resProduk = $stmtProduk->get_result()->fetch_assoc();
         $harga_beli = $resProduk ? $resProduk['harga_beli'] : 0;
         $stmtProduk->close();

         $stmt2 = $conn->prepare(
            "INSERT INTO detail_transaksi (id_transaksi, id_produk, jumlah, subtotal, harga_beli) VALUES (?, ?, ?, ?, ?)"
         );
         $stmt2->bind_param("iiiii", $id_transaksi, $id_produk, $jumlah, $subtotal, $harga_beli);
         if (!$stmt2->execute()) {
            $berhasil = false;
         }
         $stmt2->close();

         $stmtStok = $conn->prepare(
            "UPDATE detail_produk SET stok = stok - ? WHERE id_toko=? AND id_produk=?"
         );
         $stmtStok->bind_param("iii", $jumlah, $id_toko, $id_produk);
         $stmtStok->execute();
         $stmtStok->close();
      }
   }

   if ($berhasil) {
      $arr = ["result" => "success", "id_transaksi" => $id_transaksi, "nomor_nota" => $nomor_nota];
   } else {
      $arr = ["result" => "error", "message" => "Gagal simpan detail transaksi"];
   }
} else {
   $arr = ["result" => "error", "message" => "Gagal simpan data"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>
