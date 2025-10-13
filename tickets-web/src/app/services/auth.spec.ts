import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface AuthResponse { token: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  // El dev-server con proxy manda /api/* a http://localhost:5185
  private base = '/api/auth';
  private _token = signal<string | null>(localStorage.getItem('token'));

  constructor(private http: HttpClient) {}

  token() { return this._token(); }
  isAuthenticated() { return !!this._token(); }

  async register(email: string, password: string) {
    const res = await firstValueFrom(this.http.post<AuthResponse>(`${this.base}/register`, { email, password }));
    this._token.set(res.token);
    localStorage.setItem('token', res.token);
    return res;
  }

  async login(email: string, password: string) {
    const res = await firstValueFrom(this.http.post<AuthResponse>(`${this.base}/login`, { email, password }));
    this._token.set(res.token);
    localStorage.setItem('token', res.token);
    return res;
  }

  logout() {
    this._token.set(null);
    localStorage.removeItem('token');
  }
}
