import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataKeranjang } from '../data-keranjang';
import { DataTransaksi } from '../data-transaksi';
import { Login } from '../login';
import { Router } from '@angular/router';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage implements OnInit {
  isiKeranjang: any[] = [];
  totalBelanja: number = 0;
  namaPelanggan: string = 'Pelanggan Umum';
  isLogin = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private keranjangService: DataKeranjang,
    private transaksiService: DataTransaksi,
    private login: Login,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
      return;
    }
    this.muatKeranjang();
  }

  ionViewWillEnter() {
    this.muatKeranjang();
  }

  muatKeranjang() {
    this.isiKeranjang = this.keranjangService.getKeranjang();
    this.totalBelanja = this.keranjangService.hitungTotal();
  }

  hapus(index: number) {
    this.keranjangService.hapusItem(index);
    this.muatKeranjang();
  }

  checkout() {
    if (this.isiKeranjang.length === 0) {
      return;
    }
    if (this.namaPelanggan.trim() === '') {
      alert('Nama pelanggan wajib diisi!');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    let strToko = localStorage.getItem('app_id_toko');
    let idToko = 1;
    if (strToko != null) {
      idToko = Number(strToko);
    }

    this.transaksiService
      .tambahTransaksiApi(
        this.namaPelanggan,
        this.totalBelanja,
        idToko,
        this.isiKeranjang,
      )
      .subscribe(
        (response: any) => {
          this.isLoading = false;
          if (response.result === 'success') {
            this.keranjangService.kosongkanKeranjang();
            this.isiKeranjang = [];
            this.totalBelanja = 0;
            this.namaPelanggan = 'Pelanggan Umum';
            alert('Transaksi berhasil disimpan (' + response.nomor_nota + ')!');
            this.cdr.detectChanges();
            this.router.navigate(['/transaksi']);
          } else {
            if (response.message != null) {
              this.errorMessage = response.message;
            } else {
              this.errorMessage = 'Gagal menyimpan transaksi.';
            }
            alert(this.errorMessage);
            this.cdr.detectChanges();
          }
        },
        (error) => {
          console.error('Error checkout transaksi:', error);
          this.isLoading = false;
          this.errorMessage = 'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
          alert(this.errorMessage);
          this.cdr.detectChanges();
        },
      );
  }
}
