import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ParticlesBgComponent } from '../../components/particles-bg/particles-bg.component';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink, ParticlesBgComponent],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = false;

  // UI helpers
  currentYear = new Date().getFullYear();
  errorMsg = '';

  async submit() {
    if (this.loading) return;
    this.loading = true;
    this.errorMsg = '';

    try {
      await this.auth.login(this.email, this.password); // guarda token
      // Ajusta la ruta según tu app ( '/', '/tickets', etc.)
      await this.router.navigate(['/tickets']);
    } catch (err: any) {
      const status = err?.status ?? 0;
      this.errorMsg = status === 401
        ? 'Usuario o contraseña inválidos.'
        : 'No se pudo iniciar sesión. Inténtalo más tarde.';

      const dlg = document.getElementById('loginErrorDialog') as HTMLDialogElement | null;
      dlg?.showModal();
      console.error('Login error ▶', err);
    } finally {
      this.loading = false;
    }
  }

  closeDialog() {
    const dlg = document.getElementById('loginErrorDialog') as HTMLDialogElement | null;
    dlg?.close();
  }
}
