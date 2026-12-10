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
$sql = "SELECT transaksi.*, toko.nama AS nama_toko, toko.alamat AS alamat_toko
        FROM transaksi
        INNER JOIN toko ON transaksi.id_toko = toko.id_toko
        WHERE transaksi.id_transaksi = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

$data = array();
if ($row) {
  $stmt2 = $conn->prepare(
    "SELECT detail_transaksi.id_produk, produk.nama, produk.url_gambar, produk.kategori,
            detail_transaksi.jumlah, detail_transaksi.harga_beli, produk.harga_jual, detail_transaksi.subtotal
     FROM detail_transaksi
     INNER JOIN produk ON detail_transaksi.id_produk = produk.id_produk
     WHERE detail_transaksi.id_transaksi = ?"
  );
  $stmt2->bind_param("i", $id);
  $stmt2->execute();
  $result2 = $stmt2->get_result();

  $items = array();
  if ($result2->num_rows > 0) {
    while ($itemRow = $result2->fetch_assoc()) {
      $items[] = $itemRow;
    }
  }
  $stmt2->close();

  $data = [
    "id_transaksi" => $row['id_transaksi'],
    "nomor_nota" => $row['nomor_nota'],
    "tanggal" => $row['tanggal'],
    "total_bayar" => $row['total_bayar'],
    "id_toko" => $row['id_toko'],
    "pelanggan" => [
      "nama" => $row['nama_pelanggan']
    ],
    "toko" => [
      "id_toko" => $row['id_toko'],
      "nama" => $row['nama_toko'],
      "alamat" => $row['alamat_toko']
    ],
    "items" => $items
  ];
}

echo json_encode($data);
$stmt->close();
$conn->close();
?>
