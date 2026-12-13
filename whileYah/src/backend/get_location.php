<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

$conn = new mysqli("localhost", "hybrid_160424032", "ubaya", "hybrid_160424032");
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

if (isset($_GET['id'])) {
    $id = $_GET['id'];
    $stmt = $conn->prepare("SELECT id_toko, nama, alamat, jam_buka, jam_tutup, latitude, longitude FROM toko WHERE id_toko = ?");
    $stmt->bind_param("i", $id);
} else {
    $stmt = $conn->prepare("SELECT id_toko, nama, alamat, jam_buka, jam_tutup, latitude, longitude FROM toko");
}

$stmt->execute();
$result = $stmt->get_result();

$data = array();
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
$stmt->close();
$conn->close();
