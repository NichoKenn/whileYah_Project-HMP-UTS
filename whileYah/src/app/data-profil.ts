import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CabangToko {
  id_toko: number;
  nama: string;
  alamat: string;
  jam_buka: string;
  jam_tutup: string;
  latitude: number;
  longitude: number;
}

@Injectable({
  providedIn: 'root',
})
export class DataProfil {
  private baseUrl = 'https://ubaya.fun/hybrid/160424032/simobile/';

  constructor(private http: HttpClient) {}

  getSemuaCabang(): Observable<any> {
    return this.http.get(this.baseUrl + 'get_location.php');
  }

  getPenggunaByUsername(username: string): Observable<any> {
    return this.http.get(this.baseUrl + 'pengguna.php?username=' + username);
  }

  getTokoById(idToko: number | string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id', idToko.toString());
    const urlEncodedData = body.toString();

    return this.http.post(this.baseUrl + 'toko.php', urlEncodedData, {
      headers,
    });
  }

  updatePengguna(
    idPengguna: number,
    namaLengkap: string,
    email: string,
    nomorTelepon: string,
    passwordBaru: string = '',
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id_pengguna', idPengguna.toString());
    body.set('nama_lengkap', namaLengkap);
    body.set('email', email);
    body.set('nomor_telepon', nomorTelepon);
    body.set('password_baru', passwordBaru);
    const urlEncodedData = body.toString();

    return this.http.post(
      this.baseUrl + 'update_pengguna.php',
      urlEncodedData,
      { headers },
    );
  }

  updateToko(
    idToko: number,
    nama: string,
    alamat: string,
    bio: string,
    jamBuka: string,
    jamTutup: string,
    instagram: string,
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id_toko', idToko.toString());
    body.set('nama', nama);
    body.set('alamat', alamat);
    body.set('bio', bio);
    body.set('jam_buka', jamBuka);
    body.set('jam_tutup', jamTutup);
    body.set('instagram', instagram);
    const urlEncodedData = body.toString();

    return this.http.post(this.baseUrl + 'update_toko.php', urlEncodedData, {
      headers,
    });
  }
}
