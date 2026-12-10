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
  $cek = $conn->prepare("SELECT * FROM detail_produk WHERE id_toko=? AND id_produk=?");
  $cek->bind_param("ii", $id_toko, $id_produk);
  $cek->execute();
  $resultCek = $cek->get_result();

  if ($resultCek->num_rows > 0) {
    $stmt2 = $conn->prepare(
      "UPDATE detail_produk SET stok=? WHERE id_toko=? AND id_produk=?"
    );
    $stmt2->bind_param("iii", $stok, $id_toko, $id_produk);
  } else {
    $stmt2 = $conn->prepare(
      "INSERT INTO detail_produk (stok, id_toko, id_produk) VALUES (?, ?, ?)"
    );
    $stmt2->bind_param("iii", $stok, $id_toko, $id_produk);
  }

  if ($stmt2->execute()) {
    $arr = ["result" => "success"];
  } else {
    $arr = ["result" => "error", "message" => "Gagal update data"];
  }
  $cek->close();
  $stmt2->close();
} else {
  $arr = ["result" => "error", "message" => "Gagal update data"];
}
echo json_encode($arr);
$stmt->close();
$conn->close();
?>
