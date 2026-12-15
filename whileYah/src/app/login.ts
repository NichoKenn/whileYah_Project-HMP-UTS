import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DataKeranjang } from './data-keranjang';

@Injectable({
  providedIn: 'root',
})
export class Login {
  isLogin = false;
  username = '';
  fullname = '';
  id_toko = '';

  constructor(
    private http: HttpClient,
    private dataKeranjang: DataKeranjang,
  ) {
    this.username = localStorage.getItem('app_username') ?? '';
    this.fullname = localStorage.getItem('app_fullname') ?? '';
    this.id_toko = localStorage.getItem('app_id_toko') ?? '';
    this.isLogin = this.username !== '';
  }

  loginApi(p_username: string, p_password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('username', p_username);
    body.set('password', p_password);
    const urlEncodedData = body.toString();

    return this.http.post(
      'https://ubaya.fun/hybrid/160424032/simobile/login.php',
      urlEncodedData,
      { headers },
    );
  }

  logout() {
    this.isLogin = false;
    this.username = '';
    this.fullname = '';
    this.id_toko = '';
    localStorage.removeItem('app_username');
    localStorage.removeItem('app_fullname');
    localStorage.removeItem('app_id_toko');
    this.dataKeranjang.resetMemori();
  }
}
