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
  "UPDATE produk SET nama=?, url_gambar=?, harga_beli=?, harga_jual=?, kategori=? WHERE id_produk=?"
);

$stmt->bind_param("ssiisi", $nama, $url_gambar, $harga_beli, $harga_jual, $kategori, $id_produk);
if ($stmt->execute()) {
  $stmt2 = $conn->prepare(
    "UPDATE detail_produk SET stok=? WHERE toko_id_toko=? AND produk_id_produk=? "
  );
  $stmt2->bind_param("iii", $stok, $toko_id_toko, $produk_id_produk);
  if ($stmt2->execute()) {
    $arr = ["result" => "success"];
  } else {
    $arr = ["result" => "error", "message" => "Gagal update data"];
  }
} else {
  $arr = ["result" => "error", "message" => "Gagal update data"];
}
echo json_encode($arr);
$stmt->close();
$conn->close();
