import { Service } from '@angular/core';
import Dexie from 'dexie';

export interface ProdukCache {
  cacheKey: string;
  idproduk: number;
  id_toko: number;
  nama: string;
  url_gambar: string;
  harga_beli: number;
  harga_jual: number;
  kategori: string;
  stok: number;
}

@Service()
export class Dexieservice extends Dexie {
  produkStore: Dexie.Table<ProdukCache, string>;
  constructor() {
    super('SimobileDB');
    this.version(1).stores({
      produkStore: 'idproduk, nama, kategori',
    });
    this.version(2).stores({
      produkStore: 'idproduk, id_toko, nama, kategori',
    });
    this.version(3).stores({
      produkStore: 'idproduk, id_toko, nama, kategori',
      produkTokoStore: 'cacheKey, id_toko, idproduk, nama, kategori',
    });
    this.produkStore = this.table('produkTokoStore');
  }
  async simpanProduk(item: ProdukCache): Promise<void> {
    const existingItem = await this.produkStore
      .where('cacheKey')
      .equals(item.cacheKey)
      .first();
    if (existingItem) {
      await this.produkStore.update(item.cacheKey, {
        id_toko: item.id_toko,
        idproduk: item.idproduk,
        nama: item.nama,
        url_gambar: item.url_gambar,
        harga_beli: item.harga_beli,
        harga_jual: item.harga_jual,
        kategori: item.kategori,
        stok: item.stok,
      });
    } else {
      await this.produkStore.add(item);
    }
  }
  async hapusProduk(cacheKey: string): Promise<void> {
    await this.produkStore.delete(cacheKey);
  }
  async getAllProduk(idToko: number): Promise<ProdukCache[]> {
    return this.produkStore.where('id_toko').equals(idToko).toArray();
  }
}
