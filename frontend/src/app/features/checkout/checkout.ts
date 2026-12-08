import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlateLine, PlateService, SHIPPING } from '../../core/services/plate.service';
import { SolesPipe } from '../../shared/soles.pipe';

type Zone = keyof typeof SHIPPING;

/** Checkout simulado: no cobra ni envía datos. F2: pasarela peruana con tokenización. */
@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section co">
      <div class="wrap">
        @if (order(); as o) {
          <div class="done" role="status">
            <span class="done__tick" aria-hidden="true">✓</span>
            <p class="eyebrow">Pedido {{ o.number }}</p>
            <h1>¡Gracias, {{ o.name }}! Tu pedido está en camino.</h1>
            <p class="lede">Te enviamos la confirmación a {{ o.email }}. Pagaste <strong class="price">{{ o.total | soles }}</strong>.
              @if (o.hasSubscription) { Tus suscripciones quedaron activas: puedes pausarlas o cambiarlas desde tu cuenta. }
            </p>
            <div class="done__actions">
              <a routerLink="/cuenta" class="btn btn--cta">Ir a mi cuenta</a>
              <a routerLink="/" class="btn btn--ghost">Volver al inicio</a>
            </div>
            <p class="hint">Demo: no se realizó ningún cobro.</p>
          </div>
        } @else if (plate.lines().length === 0) {
          <h1>No hay nada que pagar</h1>
          <p class="lede"><a routerLink="/catalogo">Ver alimentos</a></p>
        } @else {
          <h1>Finalizar compra</h1>
          <div class="grid">
            <form [formGroup]="form" (ngSubmit)="pay()" novalidate>
              <fieldset>
                <legend>Tus datos</legend>
                <div class="row">
                  <div class="field">
                    <label for="co-name">Nombre</label>
                    <input id="co-name" formControlName="name" autocomplete="name" [attr.aria-invalid]="bad('name')" />
                    @if (bad('name')) { <p class="error">Escribe tu nombre.</p> }
                  </div>
                  <div class="field">
                    <label for="co-email">Correo</label>
                    <input id="co-email" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="bad('email')" />
                    @if (bad('email')) { <p class="error">Escribe un correo válido.</p> }
                  </div>
                </div>
              </fieldset>
              <fieldset>
                <legend>Entrega</legend>
                <div class="options">
                  <label class="option"><input type="radio" formControlName="zone" value="lima" /><span>Lima Metropolitana · 24 a 48 h</span></label>
                  <label class="option"><input type="radio" formControlName="zone" value="provincias" /><span>Provincias · 3 a 5 días</span></label>
                </div>
                <div class="row">
                  <div class="field">
                    <label for="co-district">{{ zone() === 'lima' ? 'Distrito' : 'Ciudad' }}</label>
                    <input id="co-district" formControlName="district" autocomplete="address-level2" [attr.aria-invalid]="bad('district')" />
                    @if (bad('district')) { <p class="error">Indica el {{ zone() === 'lima' ? 'distrito' : 'ciudad' }}.</p> }
                  </div>
                  <div class="field">
                    <label for="co-address">Dirección</label>
                    <input id="co-address" formControlName="address" autocomplete="street-address" [attr.aria-invalid]="bad('address')" />
                    @if (bad('address')) { <p class="error">Indica la dirección de entrega.</p> }
                  </div>
                </div>
              </fieldset>
              <fieldset>
                <legend>Pago</legend>
                <div class="options">
                  <label class="option"><input type="radio" formControlName="method" value="tarjeta" /><span>Tarjeta</span></label>
                  <label class="option"><input type="radio" formControlName="method" value="yape" [attr.disabled]="hasSubscription() ? true : null" /><span>Yape / Plin</span></label>
                </div>
                @if (hasSubscription()) { <p class="hint">Las suscripciones se cobran con tarjeta en cada entrega.</p> }
                <p class="hint mock">Pasarela simulada: no ingreses datos reales.</p>
              </fieldset>
              <button type="submit" class="btn btn--cta btn--block" [disabled]="paying()">
                {{ paying() ? 'Procesando…' : 'Pagar ' + (grandTotal() | soles) }}
              </button>
            </form>

            <aside class="summary" aria-label="Resumen del pedido">
              <h2>Tu pedido</h2>
              <ul>
                @for (l of plate.lines(); track l.key) {
                  <li><span>{{ l.qty }} × {{ l.product.name }} {{ l.presentation.label }}<small>{{ freq(l) }}</small></span><span class="price">{{ l.subtotal - l.discount | soles }}</span></li>
                }
              </ul>
              <dl>
                <div><dt>Subtotal</dt><dd class="price">{{ plate.total() | soles }}</dd></div>
                <div><dt>Envío</dt><dd class="price">{{ shipping() === 0 ? 'Gratis' : (shipping() | soles) }}</dd></div>
                <div class="total"><dt>Total</dt><dd class="price">{{ grandTotal() | soles }}</dd></div>
              </dl>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .co { padding-top: clamp(40px, 6vw, 72px); min-height: 70vh; }
    h1 { font-size: var(--t-h2); margin-bottom: 32px; }
    .grid { display: grid; grid-template-columns: 1fr 380px; gap: 40px; align-items: start; }
    form { display: grid; gap: 28px; }
    fieldset { display: grid; gap: 16px; margin: 0; padding: 28px; border: 0; border-radius: var(--radius); background: var(--paper); }
    legend { float: left; width: 100%; margin-bottom: 4px; font: 600 1.375rem/1.2 var(--font-display); }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .option input[disabled] + span { opacity: .4; }
    .mock { padding: 8px 12px; border-radius: var(--radius-sm); background: #fbe3d6; color: var(--cta-deep); font-weight: 600; }
    .summary { position: sticky; top: calc(var(--header-h) + 24px); display: grid; gap: 16px; padding: 28px; border-radius: var(--radius); background: var(--surface); }
    .summary h2 { font-size: 1.75rem; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
    li { display: flex; justify-content: space-between; gap: 16px; font-size: .9375rem; }
    li small { display: block; color: var(--muted); }
    dl { margin: 0; display: grid; gap: 10px; padding-top: 16px; border-top: 1px solid var(--line); }
    dl div { display: flex; justify-content: space-between; }
    dd { margin: 0; }
    .total { font-weight: 700; font-size: 1.25rem; }
    .done { display: grid; justify-items: start; gap: 16px; max-width: 720px; animation: enter 500ms var(--ease) both; }
    .done h1 { margin: 0; }
    .done__tick { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--green); color: #fff; font-size: 1.75rem; }
    .done__actions { display: flex; flex-wrap: wrap; gap: 12px; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .summary { position: static; order: -1; } }
    @media (max-width: 560px) { .row { grid-template-columns: 1fr; } fieldset { padding: 20px; } }
  `,
})
export class Checkout {
  protected readonly plate = inject(PlateService);
  protected readonly paying = signal(false);
  protected readonly submitted = signal(false);
  protected readonly order = signal<{ number: string; name: string; email: string; total: number; hasSubscription: boolean } | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    zone: ['lima' as Zone],
    district: ['', Validators.required],
    address: ['', Validators.required],
    method: ['tarjeta'],
  });

  protected readonly zone = toSignal(this.form.controls.zone.valueChanges, { initialValue: 'lima' as Zone });
  protected readonly hasSubscription = computed(() => this.plate.lines().some((l) => l.everyWeeks));
  protected readonly shipping = computed(() => this.plate.shippingFor(this.zone()));
  protected readonly grandTotal = computed(() => this.plate.total() + this.shipping());

  protected bad(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  protected freq(l: PlateLine): string {
    return l.everyWeeks ? `Cada ${l.everyWeeks} semanas` : 'Compra única';
  }

  protected pay(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    this.paying.set(true);
    const { name, email } = this.form.getRawValue();
    const total = this.grandTotal();
    const hasSubscription = this.hasSubscription();
    setTimeout(() => {
      this.order.set({ number: `MP-${31000 + Math.floor(Math.random() * 900)}`, name: name.trim().split(' ')[0], email, total, hasSubscription });
      this.plate.clear();
      this.paying.set(false);
      window.scrollTo({ top: 0 });
    }, 900);
  }
}
