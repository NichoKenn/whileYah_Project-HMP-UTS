import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataProduk } from '../data-produk';
import { Router } from '@angular/router';
import { Login } from '../login';

@Component({
  selector: 'app-produkbaru',
  templateUrl: './produkbaru.page.html',
  styleUrls: ['./produkbaru.page.scss'],
  standalone: false,
})
export class ProdukbaruPage implements OnInit {
  nama: string = '';
  url: string = '';
  stok: number = 0;
  harga_beli: number = 0;
  harga_jual: number = 0;
  kategori: string = '';

  arr_kategori: string[] = [
    'sembako',
    'camilan',
    'obat',
    'minuman',
    'kebersihan',
  ];

  isSubmitted: boolean = false;
  isLogin = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private dataProduk: DataProduk,
    private router: Router,
    private login: Login,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
    }
  }

  cekValidasi(): boolean {
    return (
      this.nama !== '' &&
      this.stok >= 0 &&
      this.harga_beli > 0 &&
      this.harga_jual > 0 &&
      this.kategori !== ''
    );
  }

  submitProduk() {
    this.isSubmitted = true;
    this.errorMessage = '';

    if (this.cekValidasi()) {
      this.isLoading = true;
      const idToko = Number(localStorage.getItem('app_id_toko') ?? '1');

      this.dataProduk
        .addProduk(
          this.nama,
          this.url,
          Number(this.stok),
          Number(this.harga_beli),
          Number(this.harga_jual),
          this.kategori,
          idToko,
        )
        .subscribe(
          (response: any) => {
            this.isLoading = false;
            if (response.result === 'success') {
              alert('Produk berhasil disimpan!');
              this.nama = '';
              this.url = '';
              this.stok = 0;
              this.harga_beli = 0;
              this.harga_jual = 0;
              this.kategori = '';
              this.isSubmitted = false;
              this.cdr.detectChanges();
              this.router.navigate(['/produk']);
            } else {
              this.errorMessage = response.message || 'Gagal menyimpan data produk.';
              alert(this.errorMessage);
              this.cdr.detectChanges();
            }
          },
          (error) => {
            console.error('Error tambah produk:', error);
            this.isLoading = false;
            this.errorMessage = 'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
            alert(this.errorMessage);
            this.cdr.detectChanges();
          },
        );
    } else {
      console.log('Form belum valid!');
    }
  }
}
