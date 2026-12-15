import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataProduk } from '../data-produk';
import { DataKeranjang } from '../data-keranjang';
import { Login } from '../login';
import { Router } from '@angular/router';
import { ProdukCache, Dexieservice } from '../dexieservice';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit {
  produk: any[] = [];
  searchTerm: string = '';
  isLogin = false;

  // Project UAS
  isOffline = false;
  isLoading = false;
  errorMessage = '';
  timerSubscription: Subscription | undefined;

  constructor(
    private dataProduk: DataProduk,
    private dataKeranjang: DataKeranjang,
    private login: Login,
    private router: Router,
    private dex: Dexieservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
    }
  }

  mulaiTimerKoneksi() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }

    this.timerSubscription = interval(3000).subscribe(() => {
      if (this.isOffline && !this.isLoading) {
        let idToko = localStorage.getItem('app_id_toko');
        if (idToko == null) {
          idToko = '1';
        }
        const idTokoNum = Number(idToko);

        this.dataProduk.getSemuaProduk(idToko).subscribe(
          async (data) => {
            await this.prosesSimpanDanTampil(data, idTokoNum);
            this.isOffline = false;
            this.errorMessage = '';
            this.cdr.markForCheck();
          },
          () => {},
        );
      }
    });
  }

  ionViewWillEnter() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
    } else {
      this.inisialisasiProduk();
      this.mulaiTimerKoneksi();
    }
  }

  ionViewWillLeave() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  async prosesSimpanDanTampil(data: any, idTokoNum: number) {
    this.produk = [];
    const keyAktif: string[] = [];

    for (let i in data) {
      let itemAsli = data[i];
      let idAsli = 0;
      if (itemAsli.idproduk) {
        idAsli = Number(itemAsli.idproduk);
      } else if (itemAsli.id_produk) {
        idAsli = Number(itemAsli.id_produk);
      }

      let stokAsli = 0;
      if (itemAsli.stok) {
        stokAsli = Number(itemAsli.stok);
      }

      const cacheKey = String(idTokoNum) + '_' + String(idAsli);

      const itemCache: ProdukCache = {
        cacheKey: cacheKey,
        idproduk: idAsli,
        id_toko: idTokoNum,
        nama: itemAsli.nama,
        url_gambar: itemAsli.url_gambar,
        harga_beli: Number(itemAsli.harga_beli),
        harga_jual: Number(itemAsli.harga_jual),
        kategori: itemAsli.kategori,
        stok: stokAsli,
      };

      keyAktif.push(cacheKey);
      await this.dex.simpanProduk(itemCache);

      this.produk.push({
        idproduk: idAsli,
        id: String(idAsli),
        nama: itemAsli.nama,
        harga_beli: Number(itemAsli.harga_beli),
        harga_jual: Number(itemAsli.harga_jual),
        stok: stokAsli,
        url_gambar: itemAsli.url_gambar,
        kategori: itemAsli.kategori,
        jumlah: 1,
      });
    }

    const dataLama = await this.dex.getAllProduk(idTokoNum);
    for (let i = 0; i < dataLama.length; i++) {
      let itemLama = dataLama[i];
      let masihAda = false;
      for (let j = 0; j < keyAktif.length; j++) {
        if (keyAktif[j] == itemLama.cacheKey) {
          masihAda = true;
          break;
        }
      }
      if (!masihAda) {
        await this.dex.hapusProduk(itemLama.cacheKey);
      }
    }
  }

  inisialisasiProduk() {
    this.isLoading = true;
    this.errorMessage = '';

    let idToko = localStorage.getItem('app_id_toko');
    if (idToko == null) {
      idToko = '1';
    }

    const idTokoNum = Number(idToko);

    this.dataProduk.getSemuaProduk(idToko).subscribe(
      async (data) => {
        await this.prosesSimpanDanTampil(data, idTokoNum);
        this.isOffline = false;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      async (error) => {
        console.error('Error mengambil data produk:', error);
        this.isOffline = true;
        this.isLoading = false;
        this.errorMessage =
          'Koneksi terputus. Menampilkan data produk terakhir dari penyimpanan lokal.';

        try {
          const dataLokal = await this.dex.getAllProduk(idTokoNum);
          this.produk = [];

          for (let i = 0; i < dataLokal.length; i++) {
            let itemCache = dataLokal[i];
            this.produk.push({
              idproduk: itemCache.idproduk,
              id: String(itemCache.idproduk),
              nama: itemCache.nama,
              harga_beli: itemCache.harga_beli,
              harga_jual: itemCache.harga_jual,
              stok: itemCache.stok,
              url_gambar: itemCache.url_gambar,
              kategori: itemCache.kategori,
              jumlah: 1,
            });
          }
        } catch (err) {
          this.errorMessage =
            'Gagal mengambil data produk dari server maupun penyimpanan lokal.';
        }

        this.cdr.markForCheck();
      },
    );
  }

  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

  filterProduk() {
    if (!this.searchTerm) {
      return this.produk;
    }
    return this.produk.filter((item) =>
      item.nama.toLowerCase().includes(this.searchTerm.toLowerCase()),
    );
  }

  tambahJumlah(item: any) {
    if (item.jumlah < item.stok) {
      item.jumlah++;
    }
  }

  kurangJumlah(item: any) {
    if (item.jumlah > 1) {
      item.jumlah--;
    }
  }

  tambahKeKeranjang(item: any) {
    if (item.stok >= item.jumlah) {
      this.dataKeranjang.tambahItem(
        item.id,
        item.nama,
        Number(item.harga_jual),
        item.jumlah,
      );
      item.jumlah = 1;
    }
  }
}
