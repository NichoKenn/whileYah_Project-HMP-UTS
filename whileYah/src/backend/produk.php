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

$id_toko = isset($_GET['id_toko']) ? $_GET['id_toko'] : 1;
$sql = "SELECT produk.*, detail_produk.stok
        FROM produk
        LEFT JOIN detail_produk ON produk.id_produk = detail_produk.id_produk AND detail_produk.id_toko = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id_toko);
$stmt->execute();
$result = $stmt->get_result();

$data = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}
echo json_encode($data);
$stmt->close();
$conn->close();
?>
