import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from '../../core/models';
import { SubscriptionsService } from '../../core/services/subscriptions.service';
import { Bag } from '../../shared/bag';
import { SolesPipe } from '../../shared/soles.pipe';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const dateFmt = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
const shortFmt = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

/** Mi cuenta (PWA): suscripciones, entregas e historial. Datos simulados. */
@Component({
  selector: 'app-cuenta',
  imports: [ReactiveFormsModule, Bag, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:beforeinstallprompt)': 'onInstallPrompt($event)' },
  template: `
    <section class="section acc">
      <div class="wrap">
        @if (subs.user(); as u) {
          <div class="acc__head">
            <div>
              <p class="eyebrow">Mi cuenta</p>
              <h1>Hola, {{ u.name }}</h1>
            </div>
            <div class="acc__tools">
              @if (installable()) {
                <button type="button" class="btn btn--ghost" (click)="install()">Instalar la app</button>
              } @else {
                <p class="hint">Agrégala a tu inicio desde el menú del navegador para usarla como app.</p>
              }
              <button type="button" class="logout" (click)="subs.logout()">Cerrar sesión</button>
            </div>
          </div>

          <h2 class="h">Mis suscripciones</h2>
          <ul class="subs">
            @for (s of subs.subscriptions(); track s.id) {
              @let info = subs.productOf(s);
              <li class="sub" [class.is-paused]="s.status === 'pausada'">
                <div class="sub__bag"><app-bag [product]="info.product" /></div>
                <div class="sub__main">
                  <div class="sub__title">
                    <h3>{{ s.dogName }} · {{ info.product.name }}</h3>
                    <span class="chip" [class.chip--cta]="s.status === 'pausada'">{{ s.status === 'activa' ? 'Activa' : 'Pausada' }}</span>
                  </div>
                  <p class="sub__next">
                    @if (s.status === 'activa') { Próxima entrega: <strong>{{ long(s.nextDelivery) }}</strong> } @else { Sin entregas hasta que la reactives }
                  </p>
                  <div class="sub__controls">
                    <div class="ctl">
                      <span class="ctl__label" [id]="'f-' + s.id">Frecuencia</span>
                      <div class="options" role="group" [attr.aria-labelledby]="'f-' + s.id">
                        @for (w of weeks; track w) {
                          <button type="button" class="fchip" [attr.aria-pressed]="s.everyWeeks === w" (click)="subs.setFrequency(s.id, w)">{{ w }} sem</button>
                        }
                      </div>
                    </div>
                    <div class="ctl">
                      <span class="ctl__label">Cantidad · {{ info.presentation.label }}</span>
                      <div class="qty">
                        <button type="button" (click)="subs.setQty(s.id, s.qty - 1)" [disabled]="s.qty <= 1" aria-label="Quitar una bolsa">−</button>
                        <span aria-live="polite">{{ s.qty }}</span>
                        <button type="button" (click)="subs.setQty(s.id, s.qty + 1)" aria-label="Agregar una bolsa">+</button>
                      </div>
                    </div>
                    <div class="ctl ctl--price"><span class="ctl__label">Por entrega</span><strong class="price">{{ info.price | soles }}</strong></div>
                  </div>
                  <div class="sub__actions">
                    @if (s.status === 'activa') {
                      <button type="button" class="btn btn--ghost" (click)="skip(s)">Omitir próxima entrega</button>
                    }
                    <button type="button" class="btn" [class.btn--cta]="s.status === 'pausada'" (click)="subs.togglePause(s.id)">{{ s.status === 'activa' ? 'Pausar' : 'Reactivar' }}</button>
                  </div>
                  @if (notice()?.id === s.id) { <p class="notice" role="status">{{ notice()!.text }}</p> }
                </div>
              </li>
            }
          </ul>

          <h2 class="h">Historial de pedidos</h2>
          <div class="table-wrap">
            <table class="hist">
              <thead><tr><th scope="col">Pedido</th><th scope="col">Fecha</th><th scope="col">Detalle</th><th scope="col">Total</th><th scope="col">Estado</th></tr></thead>
              <tbody>
                @for (o of subs.history; track o.number) {
                  <tr><td>{{ o.number }}</td><td>{{ short(o.date) }}</td><td>{{ o.items }}</td><td class="price">{{ o.total | soles }}</td><td><span class="chip">{{ o.status }}</span></td></tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="login">
            <div>
              <p class="eyebrow">Mi cuenta</p>
              <h1>Tus entregas, en tu bolsillo</h1>
              <p class="lede">Pausa, omite o cambia la frecuencia de tus suscripciones. Instálala en tu celular como una app.</p>
            </div>
            <form [formGroup]="form" (ngSubmit)="login()" novalidate>
              <div class="field">
                <label for="acc-email">Correo</label>
                <input id="acc-email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com" />
              </div>
              <div class="field">
                <label for="acc-pass">Contraseña</label>
                <input id="acc-pass" type="password" formControlName="password" autocomplete="current-password" />
              </div>
              <button type="submit" class="btn btn--cta btn--block">Ingresar</button>
              <p class="hint">Demo: entra con cualquier dato para ver la cuenta de ejemplo.</p>
            </form>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .acc { padding-top: clamp(40px, 6vw, 72px); min-height: 70vh; }
    h1 { font-size: var(--t-h2); }
    .acc__head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 24px; margin-bottom: 48px; }
    .acc__tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; max-width: 460px; }
    .logout { min-height: 44px; border: 0; background: none; font: 600 .9375rem var(--font-text); text-decoration: underline; cursor: pointer; }
    .h { font-size: 1.75rem; margin: 0 0 20px; }
    .subs { list-style: none; margin: 0 0 56px; padding: 0; display: grid; gap: 20px; }
    .sub { display: grid; grid-template-columns: 140px 1fr; gap: 28px; padding: 28px; border-radius: var(--radius); background: var(--paper); transition: opacity 200ms var(--ease); }
    .sub.is-paused .sub__bag { opacity: .45; filter: grayscale(.6); }
    .sub__title { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .sub h3 { font: 600 1.5rem/1.2 var(--font-display); }
    .sub__next { margin: 6px 0 20px; color: var(--muted); }
    .sub__next strong { color: var(--ink); text-transform: capitalize; }
    .sub__controls { display: flex; flex-wrap: wrap; gap: 20px 32px; padding: 16px 0; border-block: 1px solid var(--line); }
    .ctl { display: grid; gap: 8px; }
    .ctl__label { font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
    .ctl--price strong { font: 600 1.5rem/44px var(--font-display); }
    .fchip { min-height: 44px; padding: 8px 16px; border: 1.5px solid var(--line); border-radius: 999px; background: var(--paper); font: 600 .875rem var(--font-text); cursor: pointer; }
    .fchip:hover { border-color: var(--ink); }
    .fchip[aria-pressed='true'] { background: var(--ink); border-color: var(--ink); color: #fff; }
    .qty { display: inline-flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; }
    .qty button { width: 44px; height: 44px; border: 0; background: none; font-size: 1.25rem; border-radius: 50%; cursor: pointer; }
    .qty button:hover:not([disabled]) { background: var(--surface); }
    .qty button[disabled] { opacity: .35; cursor: not-allowed; }
    .qty span { min-width: 28px; text-align: center; font-weight: 700; }
    .sub__actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; }
    .notice { margin-top: 12px; font-weight: 600; color: var(--green); }
    .table-wrap { overflow-x: auto; }
    .hist { width: 100%; min-width: 620px; border-collapse: collapse; background: var(--paper); border-radius: var(--radius); overflow: hidden; }
    .hist th, .hist td { padding: 14px 18px; text-align: left; border-bottom: 1px solid var(--line); }
    .hist th { font-size: .75rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
    .login { display: grid; grid-template-columns: 1fr 420px; gap: clamp(32px, 6vw, 96px); align-items: center; }
    .login h1 { margin-bottom: 16px; }
    .login form { display: grid; gap: 16px; padding: 32px; border-radius: var(--radius); background: var(--paper); }
    @media (max-width: 860px) { .login { grid-template-columns: 1fr; } }
    @media (max-width: 600px) { .sub { grid-template-columns: 1fr; padding: 20px; } .sub__bag { width: 96px; } }
  `,
})
export class Cuenta {
  protected readonly subs = inject(SubscriptionsService);
  protected readonly weeks = [2, 4, 6] as const;
  protected readonly installable = signal(false);
  protected readonly notice = signal<{ id: string; text: string } | null>(null);
  private deferred: InstallPrompt | null = null;
  protected readonly form = inject(NonNullableFormBuilder).group({ email: ['', Validators.email], password: [''] });

  protected login(): void {
    this.subs.login(this.form.getRawValue().email);
  }

  protected skip(s: Subscription): void {
    this.subs.skipNext(s.id);
    const next = this.subs.subscriptions().find((x) => x.id === s.id)!.nextDelivery;
    this.notice.set({ id: s.id, text: `Listo: la próxima entrega pasa al ${this.long(next)}.` });
  }

  protected onInstallPrompt(e: Event): void {
    e.preventDefault();
    this.deferred = e as InstallPrompt;
    this.installable.set(true);
  }

  protected async install(): Promise<void> {
    if (!this.deferred) return;
    await this.deferred.prompt();
    this.deferred = null;
    this.installable.set(false);
  }

  protected long(iso: string): string {
    return dateFmt.format(toDate(iso));
  }

  protected short(iso: string): string {
    return shortFmt.format(toDate(iso));
  }
}

function toDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
