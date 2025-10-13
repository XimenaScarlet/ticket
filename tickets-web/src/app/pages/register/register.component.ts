import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ParticlesBgComponent } from '../../components/particles-bg/particles-bg.component';

@Component({
  standalone: true,
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink, ParticlesBgComponent],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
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
      // Si tu API solo pide email y password, omite name
      await this.auth.register(this.email, this.password);

      // Tras registrarse, envía directo al sistema de tickets (o a '/')
      await this.router.navigate(['/tickets']);
    } catch (err: any) {
      const status = err?.status ?? 0;
      this.errorMsg = status === 409
        ? 'El email ya está registrado.'
        : 'No se pudo completar el registro. Inténtalo más tarde.';

      const dlg = document.getElementById('registerErrorDialog') as HTMLDialogElement | null;
      dlg?.showModal();
      console.error('Register error ▶', err);
    } finally {
      this.loading = false;
    }
  }

  closeDialog() {
    const dlg = document.getElementById('registerErrorDialog') as HTMLDialogElement | null;
    dlg?.close();
  }
}
