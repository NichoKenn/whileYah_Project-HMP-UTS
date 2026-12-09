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

$id = $_GET['id'];
$sql = "SELECT * FROM produk WHERE id_produk=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$data = $result->fetch_assoc();

$sql2 = "SELECT detail_produk.*, toko.nama AS nama_toko
         FROM detail_produk
         INNER JOIN toko ON detail_produk.id_toko = toko.id_toko
         WHERE detail_produk.id_produk=?";
$stmt2 = $conn->prepare($sql2);
$stmt2->bind_param("i", $id);
$stmt2->execute();
$result2 = $stmt2->get_result();
$detail_stok = array();
if ($result2->num_rows > 0) {
    while ($row = $result2->fetch_assoc()) {
        $detail_stok[] = $row;
    }
}
$data['detail_stok'] = $detail_stok;

echo json_encode($data);
$stmt->close();
$stmt2->close();
$conn->close();
?>
