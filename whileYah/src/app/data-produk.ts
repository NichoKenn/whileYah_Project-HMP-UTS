import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataProduk {
  private baseUrl = 'https://ubaya.fun/hybrid/160424032/simobile/';

  constructor(private http: HttpClient) {}

  getSemuaProduk(idToko: number | string = 1): Observable<any> {
    return this.http.get(this.baseUrl + 'produk.php?id_toko=' + idToko);
  }

  produkDetail(id: number | string): Observable<any> {
    return this.http.get(this.baseUrl + 'produk_detail.php?id=' + id);
  }

  addProduk(
    p_nama: string,
    p_url: string,
    p_stok: number,
    p_harga_beli: number,
    p_harga_jual: number,
    p_kategori: string,
    p_id_toko: number = 1,
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('nama', p_nama);
    body.set('url_gambar', p_url);
    body.set('stok', p_stok.toString());
    body.set('harga_beli', p_harga_beli.toString());
    body.set('harga_jual', p_harga_jual.toString());
    body.set('kategori', p_kategori);
    body.set('id_toko', p_id_toko.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.baseUrl + 'new_produk.php', urlEncodedData, {
      headers,
    });
  }

  updateProduk(
    p_id: number,
    p_nama: string,
    p_url: string,
    p_stok: number,
    p_harga_beli: number,
    p_harga_jual: number,
    p_kategori: string,
    p_id_toko: number = 1,
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id_produk', p_id.toString());
    body.set('nama', p_nama);
    body.set('url_gambar', p_url);
    body.set('stok', p_stok.toString());
    body.set('harga_beli', p_harga_beli.toString());
    body.set('harga_jual', p_harga_jual.toString());
    body.set('kategori', p_kategori);
    body.set('id_toko', p_id_toko.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.baseUrl + 'update_produk.php', urlEncodedData, {
      headers,
    });
  }

  deleteProduk(p_id: number): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id_produk', p_id.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.baseUrl + 'delete_produk.php', urlEncodedData, {
      headers,
    });
  }

  uploadImage(p_name: string, p_base64: string) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('name', p_name.toString());
    body.set('base64', p_base64.toString());
    const urlEncodedData = body.toString();
    return this.http.post(this.baseUrl + 'upload_foto.php', urlEncodedData, {
      headers,
    });
  }
}
