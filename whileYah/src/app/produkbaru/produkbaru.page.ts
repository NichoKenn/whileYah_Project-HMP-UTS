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

  base64: any
  imageType: string = 'URL'
  isAlertOpen = false;

  async captureImage() {
    const image = await Camera.getPhoto({
      quality: 50,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera,
    });
    const base64Image = 'data:image/png;base64,' + image.base64String;
    this.base64 = base64Image;
  }

  constructor(
    private dataProduk: DataProduk,
    private router: Router,
    private login: Login,
    private cdr: ChangeDetectorRef,
  ) { }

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

      if (this.imageType == 'Camera') {
        this.url = "https://ubaya.fun/hybrid/160424032/simobile/images/" + this.nama + ".png"
        this.dataProduk.uploadImage(this.nama, this.base64).subscribe(
          (response: any) => {
            if (response.result === 'success') {
              alert("photo uploaded");
            }
          }
        )
      }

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
