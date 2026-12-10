import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ItemTransaksi {
  id_produk: number;
  nama: string;
  url_gambar: string;
  kategori: string;
  jumlah: number;
  harga_beli: number;
  harga_jual: number;
  subtotal: number;
}

export interface PelangganTransaksi {
  nama: string;
}

export interface TokoTransaksi {
  id_toko: number;
  nama: string;
  alamat: string;
}

export interface TransaksiModel {
  id_transaksi: number;
  nomor_nota: string;
  tanggal: string;
  total_bayar: number;
  id_toko: number;
  pelanggan: PelangganTransaksi;
  toko: TokoTransaksi;
  items: ItemTransaksi[];
}

@Injectable({
  providedIn: 'root',
})
export class DataTransaksi {
  private baseUrl = 'https://ubaya.fun/hybrid/160424032/simobile/';

  constructor(private http: HttpClient) {}

  getTransaksiList(idToko: number | string = 1): Observable<TransaksiModel[]> {
    return this.http.get<TransaksiModel[]>(
      this.baseUrl + 'transaksi.php?id_toko=' + idToko,
    );
  }

  tambahTransaksiApi(
    namaPelanggan: string,
    totalBayar: number,
    idToko: number,
    items: any[],
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('tanggal', this.getWaktuSekarang());
    body.set('total_bayar', totalBayar.toString());
    body.set('nama_pelanggan', namaPelanggan);
    body.set('id_toko', idToko.toString());
    body.set('items', JSON.stringify(items));
    const urlEncodedData = body.toString();

    return this.http.post(
      this.baseUrl + 'new_transaksi.php',
      urlEncodedData,
      { headers },
    );
  }

  getTanggalHariIni(): string {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    return y + '-' + m + '-' + d;
  }

  getWaktuSekarang(): string {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return this.getTanggalHariIni() + ' ' + h + ':' + min + ':' + s;
  }

  jumlahProdukTerjualHariIni(daftarTransaksi: TransaksiModel[]): number {
    const today = this.getTanggalHariIni();
    let jumlah = 0;
    for (let trx of daftarTransaksi) {
      if (trx.tanggal && trx.tanggal.substring(0, 10) === today) {
        for (let item of trx.items) {
          jumlah += Number(item.jumlah);
        }
      }
    }
    return jumlah;
  }

  hitungTotalTransaksiHariIni(daftarTransaksi: TransaksiModel[]): number {
    let total = 0;
    const today = this.getTanggalHariIni();
    for (let trx of daftarTransaksi) {
      if (trx.tanggal && trx.tanggal.substring(0, 10) === today) {
        total += Number(trx.total_bayar);
      }
    }
    return total;
  }

  hitungTotalModalHariIni(daftarTransaksi: TransaksiModel[]): number {
    let modal = 0;
    const today = this.getTanggalHariIni();
    for (let trx of daftarTransaksi) {
      if (trx.tanggal && trx.tanggal.substring(0, 10) === today) {
        for (let item of trx.items) {
          modal += Number(item.jumlah) * Number(item.harga_beli);
        }
      }
    }
    return modal;
  }

  hitungKeuntunganHariIni(daftarTransaksi: TransaksiModel[]): number {
    return (
      this.hitungTotalTransaksiHariIni(daftarTransaksi) -
      this.hitungTotalModalHariIni(daftarTransaksi)
    );
  }

  cariProdukTerlaris(daftarTransaksi: TransaksiModel[]): string {
    let penjualanProduk: any = {};
    let namaProdukMap: any = {};
    const today = this.getTanggalHariIni();

    for (let trx of daftarTransaksi) {
      if (trx.tanggal && trx.tanggal.substring(0, 10) === today) {
        for (let item of trx.items) {
          const id = String(item.id_produk);
          if (!penjualanProduk[id]) {
            penjualanProduk[id] = 0;
            namaProdukMap[id] = item.nama;
          }
          penjualanProduk[id] += Number(item.jumlah);
        }
      }
    }

    let maxJumlah = 0;
    let idTerlaris = '';

    for (let id in penjualanProduk) {
      if (penjualanProduk[id] > maxJumlah) {
        maxJumlah = penjualanProduk[id];
        idTerlaris = id;
      }
    }

    if (idTerlaris !== '') {
      return namaProdukMap[idTerlaris];
    }

    return '-';
  }
}