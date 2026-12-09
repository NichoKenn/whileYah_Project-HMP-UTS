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
$sql = "SELECT * FROM pengguna WHERE username = ? AND password = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ss",$username,$password);
$stmt->execute();
$result = $stmt->get_result();
if($result->num_rows > 0){
	$row = $result->fetch_assoc();
	$data = ["result" => "success", "nama_lengkap" => $row['nama_lengkap'], "id_toko" => $row['id_toko']];
} else{
	$data = ["result" => "failed"];
}

echo json_encode($data);
$conn->close();
?>
