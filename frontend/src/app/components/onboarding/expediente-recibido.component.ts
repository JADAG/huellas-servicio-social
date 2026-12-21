import {
  Component,
  OnInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { OnboardingStateService } from '../../services/onboarding-state.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-expediente-recibido',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="onboarding-page-shell expediente-shell">
      <!-- 1. MISMO NAVBAR SUPERIOR DE 4 FASES (100% en verde, ubicado hasta arriba y desaparece UNA SOLA VEZ en estado pendiente) -->
      @if (seqStep !== 'done') {
        <header
          class="onboarding-sticky-header expediente-top-navbar"
          [class.is-fading]="seqStep === 'fading'"
          aria-label="Progreso general: 4 de 4 fases completadas"
        >
          <div class="onboarding-header-inner">
            <div class="onboarding-phase-grid">
              @for (phase of completedPhasesList; track phase.n) {
                <div class="onboarding-phase-col completed">
                  <div class="onboarding-col-title-row">
                    <span class="onboarding-phase-tag">{{ phase.title }}</span>
                    <span class="onboarding-phase-status-text">{{ phase.sub }}</span>
                  </div>
                  <div class="onboarding-bar-track">
                    <div class="onboarding-bar-fill fill-green" style="width: 100%;"></div>
                  </div>
                  <div class="onboarding-subsegments">
                    @for (seg of phase.segments; track $index) {
                      <span class="segment-pill green"></span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </header>
      }

      <!-- Confeti CSS/Canvas ligero disparado una sola vez -->
      @if (showConfettiBurst) {
        <div
          aria-hidden="true"
          style="position: fixed; inset: 0; pointer-events: none; z-index: 9999; overflow: hidden;"
        >
          @for (piece of confettiPieces; track piece.id) {
            <span
              [style.left.%]="piece.left"
              [style.background]="piece.color"
              [style.animationDelay.ms]="piece.delay"
              style="position: absolute; top: -16px; width: 10px; height: 16px; border-radius: 3px; animation: huellasConfettiFall 2.2s ease-out forwards;"
            ></span>
          }
        </div>
        <style>
          @keyframes huellasConfettiFall {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(92vh) rotate(540deg);
              opacity: 0;
            }
          }
        </style>
      }

      <!-- 2. TARJETA CENTRAL DE EXPEDIENTE EN REVISIÓN (SOLO FELICITACIÓN EN PENDIENTE) -->
      <div class="expediente-recibido-viewport">
        <div class="expediente-container-inner expediente-status-pending">
          <div class="expediente-main-card">
            <div class="expediente-top-stripe" aria-hidden="true"></div>

            <div class="expediente-card-body">
              <div class="expediente-brand-row">
                <div class="expediente-brand-center">
                  <span class="expediente-brand-wordmark">Huellas</span>
                  <span class="expediente-brand-sub">
                    {{ userType === 'SS' ? 'SERVICIO SOCIAL · CIUDAD EJEMPLO' : 'VOLUNTARIADO GENERAL · CIUDAD EJEMPLO' }}
                  </span>
                </div>
                <div class="expediente-active-pill">
                  <span class="relative-pulse-box">
                    <span class="pulse-beacon-ping"></span>
                    <span class="pulse-beacon-dot"></span>
                  </span>
                  <span>EXPEDIENTE REGISTRADO (PENDIENTE)</span>
                </div>
              </div>

              <div class="expediente-grid-columns">
                <!-- Columna izquierda -->
                <div class="expediente-col-left">
                  <div class="expediente-status-pill">
                    <span class="status-pulse-dot"></span>
                    <span class="status-pill-text">En revisión por la coordinación</span>
                  </div>

                  <h1 class="expediente-heading-title">
                    ¡Felicidades! Expediente recibido con éxito
                  </h1>

                  <div class="expediente-folio-box">
                    <span class="folio-label">Número de folio:</span>
                    <strong class="folio-code">{{ folio }}</strong>
                    <button
                      type="button"
                      class="folio-copy-btn"
                      (click)="copyFolio()"
                    >
                      <span class="material-symbols-outlined text-sm">
                        {{ isCopied ? 'check' : 'content_copy' }}
                      </span>
                      <span>{{ isCopied ? '¡Copiado!' : 'Copiar' }}</span>
                    </button>
                  </div>

                  <p class="expediente-reassurance-text">
                    Recibimos la totalidad de tus 4 fases. La coordinación de Huellas está revisando tus datos y enlaces de nube; cuando tu solicitud sea aceptada recibirás automáticamente un correo (vía Resend) y una notificación en el sistema con el enlace para descargar tu <strong>Carta de Aceptación y Felicitación</strong>.
                  </p>

                  <div class="expediente-student-meta">
                    <span class="material-symbols-outlined text-sm text-navy">
                      {{ userType === 'SS' ? 'school' : 'volunteer_activism' }}
                    </span>
                    <span class="meta-student-name">{{ fullName }}</span>
                    @if (email) {
                      <span class="meta-student-email">({{ email }})</span>
                    }
                  </div>
                </div>

                <!-- Columna derecha -->
                <div class="expediente-col-right">
                  <div class="expediente-hint-card hint-card-time">
                    <div class="hint-card-icon-wrap icon-green">
                      <span class="material-symbols-outlined">schedule</span>
                    </div>
                    <div class="hint-card-content">
                      <h3 class="hint-card-title">Respuesta en 24 a 48 horas hábiles</h3>
                      <p class="hint-card-body">
                        Las revisiones se atienden en <strong>estricto orden de registro</strong>.
                        Recibirás tu felicitación de aceptación con link de descarga directamente en tu correo y notificaciones.
                      </p>
                    </div>
                  </div>

                  <div class="expediente-hint-card hint-card-email">
                    <div class="hint-card-icon-wrap icon-navy">
                      <span class="material-symbols-outlined">warning</span>
                    </div>
                    <div class="hint-card-content">
                      <h3 class="hint-card-title">NOTA SS — Regla de continuidad</h3>
                      <p class="hint-card-body">
                        <strong>2 meses de inactividad no previamente notificada se solicitará baja</strong>
                        de tu Servicio Social. ¿Algún dato está mal? Escribe a
                        <strong>admision&#64;huellas.example</strong> indicando tu folio.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <hr class="expediente-divider" />

              <div class="expediente-actions-bar">
                <div class="actions-left-group">
                  <a
                    class="btn-expediente-portal"
                    [href]="'mailto:admision@huellas.example?subject=Revision%20Folio%20' + folio"
                  >
                    <span class="material-symbols-outlined">mail</span>
                    <span>Contactar a coordinación</span>
                  </a>
                </div>

                <button
                  type="button"
                  class="btn-expediente-logout"
                  (click)="logout()"
                >
                  <span class="material-symbols-outlined text-sm">logout</span>
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ExpedienteRecibidoComponent implements OnInit, OnDestroy {
  private onboardingService = inject(OnboardingStateService);
  private authService = inject(AuthService);
  private router = inject(Router);

  seqStep: 'green' | 'fading' | 'done' = 'green';
  showConfettiBurst = false;
  isCopied = false;
  private hasPlayedOnce = false;
  private fadeTimer?: ReturnType<typeof setTimeout>;
  private doneTimer?: ReturnType<typeof setTimeout>;
  private confettiEndTimer?: ReturnType<typeof setTimeout>;

  get completedPhasesList() {
    const isSS = this.userType === 'SS';
    return [
      {
        n: 1,
        title: isSS ? '✓ 01 Perfil Académico' : '✓ 01 Perfil Personal',
        sub: '100% Completa',
        segments: [1, 2, 3, 4],
      },
      {
        n: 2,
        title: isSS ? '✓ 02 Inducción 10h' : '✓ 02 Inducción',
        sub: isSS ? '✨ 10h Acreditadas' : '100% Completa',
        segments: [1, 2, 3, 4, 5, 6],
      },
      { n: 3, title: '✓ 03 Sobre Mí', sub: '100% Completa', segments: [1, 2, 3, 4] },
      { n: 4, title: '✓ 04 Documentos', sub: '100% Completa', segments: [1, 2, 3] },
    ];
  }

  readonly confettiPieces = Array.from({ length: 42 }).map((_, idx) => ({
    id: idx,
    left: (idx * 2.4) % 100,
    delay: (idx % 7) * 90,
    color: ['#24366f', '#334c91', '#7bbf4f', '#5ca83a', '#cbe7bb'][idx % 5],
  }));

  get folio(): string {
    return this.onboardingService.state.expediente.folio || 'SS-261025-01';
  }

  get userType(): 'SS' | 'VG' {
    return this.onboardingService.state.phase1.userType || 'SS';
  }

  get fullName(): string {
    const p1 = this.onboardingService.state.phase1;
    const combined = `${p1.names || ''} ${p1.apellidoPaterno || ''} ${p1.apellidoMaterno || ''}`.trim();
    return combined || 'Aspirante Registrado Huellas';
  }

  get email(): string {
    return this.onboardingService.state.phase1.email || '';
  }

  ngOnInit(): void {
    // Ejecutar la secuencia del navbar verde + confeti UNA SOLA VEZ en estado pendiente
    if (this.hasPlayedOnce) return;
    this.hasPlayedOnce = true;
    this.seqStep = 'green';

    this.fadeTimer = setTimeout(() => {
      this.seqStep = 'fading';
    }, 1100);

    this.doneTimer = setTimeout(() => {
      this.seqStep = 'done';
      this.showConfettiBurst = true;
      this.onboardingService.setExpedienteState({ playCompletionSequence: false });
      this.confettiEndTimer = setTimeout(() => {
        this.showConfettiBurst = false;
      }, 2400);
    }, 1750);
  }

  ngOnDestroy(): void {
    if (this.fadeTimer) clearTimeout(this.fadeTimer);
    if (this.doneTimer) clearTimeout(this.doneTimer);
    if (this.confettiEndTimer) clearTimeout(this.confettiEndTimer);
  }

  copyFolio(): void {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(this.folio).then(() => {
        this.isCopied = true;
        setTimeout(() => (this.isCopied = false), 2000);
      });
    }
  }

  logout(): void {
    this.authService.logout().then(() => {
      this.router.navigate(['/auth/login']);
    });
  }
}
