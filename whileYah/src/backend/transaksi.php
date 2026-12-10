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

if (isset($_GET['id_toko'])) {
  $id_toko = $_GET['id_toko'];
  $sql = "SELECT transaksi.*, toko.nama AS nama_toko, toko.alamat AS alamat_toko
          FROM transaksi
          INNER JOIN toko ON transaksi.id_toko = toko.id_toko
          WHERE transaksi.id_toko = ?
          ORDER BY transaksi.id_transaksi DESC";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("i", $id_toko);
} else {
  $sql = "SELECT transaksi.*, toko.nama AS nama_toko, toko.alamat AS alamat_toko
          FROM transaksi
          INNER JOIN toko ON transaksi.id_toko = toko.id_toko
          ORDER BY transaksi.id_transaksi DESC";
  $stmt = $conn->prepare($sql);
}

$stmt->execute();
$result = $stmt->get_result();

$data = array();
if ($result->num_rows > 0) {
  while ($row = $result->fetch_assoc()) {
    $id_trx = $row['id_transaksi'];

    $stmtItem = $conn->prepare(
      "SELECT detail_transaksi.id_produk, produk.nama, produk.url_gambar, produk.kategori,
              detail_transaksi.jumlah, detail_transaksi.harga_beli, produk.harga_jual, detail_transaksi.subtotal
       FROM detail_transaksi
       INNER JOIN produk ON detail_transaksi.id_produk = produk.id_produk
       WHERE detail_transaksi.id_transaksi = ?"
    );
    $stmtItem->bind_param("i", $id_trx);
    $stmtItem->execute();
    $resItem = $stmtItem->get_result();

    $items = array();
    if ($resItem->num_rows > 0) {
      while ($itemRow = $resItem->fetch_assoc()) {
        $items[] = $itemRow;
      }
    }
    $stmtItem->close();

    $data[] = [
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
}

echo json_encode($data);
$stmt->close();
$conn->close();
?>
