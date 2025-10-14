import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  errorMsg = '';

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

  get f() { return this.form.controls; }

  async submit() {
    if (this.form.invalid || this.loading) return;
    this.errorMsg = '';
    this.loading = true;
    const { email, password } = this.form.value as { email: string; password: string };

    try {
      await this.auth.login(email, password);
      this.router.navigate(['/']);
    } catch (e: any) {
      this.errorMsg = e?.error?.message || 'Credenciales inválidas. Inténtalo de nuevo.';
    } finally {
      this.loading = false;
    }
  }
}
