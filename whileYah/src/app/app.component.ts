import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { DataProfil } from './data-profil';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(
    public router: Router,
    private dataProfil: DataProfil,
  ) {
    const savedTheme = localStorage.getItem('app_theme');

    if (savedTheme === 'dark') {
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    }

    defineCustomElements(window);
  }

  ngOnInit() {
    this.dataProfil.getSemuaCabang().subscribe(
      (data) => {},
      (error) => {
        this.router.navigate(['/offline']);
      },
    );
  }
}
