import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataTransaksi, TransaksiModel } from '../data-transaksi';
import { Login } from '../login';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage implements OnInit {
  isiTransaksi: TransaksiModel[] = [];
  isLogin = false;
  isLoading = false;
  errorMessage = '';

  constructor(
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
    this.muatTransaksi();
  }

  ionViewWillEnter() {
    if (this.login.isLogin) {
      this.muatTransaksi();
    }
  }

  muatTransaksi() {
    this.isLoading = true;
    this.errorMessage = '';
    const idToko = localStorage.getItem('app_id_toko') ?? '1';

    this.transaksiService.getTransaksiList(idToko).subscribe(
      (data) => {
        this.isiTransaksi = data ?? [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error mengambil data transaksi:', error);
        this.isLoading = false;
        this.errorMessage = 'Gagal mengambil riwayat transaksi dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
  }
}
