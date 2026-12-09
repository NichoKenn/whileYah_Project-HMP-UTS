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

$stmt->bind_param("ssiii", $nomor_nota, $tanggal, $total_bayar, $nama_pelanggan, $id_toko);
if ($stmt->execute()) {
   $id_transaksi = $conn->insert_id;
   $stmt2 = $conn->prepare(
      "INSERT INTO detail_transaksi (id_transaksi, id_produk, jumlah, subtotal, harga_beli) VALUES (?, ?, ?, ?, ?)"
   );
   $stmt2->bind_param("iiiii", $id_transaksi, $id_produk, $jumlah, $subtotal, $harga_beli);
   if ($stmt2->execute()) {
      $arr = ["result" => "success"];
   } else {
      $arr = ["result" => "error", "message" => "Gagal simpan data"];
   }
} else {
   $arr = ["result" => "error", "message" => "Gagal simpan data"];
}
echo json_encode($arr);
$stmt->close();
$conn->close();
