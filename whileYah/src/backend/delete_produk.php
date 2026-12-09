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
$cek = $conn->prepare("SELECT * FROM detail_transaksi WHERE id_produk=?");
$cek->bind_param("i", $id_produk);
$cek->execute();
$resultCek = $cek->get_result();

if ($resultCek->num_rows > 0) {
  $arr = ["result" => "error", "message" => "Produk sudah ada di transaksi, tidak bisa dihapus"];
} else {
  $stmt1 = $conn->prepare("DELETE FROM detail_produk WHERE id_produk=?");
  $stmt1->bind_param("i", $id_produk);
  $stmt1->execute();
  $stmt1->close();

  $stmt = $conn->prepare("DELETE FROM produk WHERE id_produk=?");
  $stmt->bind_param("i", $id_produk);
  if ($stmt->execute()) {
    $arr = ["result" => "success"];
  } else {
    $arr = ["result" => "error", "message" => "Gagal menghapus data"];
  }
  $stmt->close();
}

echo json_encode($arr);
$cek->close();
$conn->close();
?>
