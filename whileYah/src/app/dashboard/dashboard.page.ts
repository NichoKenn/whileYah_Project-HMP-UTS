import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataProduk } from '../data-produk';
import { DataTransaksi, TransaksiModel } from '../data-transaksi';
import { Router } from '@angular/router';
import { Login } from '../login';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit {
  produk: any[] = [];
  daftarTransaksi: TransaksiModel[] = [];
  isLogin = false;
  isLoading = false;
  isLoadingProduk = false;
  isLoadingTransaksi = false;
  errorMessage = '';

  constructor(
    private dataProduk: DataProduk,
    private dataTransaksi: DataTransaksi,
    private router: Router,
    private login: Login,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
      return;
    }
    this.refreshData();
  }

  ionViewWillEnter() {
    if (this.login.isLogin) {
      this.refreshData();
    }
  }

  refreshData() {
    this.isLoadingProduk = true;
    this.isLoadingTransaksi = true;
    this.isLoading = true;
    this.errorMessage = '';
    const idToko = localStorage.getItem('app_id_toko') ?? '1';

    this.dataProduk.getSemuaProduk(idToko).subscribe(
      (data) => {
        this.produk = data ?? [];
        this.isLoadingProduk = false;
        this.isLoading = this.isLoadingProduk || this.isLoadingTransaksi;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error mengambil produk dashboard:', error);
        this.errorMessage = 'Gagal memuat data dashboard dari server.';
        this.isLoadingProduk = false;
        this.isLoading = this.isLoadingProduk || this.isLoadingTransaksi;
        this.cdr.detectChanges();
      },
    );

    this.dataTransaksi.getTransaksiList(idToko).subscribe(
      (data) => {
        this.daftarTransaksi = data ?? [];
        this.isLoadingTransaksi = false;
        this.isLoading = this.isLoadingProduk || this.isLoadingTransaksi;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error mengambil transaksi dashboard:', error);
        this.errorMessage = 'Gagal memuat ringkasan transaksi dari server.';
        this.isLoadingTransaksi = false;
        this.isLoading = this.isLoadingProduk || this.isLoadingTransaksi;
        this.cdr.detectChanges();
      },
    );
  }

  jumlahProduk(): number {
    return this.produk.length;
  }

  totalTransaksi(): number {
    return this.dataTransaksi.hitungTotalTransaksiHariIni(this.daftarTransaksi);
  }

  totalModal(): number {
    return this.dataTransaksi.hitungTotalModalHariIni(this.daftarTransaksi);
  }

  totalUntung(): number {
    return this.dataTransaksi.hitungKeuntunganHariIni(this.daftarTransaksi);
  }

  produkTerlaris(): string {
    return this.dataTransaksi.cariProdukTerlaris(this.daftarTransaksi);
  }

  jumlahProdukTerjual(): number {
    return this.dataTransaksi.jumlahProdukTerjualHariIni(this.daftarTransaksi);
  }
}
