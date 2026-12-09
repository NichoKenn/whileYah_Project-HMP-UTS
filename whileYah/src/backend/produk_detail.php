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

$id=$_GET['id'];
$sql = "SELECT * FROM produk where id_produk=?";

$result = $conn->query($sql);
$data = $result->fetch_assoc();
$sql = "SELECT * FROM detail_produk where produk_id_produk=$id";
$result = $conn->query($sql);
$instructions = array();
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $instructions[] = $row;
    }
}
$data['instructions']=$instructions;
echo json_encode($data);
$conn->close();
?>

