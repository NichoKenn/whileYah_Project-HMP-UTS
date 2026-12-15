import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Login } from '../login';
import { DataProfil } from '../data-profil';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage implements OnInit {
  isLogin = false;
  isLoading = false;
  pesanStatus = '';

  constructor(
    private router: Router,
    private login: Login,
    private dataProfil: DataProfil,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    this.pesanStatus = '';
  }

  ionViewWillEnter() {
    this.isLogin = this.login.isLogin;
    this.isLoading = false;
    this.pesanStatus = '';
    this.cdr.markForCheck();
  }

  cobaLagi() {
    this.isLoading = true;
    this.pesanStatus = '';
    this.cdr.markForCheck();

    this.dataProfil.getSemuaCabang().subscribe(
      (data) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        if (this.login.isLogin) {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/login']);
        }
      },
      (error) => {
        this.isLoading = false;
        this.pesanStatus =
          'Koneksi internet masih terputus atau server belum dapat dijangkau.';
        this.cdr.markForCheck();
      },
    );
  }

  bukaProdukOffline() {
    this.router.navigate(['/produk']);
  }
}
