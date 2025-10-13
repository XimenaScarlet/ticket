import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  errorMsg = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    confirm: ['', [Validators.required, Validators.minLength(4)]],
  });

  get f() { return this.form.controls; }

  async submit() {
    if (this.form.invalid || this.loading) return;
    if (this.form.value.password !== this.form.value.confirm) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    const { name, email, password } = this.form.value as { name: string; email: string; password: string };

    try {
      await this.auth.register(email, password, name);
      // si tu API devuelve token en el register te deja ya logueada;
      // si no, te mando al login para entrar.
      this.router.navigate(['/login']);
    } catch (e: any) {
      this.errorMsg = e?.message || 'No se pudo crear la cuenta.';
    } finally {
      this.loading = false;
    }
  }
}
