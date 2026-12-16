import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DataProduk } from '../data-produk';
import { Login } from '../login';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-editproduk',
  templateUrl: './editproduk.page.html',
  styleUrls: ['./editproduk.page.scss'],
  standalone: false,
})
export class EditprodukPage implements OnInit {
  id: number = 0;
  isSubmitted: boolean = false;
  isLogin = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  nama: string = '';
  url_gambar: string = '';
  harga_beli: number = 0;
  harga_jual: number = 0;
  stok: number = 0;
  kategori: string = '';

  arr_kategori: string[] = [
    'sembako',
    'camilan',
    'obat',
    'minuman',
    'kebersihan',
  ];

  base64: any;
  imageType: string = 'URL';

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
    private route: ActivatedRoute,
    private router: Router,
    private dataProduk: DataProduk,
    private login: Login,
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
          this.loadProduk();
        }
      });
    }
  }

  loadProduk() {
    this.isLoading = true;
    this.errorMessage = '';
    const idToko = Number(localStorage.getItem('app_id_toko') ?? '1');

    this.dataProduk.produkDetail(this.id).subscribe(
      (data) => {
        if (data && data.id_produk) {
          this.nama = data.nama;
          this.url_gambar = data.url_gambar ?? '';
          this.harga_beli = Number(data.harga_beli);
          this.harga_jual = Number(data.harga_jual);
          this.kategori = data.kategori;
          this.stok = 0;
          if (data.detail_stok) {
            for (let ds of data.detail_stok) {
              if (Number(ds.id_toko) === idToko) {
                this.stok = Number(ds.stok);
                break;
              }
            }
          }
        } else {
          this.errorMessage = 'Data produk tidak ditemukan.';
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error memuat data edit produk:', error);
        this.isLoading = false;
        this.errorMessage =
          'Gagal mengambil data produk dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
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

  simpanEdit() {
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
        this.url_gambar =
          'https://ubaya.fun/hybrid/160424032/simobile/images/' +
          namaFile +
          '.png';
        this.dataProduk.uploadImage(namaFile, this.base64).subscribe(
          (response: any) => {
            if (response.result === 'success') {
              alert('photo uploaded');
              this.editProdukApi(idToko);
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
        this.editProdukApi(idToko);
      }
    } else {
      console.log('Form belum valid!');
    }
  }

  editProdukApi(idToko: number) {
    this.dataProduk
      .updateProduk(
        this.id,
        this.nama,
        this.url_gambar,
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
            alert('Edit data produk sukses, data telah diubah!');
            this.isSubmitted = false;
            this.cdr.detectChanges();
            this.router.navigate(['/produk']);
          } else {
            this.errorMessage =
              response.message || 'Gagal mengupdate data produk.';
            alert(this.errorMessage);
            this.cdr.detectChanges();
          }
        },
        (error) => {
          console.error('Error update produk:', error);
          this.isLoading = false;
          this.errorMessage =
            'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
          alert(this.errorMessage);
          this.cdr.detectChanges();
        },
      );
  }
}
