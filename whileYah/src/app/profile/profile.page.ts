import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Login } from '../login';
import { Router } from '@angular/router';
import { AnimationController } from '@ionic/angular';
import { DataProfil } from '../data-profil';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  namaPengguna: string = '';
  isLogin = false;
  isLoading = false;
  errorMessage = '';

  idPengguna: number = 0;
  username: string = '';
  namaLengkap: string = '';
  email: string = '';
  nomorTelepon: string = '';
  passwordBaru: string = '';

  idToko: number = 1;
  tokoNama: string = '';
  tokoAlamat: string = '';
  tokoBio: string = '';
  tokoJamBuka: string = '';
  tokoJamTutup: string = '';
  tokoInstagram: string = '';

  constructor(
    private login: Login,
    private router: Router,
    private animationCtrl: AnimationController,
    private dataProfil: DataProfil,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.isLogin = this.login.isLogin;
    if (!this.isLogin) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadProfil();
  }

  ionViewWillEnter() {
    if (this.login.isLogin) {
      this.loadProfil();
    }
  }

  ionViewDidEnter() {
    this.profilIn();
    this.LeftFade();
    this.rightFade();
  }

  loadProfil() {
    this.isLoading = true;
    this.errorMessage = '';
    const userLogin = localStorage.getItem('app_username') ?? this.login.username;
    const tokoLogin = localStorage.getItem('app_id_toko') ?? '1';
    this.idToko = Number(tokoLogin);

    this.dataProfil.getPenggunaByUsername(userLogin).subscribe(
      (data) => {
        if (data && data.length > 0) {
          const user = data[0];
          this.idPengguna = Number(user.id_pengguna);
          this.username = user.username;
          this.namaLengkap = user.nama_lengkap;
          this.namaPengguna = user.nama_lengkap;
          this.email = user.email;
          this.nomorTelepon = user.nomor_telepon;
          this.idToko = Number(user.id_toko);
        }
        this.loadToko(this.idToko);
      },
      (error) => {
        console.error('Error mengambil data pengguna:', error);
        this.isLoading = false;
        this.errorMessage = 'Gagal mengambil data profil dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
  }

  loadToko(idToko: number) {
    this.dataProfil.getTokoById(idToko).subscribe(
      (data) => {
        if (data && data.length > 0) {
          const toko = data[0];
          this.tokoNama = toko.nama;
          this.tokoAlamat = toko.alamat;
          this.tokoBio = toko.bio;
          this.tokoJamBuka = toko.jam_buka;
          this.tokoJamTutup = toko.jam_tutup;
          this.tokoInstagram = toko.instagram;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error mengambil data toko:', error);
        this.isLoading = false;
        this.errorMessage = 'Gagal mengambil info toko dari server. Pastikan koneksi internet aktif.';
        this.cdr.detectChanges();
      },
    );
  }

  simpanPengguna() {
    if (this.namaLengkap === '' || this.email === '' || this.nomorTelepon === '') {
      alert('Nama lengkap, email, dan nomor telepon wajib diisi!');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.dataProfil
      .updatePengguna(
        this.idPengguna,
        this.namaLengkap,
        this.email,
        this.nomorTelepon,
        this.passwordBaru,
      )
      .subscribe(
        (response: any) => {
          this.isLoading = false;
          if (response.result === 'success') {
            this.namaPengguna = this.namaLengkap;
            this.login.fullname = this.namaLengkap;
            localStorage.setItem('app_fullname', this.namaLengkap);
            this.passwordBaru = '';
            alert('Info pribadi berhasil diperbarui!');
            this.cdr.detectChanges();
          } else {
            this.errorMessage = response.message || 'Gagal memperbarui info pribadi.';
            alert(this.errorMessage);
            this.cdr.detectChanges();
          }
        },
        (error) => {
          console.error('Error update pengguna:', error);
          this.isLoading = false;
          this.errorMessage = 'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
          alert(this.errorMessage);
          this.cdr.detectChanges();
        },
      );
  }

  simpanToko() {
    if (this.tokoNama === '' || this.tokoAlamat === '') {
      alert('Nama toko dan alamat wajib diisi!');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.dataProfil
      .updateToko(
        this.idToko,
        this.tokoNama,
        this.tokoAlamat,
        this.tokoBio,
        this.tokoJamBuka,
        this.tokoJamTutup,
        this.tokoInstagram,
      )
      .subscribe(
        (response: any) => {
          this.isLoading = false;
          if (response.result === 'success') {
            alert('Info profil toko berhasil diperbarui!');
            this.cdr.detectChanges();
          } else {
            this.errorMessage = response.message || 'Gagal memperbarui info toko.';
            alert(this.errorMessage);
            this.cdr.detectChanges();
          }
        },
        (error) => {
          console.error('Error update toko:', error);
          this.isLoading = false;
          this.errorMessage = 'Gagal terhubung ke server. Pastikan koneksi internet aktif.';
          alert(this.errorMessage);
          this.cdr.detectChanges();
        },
      );
  }

  profilIn() {
    const avatarElement = document.querySelector('#myAvatar') as HTMLElement;
    if (!avatarElement) return;
    const animation = this.animationCtrl
      .create()
      .addElement(avatarElement)
      .duration(1000)
      .iterations(1)
      .keyframes([
        { offset: 0, transform: 'rotateY(360deg) scale(1)', opacity: '0' },
        { offset: 0.3, transform: 'rotateY(0deg) scale(1.2)', opacity: '1' },
        { offset: 0.5, transform: 'rotateY(0deg) scale(1.2)', opacity: '1' },
        { offset: 0.7, transform: 'rotateY(0deg) scale(1)', opacity: '1' },
      ]);
    animation.fill('forwards').play();
  }

  LeftFade() {
    const avatarElement = document.querySelector('#infoProfil') as HTMLElement;
    if (!avatarElement) return;
    const animation = this.animationCtrl
      .create()
      .addElement(avatarElement)
      .duration(300)
      .iterations(1)
      .keyframes([
        { offset: 0, transform: 'translate(-30px, 0px)', opacity: '0' },
        { offset: 0.5, transform: 'translate(-15px, 0px)', opacity: '1' },
        { offset: 1, transform: 'translate(0px, 0px)', opacity: '1' },
      ]);
    animation.fill('forwards').play();
  }

  rightFade() {
    const avatarElement = document.querySelector('#infoPribadi') as HTMLElement;
    if (!avatarElement) return;
    const animation = this.animationCtrl
      .create()
      .addElement(avatarElement)
      .duration(300)
      .iterations(1)
      .keyframes([
        { offset: 0, transform: 'translate(30px, 0px)', opacity: '0' },
        { offset: 0.5, transform: 'translate(15px, 0px)', opacity: '1' },
        { offset: 1, transform: 'translate(0px, 0px)', opacity: '1' },
      ]);
    animation.fill('forwards').play();
  }
}
