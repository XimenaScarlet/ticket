import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AuthResponse {
  token: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = '/api';            // pasa por el proxy a http://localhost:5185
  private readonly tokenKey = 'auth_token';

  constructor(private http: HttpClient) {}

  // ===== Token helpers =====
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  private setToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  // ===== Error helper =====
  private async getHttpErrorMessage(err: any): Promise<string> {
    if (err instanceof HttpErrorResponse) {
      try {
        if (typeof err.error === 'string' && err.error.trim()) return err.error;
        if (err.error && typeof err.error === 'object') {
          return err.error.message || err.error.error || JSON.stringify(err.error);
        }
      } catch {}
      return err.statusText || 'Error';
    }
    return (err?.message as string) || 'Error';
  }

  // ===== Auth calls (HttpClient) =====
  async login(email: string, password: string): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.API}/auth/login`, { email, password })
      );
      if (res?.token) this.setToken(res.token);
    } catch (e) {
      throw new Error(await this.getHttpErrorMessage(e));
    }
  }

  async register(email: string, password: string, name?: string): Promise<void> {
    // Tu API (según Swagger) solo requiere email/password.
    // Si envías "name", no pasa nada: el backend puede ignorarlo.
    const body: any = { email, password };
    if (name) body.name = name;

    try {
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.API}/auth/register`, body)
      );
      // Si el backend devuelve token al registrarse, lo guardamos:
      if (res?.token) this.setToken(res.token);
    } catch (e) {
      throw new Error(await this.getHttpErrorMessage(e));
    }
  }

  // ===== Helper para peticiones autenticadas =====
  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders(
      token ? { Authorization: `Bearer ${token}` } : {}
    );
  }
}
