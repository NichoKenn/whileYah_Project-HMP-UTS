import { Injectable } from '@angular/core';

export interface ProdukItem {
  id: string;
  nama: string;
  harga_jual: number;
  jumlah: number;
}

@Injectable({
  providedIn: 'root',
})
export class DataKeranjang {
  keranjangItems: ProdukItem[] = [];

  constructor() {
   const storedKeranjang = localStorage.getItem('app_keranjang');
  if (storedKeranjang != null) {
    this.keranjangItems = JSON.parse(storedKeranjang);
  } else {
    this.keranjangItems = [];
  }
  }

  simpanKeStorage() {
    localStorage.setItem('app_keranjang', JSON.stringify(this.keranjangItems));
  }

  getKeranjang() {
    return this.keranjangItems;
  }

  tambahItem(
    p_id: string,
    p_nama: string,
    p_harga_jual: number,
    p_jumlah: number,
  ) {
    let sudahAda = false;
    for (let i = 0; i < this.keranjangItems.length; i++) {
      if (this.keranjangItems[i].id === p_id) {
        this.keranjangItems[i].jumlah += p_jumlah;
        sudahAda = true;
        break;
      }
    }

    if (!sudahAda) {
      this.keranjangItems.push({
        id: p_id,
        nama: p_nama,
        harga_jual: p_harga_jual,
        jumlah: p_jumlah,
      });
    }
    this.simpanKeStorage();
  }

  hapusItem(index: number) {
    if (index >= 0 && index < this.keranjangItems.length) {
      this.keranjangItems.splice(index, 1);
      this.simpanKeStorage();
    }
  }

  hitungTotal(): number {
    let total = 0;
    for (let i = 0; i < this.keranjangItems.length; i++) {
      total +=
        this.keranjangItems[i].harga_jual * this.keranjangItems[i].jumlah;
    }
    return total;
  }

  kosongkanKeranjang() {
    this.keranjangItems = [];
    localStorage.removeItem('app_keranjang');
  }
}
