import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataProfil, CabangToko } from '../data-profil';
import * as L from 'leaflet';
import { Login } from '../login';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage implements OnInit {
  lat: number = -7.3204;
  lon: number = 112.7675;
  map: any;
  markerLokasi: any;
  isInit = false;

  daftarCabang: any[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private dataProfil: DataProfil,
    private login: Login,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    if (!this.login.isLogin) {
      this.router.navigate(['/login']);
      return;
    }
    this.getCoordinates();
    this.loadCabang();
  }

  ionViewDidEnter() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }

  getCoordinates() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.lat = position.coords.latitude;
          this.lon = position.coords.longitude;
          if (!this.isInit) {
            this.initializeMap();
            this.isInit = true;
          }
          this.loadCabang();
          this.cdr.markForCheck();
        },
        (error) => {
          console.error('Error getting location', error);
          // Tetap tampilkan peta & cabang meski izin GPS ditolak
          if (!this.isInit) {
            this.initializeMap();
            this.isInit = true;
          }
          this.loadCabang();
          this.cdr.markForCheck();
        },
      );
    } else {
      console.error('Geolocation is not supported in this browser.');
      if (!this.isInit) {
        this.initializeMap();
        this.isInit = true;
      }
      this.loadCabang();
    }
  }

  initializeMap() {
    this.map = L.map('map').setView([this.lat, this.lon], 12);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] },
    );
    googleStreets.addTo(this.map);

    var markerIconUser = L.icon({
      iconUrl:
        'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });

    this.markerLokasi = L.marker([this.lat, this.lon], {
      icon: markerIconUser,
    }).bindPopup('<b>Lokasi Anda Saat Ini</b>');
    this.markerLokasi.addTo(this.map);

    setTimeout(() => {
      this.map.invalidateSize();
    }, 300);
  }

  loadCabang() {
    this.isLoading = true;
    this.errorMessage = '';

    this.dataProfil.getSemuaCabang().subscribe(
      (data) => {
        this.daftarCabang = data ?? [];
        this.isLoading = false;

        var markerIconToko = L.icon({
          iconUrl:
            'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
        });

        for (let cabang of this.daftarCabang) {
          const latCabang = Number(cabang.latitude);
          const lonCabang = Number(cabang.longitude);

          const markerCabang = L.marker([latCabang, lonCabang], {
            icon: markerIconToko,
          }).bindPopup(
            '<b>' +
              cabang.nama +
              '</b><br>' +
              'Alamat: ' +
              cabang.alamat +
              '<br>' +
              'Jam Operasional: ' +
              cabang.jam_buka +
              ' - ' +
              cabang.jam_tutup,
          );
          markerCabang.addTo(this.map);
        }

        // Arahkan kamera ke cabang pertama supaya langsung terlihat
        if (this.daftarCabang.length > 0) {
          this.map.flyTo(
            [
              Number(this.daftarCabang[0].latitude),
              Number(this.daftarCabang[0].longitude),
            ],
            12,
          );
        }

        this.cdr.markForCheck();
      },
      (error) => {
        console.error('Error mengambil lokasi cabang:', error);
        this.isLoading = false;
        this.errorMessage =
          'Gagal memuat lokasi cabang dari server. Pastikan koneksi internet aktif.';
        this.cdr.markForCheck();
      },
    );
  }

  fokusCabang(cabang: any) {
    if (this.map) {
      this.map.flyTo([Number(cabang.latitude), Number(cabang.longitude)], 15);
    }
  }
}
