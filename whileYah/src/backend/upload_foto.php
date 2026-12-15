<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

if (!isset($_POST['base64']) || !isset($_POST['name'])) {
  echo json_encode(array("result" => "fail", "error" => "Parameter base64 atau name tidak lengkap"));
  exit;
}

$base64Image = $_POST['base64'];
$parts = explode(';', $base64Image);
if (count($parts) < 2) {
  echo json_encode(array("result" => "fail", "error" => "Format base64 tidak valid"));
  exit;
}
$dataParts = explode(',', $parts[1]);
if (count($dataParts) < 2) {
  echo json_encode(array("result" => "fail", "error" => "Data base64 tidak valid"));
  exit;
}

$imageData = base64_decode($dataParts[1]);
$safeName = preg_replace('/[^a-zA-Z0-9_-]/', '_', $_POST['name']);
$filename = $safeName . '.png';
$savePath = 'images/';

$hasil = file_put_contents($savePath . $filename, $imageData);
if ($hasil !== false) {
  echo json_encode(array("result" => "success", "filename" => $filename));
} else {
  echo json_encode(array("result" => "fail", "error" => "Gagal menyimpan file gambar ke server"));
}
