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

if (isset($_GET['username'])) {
  $user_login = $_GET['username'];
  $sql = "SELECT * FROM pengguna WHERE username=?";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("s", $user_login);
} else {
  $id = $_GET['id'];
  $sql = "SELECT * FROM pengguna WHERE id_pengguna=?";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("i", $id);
}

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
