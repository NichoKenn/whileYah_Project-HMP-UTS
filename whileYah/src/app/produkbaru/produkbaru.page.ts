import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataProduk } from '../data-produk';
import { Router } from '@angular/router';
import { Login } from '../login';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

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

  base64: any;
  imageType: string = 'URL';
  // isAlertOpen = false;

  async captureImage() {
    this.errorMessage = '';
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });
      const base64Image = 'data:image/png;base64,' + image.base64String;
      this.base64 = base64Image;
      this.cdr.markForCheck();
    } catch (error: any) {
      console.error('Error kamera:', error);
      let pesan = '';
      if (error && error.message) {
        pesan = String(error.message).toLowerCase();
      } else {
        pesan = String(error).toLowerCase();
      }

      if (pesan.includes('cancel')) {
        this.errorMessage = 'Pengambilan foto dibatalkan.';
      } else {
        this.errorMessage =
          'Izin akses kamera ditolak atau kamera tidak tersedia. Silakan izinkan kamera di pengaturan atau pilih opsi URL.';
        alert(this.errorMessage);
      }

      this.cdr.markForCheck();
    }
  }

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
      return;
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
      if (this.imageType == 'Camera' && !this.base64) {
        this.errorMessage = 'Silakan ambil foto produk terlebih dahulu.';
        alert(this.errorMessage);
        return;
      }

      this.isLoading = true;
      const idToko = Number(localStorage.getItem('app_id_toko') ?? '1');

      if (this.imageType == 'Camera') {
        const namaBersih = this.nama.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
        const namaFile = namaBersih + '_' + Date.now();
        this.url =
          'https://ubaya.fun/hybrid/160424032/simobile/images/' +
          namaFile +
          '.png';
        this.dataProduk.uploadImage(namaFile, this.base64).subscribe(
          (response: any) => {
            if (response.result === 'success') {
              alert('photo uploaded');
              this.simpanProdukApi(idToko);
            } else {
              this.isLoading = false;
              this.errorMessage = 'Gagal upload foto produk.';
              alert(this.errorMessage);
              this.cdr.markForCheck();
            }
          },
          (error) => {
            console.error('Error upload foto:', error);
            this.isLoading = false;
            this.errorMessage =
              'Gagal upload foto ke server. Pastikan koneksi internet aktif.';
            alert(this.errorMessage);
            this.cdr.markForCheck();
          },
        );
      } else {
        this.simpanProdukApi(idToko);
      }
    } else {
      console.log('Form belum valid!');
    }
  }

  simpanProdukApi(idToko: number) {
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
            this.base64 = '';
            this.stok = 0;
            this.harga_beli = 0;
            this.harga_jual = 0;
            this.kategori = '';
            this.isSubmitted = false;
            this.cdr.markForCheck();
            this.router.navigate(['/produk']);
          } else {
            this.errorMessage =
              response.message || 'Gagal menyimpan data produk.';
            alert(this.errorMessage);
            this.cdr.markForCheck();
          }
        },
        (error) => {
          console.error('Error tambah produk:', error);
          this.isLoading = false;
          this.errorMessage =
            'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
          alert(this.errorMessage);
          this.cdr.markForCheck();
        },
      );
  }
}
