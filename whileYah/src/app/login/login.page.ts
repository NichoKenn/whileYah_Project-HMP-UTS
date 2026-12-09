import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Login } from '../login';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  sudahCoba = false;
  hasilCek = false;
  isLoading = false;
  errorMessage = '';
  username = '';
  password = '';

  constructor(
    private login: Login,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    if (this.login.isLogin) {
      this.router.navigate(['/dashboard']);
    }
  }

  ionViewWillEnter() {
    this.username = '';
    this.password = '';
    this.sudahCoba = false;
    this.hasilCek = false;
    this.isLoading = false;
    this.errorMessage = '';
  }

  cekLogin() {
    this.errorMessage = '';
    if (this.username === '' || this.password === '') {
      this.sudahCoba = true;
      this.hasilCek = false;
      this.errorMessage = 'Username dan password wajib diisi!';
      return;
    }

    this.isLoading = true;
    this.sudahCoba = false;

    this.login.loginApi(this.username, this.password).subscribe(
      (response: any) => {
        this.isLoading = false;
        this.sudahCoba = true;
        if (response.result === 'success') {
          this.hasilCek = true;
          this.login.isLogin = true;
          this.login.username = this.username;
          this.login.fullname = response.nama_lengkap ?? '';
          this.login.id_toko = String(response.id_toko ?? '1');

          localStorage.setItem('app_username', this.login.username);
          localStorage.setItem('app_fullname', this.login.fullname);
          localStorage.setItem('app_id_toko', this.login.id_toko);

          alert('Login berhasil! Selamat datang, ' + this.login.fullname);
          this.cdr.detectChanges();
          this.router.navigate(['/dashboard']);
        } else {
          this.hasilCek = false;
          this.errorMessage = 'Username atau password salah!';
          this.cdr.detectChanges();
        }
      },
      (error) => {
        console.error('Error login:', error);
        this.isLoading = false;
        this.sudahCoba = true;
        this.hasilCek = false;
        this.errorMessage = 'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
  }
}
