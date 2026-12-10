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
  "UPDATE toko SET nama=?, alamat=?, bio=?, jam_buka=?, jam_tutup=?, instagram=? WHERE id_toko=?"
);
$stmt->bind_param("ssssssi", $nama, $alamat, $bio, $jam_buka, $jam_tutup, $instagram, $id_toko);

if ($stmt->execute()) {
  $arr = ["result" => "success"];
} else {
  $arr = ["result" => "error", "message" => "Gagal update data toko"];
}

echo json_encode($arr);
$stmt->close();
$conn->close();
?>
