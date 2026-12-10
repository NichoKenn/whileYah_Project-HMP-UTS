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
try {
  if (isset($password_baru) && $password_baru != "") {
    $stmt = $conn->prepare(
      "UPDATE pengguna SET nama_lengkap=?, email=?, nomor_telepon=?, password=? WHERE id_pengguna=?"
    );
    $stmt->bind_param("ssssi", $nama_lengkap, $email, $nomor_telepon, $password_baru, $id_pengguna);
  } else {
    $stmt = $conn->prepare(
      "UPDATE pengguna SET nama_lengkap=?, email=?, nomor_telepon=? WHERE id_pengguna=?"
    );
    $stmt->bind_param("sssi", $nama_lengkap, $email, $nomor_telepon, $id_pengguna);
  }

  if ($stmt->execute()) {
    $arr = ["result" => "success"];
  } else {
    $arr = ["result" => "error", "message" => "Gagal update data pengguna"];
  }
  $stmt->close();
} catch (Exception $e) {
  $arr = ["result" => "error", "message" => "Gagal update data pengguna"];
}

echo json_encode($arr);
$conn->close();
?>
