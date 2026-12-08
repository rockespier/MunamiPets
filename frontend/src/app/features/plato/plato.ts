import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DiscountService } from '../../core/services/discount.service';
import { FREE_SHIPPING_FROM, PlateService } from '../../core/services/plate.service';
import { Bag } from '../../shared/bag';
import { PlateIcon } from '../../shared/plate-icon';
import { SolesPipe } from '../../shared/soles.pipe';

@Component({
  selector: 'app-plato',
  imports: [RouterLink, Bag, PlateIcon, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section plato">
      <div class="wrap">
        <h1>Mi plato</h1>
        @if (plate.lines().length) {
          <div class="grid">
            <ul class="lines">
              @for (l of plate.lines(); track l.key) {
                <li class="line">
                  <div class="line__bag"><app-bag [product]="l.product" /></div>
                  <div class="line__info">
                    <h2><a [routerLink]="['/catalogo', l.product.slug]">{{ l.product.name }}</a></h2>
                    <p>{{ l.presentation.label }} ·
                      @if (l.everyWeeks) { Suscripción cada {{ l.everyWeeks }} semanas } @else { Compra única }
                      @if (l.dogName) { · para {{ l.dogName }} }
                    </p>
                    <div class="qty" role="group" [attr.aria-label]="'Cantidad de ' + l.product.name">
                      <button type="button" (click)="plate.setQty(l.key, l.qty - 1)" [disabled]="l.qty <= 1" aria-label="Quitar uno">−</button>
                      <span aria-live="polite">{{ l.qty }}</span>
                      <button type="button" (click)="plate.setQty(l.key, l.qty + 1)" aria-label="Agregar uno">+</button>
                    </div>
                  </div>
                  <div class="line__price">
                    @if (l.discount > 0) { <span class="strike price">{{ l.subtotal | soles }}</span> }
                    <strong class="price">{{ l.subtotal - l.discount | soles }}</strong>
                    <button type="button" class="remove" (click)="plate.remove(l.key)">Quitar</button>
                  </div>
                </li>
              }
            </ul>
            <aside class="summary" aria-label="Resumen">
              <h2>Resumen</h2>
              <dl>
                <div><dt>Subtotal</dt><dd class="price">{{ plate.subtotal() | soles }}</dd></div>
                @if (plate.discountTotal() > 0) {
                  <div class="off"><dt>Descuentos</dt><dd class="price">− {{ plate.discountTotal() | soles }}</dd></div>
                }
                <div><dt>Envío</dt><dd>Se calcula en el siguiente paso</dd></div>
                <div class="total"><dt>Total</dt><dd class="price">{{ plate.total() | soles }}</dd></div>
              </dl>
              @if (plate.total() < freeFrom) {
                <p class="hint">Te faltan {{ freeFrom - plate.total() | soles }} para el envío gratis.</p>
              } @else {
                <p class="hint ok">Tienes envío gratis.</p>
              }
              @if (discount.claimed()) { <p class="hint">Código {{ discount.code }} aplicado a compras únicas.</p> }
              <a routerLink="/checkout" class="btn btn--cta btn--block">Ir a pagar</a>
              <a routerLink="/catalogo" class="link">Seguir comprando</a>
            </aside>
          </div>
        } @else {
          <div class="empty">
            <app-plate-icon [size]="64" />
            <p class="lede">Tu plato está vacío.</p>
            <div class="empty__actions">
              <a routerLink="/plan" class="btn btn--cta">Armar su plan con 50 %</a>
              <a routerLink="/catalogo" class="btn btn--ghost">Ver alimentos</a>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .plato { padding-top: clamp(40px, 6vw, 72px); min-height: 70vh; }
    h1 { font-size: var(--t-h2); margin-bottom: 32px; }
    .grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .lines { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; }
    .line { display: grid; grid-template-columns: 96px 1fr auto; gap: 20px; align-items: center; padding: 20px; border-radius: var(--radius); background: var(--paper); }
    .line h2 { font: 600 1.375rem/1.2 var(--font-display); }
    .line h2 a { text-decoration: none; }
    .line h2 a:hover { text-decoration: underline; }
    .line__info p { margin: 4px 0 12px; color: var(--muted); font-size: .9375rem; }
    .qty { display: inline-flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; }
    .qty button { width: 44px; height: 44px; border: 0; background: none; font-size: 1.25rem; cursor: pointer; border-radius: 50%; }
    .qty button:hover:not([disabled]) { background: var(--surface); }
    .qty button[disabled] { opacity: .35; cursor: not-allowed; }
    .qty span { min-width: 28px; text-align: center; font-weight: 700; }
    .line__price { display: grid; justify-items: end; gap: 4px; }
    .line__price strong { font-size: 1.25rem; }
    .remove { min-height: 44px; border: 0; background: none; color: var(--muted); font: 600 .875rem var(--font-text); text-decoration: underline; cursor: pointer; }
    .summary { position: sticky; top: calc(var(--header-h) + 24px); display: grid; gap: 16px; padding: 28px; border-radius: var(--radius); background: var(--surface); }
    .summary h2 { font-size: 1.75rem; }
    dl { margin: 0; display: grid; gap: 10px; }
    dl div { display: flex; justify-content: space-between; gap: 12px; }
    dd { margin: 0; text-align: right; }
    .off dd { color: var(--green); font-weight: 700; }
    .total { padding-top: 12px; border-top: 1px solid var(--line); font-weight: 700; font-size: 1.25rem; }
    .hint.ok { color: var(--green); font-weight: 600; }
    .summary .link { justify-self: center; }
    .empty { display: grid; justify-items: center; gap: 16px; padding: 64px 24px; border-radius: var(--radius); background: var(--surface); color: var(--green); text-align: center; }
    .empty .lede { color: var(--ink); }
    .empty__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .summary { position: static; } }
    @media (max-width: 560px) { .line { grid-template-columns: 64px 1fr; } .line__price { grid-column: 1 / -1; grid-template-columns: auto auto 1fr; align-items: center; justify-items: start; gap: 12px; } .remove { justify-self: end; } }
  `,
})
export class Plato {
  protected readonly plate = inject(PlateService);
  protected readonly discount = inject(DiscountService);
  protected readonly freeFrom = FREE_SHIPPING_FROM;
}
