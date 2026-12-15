import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataProduk } from '../data-produk';
import { Login } from '../login';

@Component({
  selector: 'app-produkdetail',
  templateUrl: './produkdetail.page.html',
  styleUrls: ['./produkdetail.page.scss'],
  standalone: false,
})
export class ProdukdetailPage implements OnInit {
  id = 0;
  isLogin = false;
  produk: any = {};
  isLoading: boolean = false;
  errorMessage: string = '';
  deleteErrorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private dataProduk: DataProduk,
    private login: Login,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
    } else {
      this.route.params.subscribe((params) => {
        this.id = Number(params['id']);
        if (this.id > 0) {
          this.loadDetail();
        }
      });
    }
  }

  ionViewWillEnter() {
    if (this.login.isLogin && this.id > 0) {
      this.loadDetail();
    }
  }

  loadDetail() {
    this.isLoading = true;
    this.errorMessage = '';
    this.deleteErrorMessage = '';

    this.dataProduk.produkDetail(this.id).subscribe(
      (data) => {
        if (data && data.id_produk) {
          this.produk = data;
        } else {
          this.produk = {};
          this.errorMessage = 'Data produk tidak ditemukan.';
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error mengambil detail produk:', error);
        this.isLoading = false;
        this.errorMessage =
          'Gagal mengambil detail produk dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
  }

  deleteProduk(id: any) {
    if (!confirm('Yakin ingin menghapus produk ' + this.produk.nama + '?')) {
      return;
    }

    this.isLoading = true;
    this.deleteErrorMessage = '';

    this.dataProduk.deleteProduk(Number(id)).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.result === 'success') {
          alert('Produk berhasil dihapus!');
          this.cdr.detectChanges();
          this.router.navigate(['/produk']);
        } else {
          this.deleteErrorMessage =
            response.message || 'Gagal menghapus produk.';
          alert(this.deleteErrorMessage);
          this.cdr.detectChanges();
        }
      },
      (error) => {
        console.error('Error hapus produk:', error);
        this.isLoading = false;
        this.deleteErrorMessage =
          'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
        alert(this.deleteErrorMessage);
        this.cdr.detectChanges();
      },
    );
  }
}
