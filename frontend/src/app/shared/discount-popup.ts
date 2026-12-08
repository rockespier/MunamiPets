import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DiscountService } from '../core/services/discount.service';
import { PHOTOS } from '../core/data/photos';

/**
 * Popup de 10 % a cambio del email (ref. Petzyo / The Farmer's Dog).
 * Al cerrarlo se reduce a una píldora abajo al centro que acompaña la navegación.
 */
@Component({
  selector: 'app-discount-popup',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'onEscape()' },
  template: `
    @if (discount.state() === 'open') {
      <div class="backdrop" (click)="close()"></div>
      <div #dialog class="dialog" role="dialog" aria-modal="true" aria-labelledby="dp-title" (keydown.tab)="trap($event)">
        <div class="dialog__img">
          <img [src]="photo.src" [attr.srcset]="photo.srcset" sizes="300px" [width]="photo.width" [height]="photo.height" alt="" loading="lazy" />
        </div>
        <div class="dialog__body">
          <button type="button" class="close" (click)="close()" aria-label="Cerrar"><span aria-hidden="true">×</span></button>
          @if (!discount.claimed()) {
            <p class="eyebrow">Bienvenida</p>
            <h2 id="dp-title">10 % de descuento en tu primera compra</h2>
            <p class="lede">Déjanos tu correo y recibe el código, más consejos de alimentación para tu perro.</p>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="field">
                <label for="dp-email">Correo electrónico</label>
                <input #email id="dp-email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com"
                  [attr.aria-invalid]="showError()" aria-describedby="dp-error" />
                @if (showError()) { <p id="dp-error" class="error">Escribe un correo válido.</p> }
              </div>
              <button class="btn btn--cta btn--block" type="submit">Quiero mi 10 %</button>
            </form>
            <button type="button" class="later" (click)="close()">Ahora no</button>
          } @else {
            <p class="eyebrow">¡Listo!</p>
            <h2 id="dp-title">Tu código es <span class="code">{{ discount.code }}</span></h2>
            <p class="lede">Ya está aplicado: verás el 10 % en tu plato en compras únicas.</p>
            <button type="button" class="btn btn--block" (click)="discount.dismissForGood()">Seguir comprando</button>
          }
        </div>
      </div>
    } @else if (discount.state() === 'minimised') {
      <button type="button" class="pill" (click)="discount.open()">
        <span class="pill__badge" aria-hidden="true">%</span> Obtén 10 % de descuento
      </button>
    }
  `,
  styles: `
    .backdrop { position: fixed; inset: 0; z-index: 90; background: rgba(31, 28, 23, .55); animation: fade 200ms var(--ease); }
    .dialog { position: fixed; z-index: 91; left: 50%; top: 50%; display: grid; grid-template-columns: 300px 1fr; width: min(760px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; transform: translate(-50%, -50%); background: var(--ground); border-radius: 20px; box-shadow: 0 30px 80px rgba(0,0,0,.3); animation: pop 260ms var(--ease); }
    .dialog__img img { width: 100%; height: 100%; object-fit: cover; }
    .dialog__body { position: relative; padding: 48px 40px 32px; }
    h2 { font-size: 2rem; margin-bottom: 12px; }
    .lede { margin-bottom: 24px; font-size: 1rem; }
    form { display: grid; gap: 14px; }
    .close { position: absolute; top: 12px; right: 12px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; font-size: 1.75rem; line-height: 1; cursor: pointer; }
    .close:hover { background: var(--surface); }
    .later { display: block; margin: 12px auto 0; min-height: 44px; border: 0; background: none; color: var(--muted); font: 600 .9375rem var(--font-text); text-decoration: underline; cursor: pointer; }
    .code { display: inline-block; padding: 2px 10px; border: 2px dashed var(--cta); border-radius: 8px; color: var(--cta); font-family: var(--font-text); font-size: 1.5rem; font-weight: 700; letter-spacing: .04em; }
    .pill { position: fixed; z-index: 80; left: 50%; bottom: 20px; display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 8px 22px 8px 8px; transform: translateX(-50%); border: 0; border-radius: 999px; background: var(--ink); color: #fff; font: 700 .9375rem var(--font-text); box-shadow: 0 12px 30px rgba(0,0,0,.25); cursor: pointer; animation: rise 300ms var(--ease); transition: transform 180ms var(--ease); }
    .pill:hover { transform: translateX(-50%) translateY(-2px); }
    .pill__badge { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--gold); color: var(--ink); }
    @keyframes fade { from { opacity: 0; } }
    @keyframes pop { from { opacity: 0; transform: translate(-50%, -46%); } }
    @keyframes rise { from { opacity: 0; transform: translate(-50%, 16px); } }
    @media (max-width: 640px) { .dialog { grid-template-columns: 1fr; } .dialog__img { height: 160px; } .dialog__body { padding: 32px 24px 24px; } }
  `,
})
export class DiscountPopup {
  protected readonly discount = inject(DiscountService);
  protected readonly photo = PHOTOS.puppy2;
  protected readonly form = inject(NonNullableFormBuilder).group({ email: ['', [Validators.required, Validators.email]] });
  protected readonly submitted = signal(false);
  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('email');
  private lastFocus: HTMLElement | null = null;

  constructor() {
    this.discount.scheduleFirstOpen();
    afterRenderEffect(() => {
      if (this.discount.state() === 'open' && this.dialog()) {
        this.lastFocus ??= document.activeElement as HTMLElement;
        (this.emailInput()?.nativeElement ?? this.dialog()!.nativeElement.querySelector<HTMLElement>('button'))?.focus();
      }
    });
  }

  protected showError(): boolean {
    return this.submitted() && this.form.invalid;
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    this.discount.claim(this.form.getRawValue().email);
  }

  protected close(): void {
    this.discount.minimise();
    this.lastFocus?.focus();
    this.lastFocus = null;
  }

  protected onEscape(): void {
    if (this.discount.state() === 'open') this.close();
  }

  /** Mantiene el foco dentro del diálogo. */
  protected trap(event: Event): void {
    const root = this.dialog()?.nativeElement;
    if (!root) return;
    const focusables = Array.from(root.querySelectorAll<HTMLElement>('button, input, a[href]')).filter((el) => !el.hasAttribute('disabled'));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const e = event as KeyboardEvent;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
