import { Service } from '@angular/core';
import Dexie from 'dexie';

export interface ProdukCache {
  idproduk: number;
  nama: string;
  url_gambar: string;
  harga_beli: number;
  harga_jual: number;
  kategori: string;
  stok: number;
}
@Service()
export class Dexieservice extends Dexie {
    produkStore:any;
   constructor() {
    super('SimobileDB');
    this.version(1).stores({
      produkStore: 'idproduk, nama, kategori',
    });
    this.produkStore = this.table('produkStore');
  }
  async simpanProduk(item: ProdukCache):Promise<void> {
    const existingItem= await this.produkStore
    .where('idproduk')
    .equals(item.idproduk)
    .first();
    if(existingItem) {
        await this.produkStore.update(item.idproduk, {
            nama:item.nama,
            url_gambar: item.url_gambar,
            harga_beli:item.harga_beli,
            harga_jual:item.harga_jual,
            kategori: item.kategori,
            stok: item.stok
        });
    } else {
        await this.produkStore.add(item);
    }
  }
  async getAllProduk(): Promise<ProdukCache[]>{
    return this.produkStore.toArray();
  }
}
