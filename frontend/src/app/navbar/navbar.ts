import { Component, signal, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit {
  backendStatus = signal<'ok' | 'error'>('error');

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getHello().subscribe({
      next: () => this.backendStatus.set('ok'),
      error: () => this.backendStatus.set('error')
    });
  }
}
