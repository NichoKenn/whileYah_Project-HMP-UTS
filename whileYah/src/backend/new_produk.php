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
   "INSERT INTO produk (nama, url_gambar, harga_beli, harga_jual, kategori) VALUES (?, ?, ?, ?, ?)"
);

$stmt->bind_param("ssiis", $nama, $url_gambar, $harga_beli, $harga_jual, $kategori);
if ($stmt->execute()) {
   $id_produk = $conn->insert_id;
   $resToko = $conn->query("SELECT id_toko FROM toko");
   $berhasilStok = true;

   if ($resToko->num_rows > 0) {
      while ($row = $resToko->fetch_assoc()) {
         $tokoSekarang = $row['id_toko'];
         $stokAwal = ($tokoSekarang == $id_toko) ? $stok : 0;

         $stmt2 = $conn->prepare(
            "INSERT INTO detail_produk (id_toko, id_produk, stok) VALUES (?, ?, ?)"
         );
         $stmt2->bind_param("iii", $tokoSekarang, $id_produk, $stokAwal);
         if (!$stmt2->execute()) {
            $berhasilStok = false;
         }
         $stmt2->close();
      }
   }

   if ($berhasilStok) {
      $arr = ["result" => "success"];
   } else {
      $arr = ["result" => "error", "message" => "Gagal simpan data"];
   }
} else {
   $arr = ["result" => "error", "message" => "Gagal simpan data"];
}
echo json_encode($arr);
$stmt->close();
$conn->close();
?>
