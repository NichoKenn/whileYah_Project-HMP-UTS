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
  currentStorageKey: string = '';

  constructor() {
    this.cekDanMuatStorage();
  }

  getStorageKey(): string {
    let idToko = localStorage.getItem('app_id_toko');
    if (idToko == null || idToko === '') {
      idToko = '1';
    }
    return 'app_keranjang_' + idToko;
  }

  cekDanMuatStorage() {
    const key = this.getStorageKey();
    if (key != this.currentStorageKey) {
      this.currentStorageKey = key;
      const storedKeranjang = localStorage.getItem(key);
      if (storedKeranjang != null && storedKeranjang != '') {
        this.keranjangItems = JSON.parse(storedKeranjang);
      } else {
        this.keranjangItems = [];
      }
    }
  }

  resetMemori() {
    this.keranjangItems = [];
    this.currentStorageKey = '';
  }

  simpanKeStorage() {
    const key = this.getStorageKey();
    this.currentStorageKey = key;
    localStorage.setItem(key, JSON.stringify(this.keranjangItems));
  }

  getKeranjang() {
    this.cekDanMuatStorage();
    return this.keranjangItems;
  }

  tambahItem(
    p_id: string,
    p_nama: string,
    p_harga_jual: number,
    p_jumlah: number,
  ) {
    this.cekDanMuatStorage();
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
    this.cekDanMuatStorage();
    if (index >= 0 && index < this.keranjangItems.length) {
      this.keranjangItems.splice(index, 1);
      this.simpanKeStorage();
    }
  }

  hitungTotal(): number {
    this.cekDanMuatStorage();
    let total = 0;
    for (let i = 0; i < this.keranjangItems.length; i++) {
      total +=
        this.keranjangItems[i].harga_jual * this.keranjangItems[i].jumlah;
    }
    return total;
  }

  kosongkanKeranjang() {
    const key = this.getStorageKey();
    this.keranjangItems = [];
    this.currentStorageKey = key;
    localStorage.removeItem(key);
  }
}
