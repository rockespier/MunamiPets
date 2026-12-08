import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PRODUCTS, TYPE_LABEL } from '../../core/data/products';
import { FIRST_ORDER_SUBSCRIPTION_OFF, PlateService } from '../../core/services/plate.service';
import { Bag } from '../../shared/bag';
import { SolesPipe } from '../../shared/soles.pipe';

@Component({
  selector: 'app-producto',
  imports: [RouterLink, Bag, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as p) {
      <section class="section prod">
        <div class="wrap">
          <nav class="crumbs" aria-label="Ruta"><a routerLink="/catalogo">Alimentos</a> / <span aria-current="page">{{ p.name }}</span></nav>
          <div class="prod__grid">
            <div class="prod__bag" [style.--tint]="p.colour"><app-bag [product]="p" /></div>
            <div>
              <span class="chip">{{ typeLabel[p.type] }}</span>
              <h1>{{ p.name }}</h1>
              <p class="lede">{{ p.description }}</p>

              <fieldset class="field">
                <legend>Presentación</legend>
                <div class="options">
                  @for (pr of p.presentations; track pr.id) {
                    <label class="option"><input type="radio" name="pres" [value]="pr.id" [checked]="pr.id === presentationId()" (change)="presentationId.set(pr.id)" /><span>{{ pr.label }}</span></label>
                  }
                </div>
              </fieldset>

              <fieldset class="field buy">
                <legend>¿Cómo lo quieres?</legend>
                <label class="buy__opt" [class.is-on]="mode() === 'sub'">
                  <input type="radio" name="mode" value="sub" [checked]="mode() === 'sub'" (change)="mode.set('sub')" />
                  <span class="buy__txt"><strong>Suscripción</strong> · −50 % en la primera caja, luego llega sola</span>
                  <span class="buy__price"><span class="strike price">{{ presentation().price | soles }}</span> <strong class="price">{{ presentation().price * (1 - off) | soles }}</strong></span>
                </label>
                @if (mode() === 'sub') {
                  <div class="options freq" role="group" aria-label="Frecuencia de entrega">
                    @for (w of weeks; track w) {
                      <label class="option"><input type="radio" name="weeks" [value]="w" [checked]="w === everyWeeks()" (change)="everyWeeks.set(w)" /><span>Cada {{ w }} semanas</span></label>
                    }
                  </div>
                }
                <label class="buy__opt" [class.is-on]="mode() === 'once'">
                  <input type="radio" name="mode" value="once" [checked]="mode() === 'once'" (change)="mode.set('once')" />
                  <span class="buy__txt"><strong>Compra única</strong></span>
                  <span class="buy__price"><strong class="price">{{ presentation().price | soles }}</strong></span>
                </label>
              </fieldset>

              <div class="actions">
                <button type="button" class="btn btn--cta" (click)="add()">Agregar a mi plato</button>
                @if (added()) { <p class="added" role="status">Agregado. <a routerLink="/plato">Ver mi plato →</a></p> }
              </div>
            </div>
          </div>

          <div class="details">
            <div class="nutri">
              <h2>Información nutricional</h2>
              <p class="nutri__sub">Análisis garantizado por 100 g</p>
              <table>
                <tbody>
                  @for (n of p.nutrition; track n.label) {
                    <tr><th scope="row">{{ n.label }}</th><td>{{ n.value }}</td></tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="ingr">
              <h2>Ingredientes</h2>
              <ol>
                @for (i of p.ingredients; track i) { <li>{{ i }}</li> }
              </ol>
              <p class="nutri__sub">Valores referenciales para la demo.</p>
            </div>
          </div>
        </div>
      </section>
    } @else {
      <section class="section"><div class="wrap"><h1>Receta no encontrada</h1><p class="lede"><a routerLink="/catalogo">Ver todos los alimentos</a></p></div></section>
    }
  `,
  styles: `
    .prod { padding-top: 32px; }
    .crumbs { margin-bottom: 24px; font-size: .875rem; color: var(--muted); }
    .prod__grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 5vw, 72px); align-items: start; margin-bottom: clamp(56px, 8vw, 96px); }
    .prod__bag { position: sticky; top: calc(var(--header-h) + 24px); padding: 12% 22%; border-radius: 28px; background: color-mix(in srgb, var(--tint) 16%, var(--ground)); }
    h1 { font-size: clamp(2.25rem, 4.5vw, 3.5rem); margin: 14px 0 16px; }
    .lede { margin-bottom: 28px; }
    fieldset { margin: 0 0 24px; padding: 0; border: 0; }
    legend { margin-bottom: 10px; }
    .buy { display: grid; gap: 10px; }
    .buy__opt { display: flex; align-items: center; gap: 14px; padding: 16px 18px; border: 1.5px solid var(--line); border-radius: var(--radius); background: var(--paper); cursor: pointer; transition: border-color 160ms var(--ease); }
    .buy__opt:hover { border-color: var(--ink); }
    .buy__opt.is-on { border-color: var(--green); box-shadow: inset 0 0 0 1.5px var(--green); background: #fbfdf9; }
    .buy__opt input { width: 20px; height: 20px; accent-color: var(--green); }
    .buy__txt { flex: 1; }
    .buy__price strong { font-size: 1.125rem; }
    .freq { padding-left: 34px; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
    .added { font-weight: 600; color: var(--green); }
    .added a { color: inherit; }
    .details { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .nutri, .ingr { padding: 32px; border-radius: var(--radius); background: var(--surface); }
    .details h2 { font-size: 1.75rem; }
    .nutri__sub { margin: 6px 0 20px; color: var(--muted); font-size: .875rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 0; border-bottom: 1px solid var(--line); text-align: left; }
    td { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
    ol { margin: 20px 0 0; padding-left: 20px; display: grid; gap: 8px; }
    @media (max-width: 860px) { .prod__grid, .details { grid-template-columns: 1fr; } .prod__bag { position: static; padding: 8% 28%; } }
  `,
})
export class Producto {
  readonly slug = input.required<string>();
  private readonly plate = inject(PlateService);
  protected readonly typeLabel = TYPE_LABEL;
  protected readonly off = FIRST_ORDER_SUBSCRIPTION_OFF;
  protected readonly weeks = [2, 4, 6] as const;
  protected readonly product = computed(() => PRODUCTS.find((p) => p.slug === this.slug()));
  protected readonly presentationId = linkedSignal(() => this.product()?.presentations[1]?.id ?? this.product()?.presentations[0]?.id ?? '');
  protected readonly presentation = computed(() => this.product()!.presentations.find((p) => p.id === this.presentationId())!);
  protected readonly mode = signal<'sub' | 'once'>('sub');
  protected readonly everyWeeks = signal<2 | 4 | 6>(4);
  protected readonly added = signal(false);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.product()?.name ?? 'Receta'} · Munami Pets`));
  }

  protected add(): void {
    const p = this.product();
    if (!p) return;
    this.plate.add({ productSlug: p.slug, presentationId: this.presentationId(), qty: 1, everyWeeks: this.mode() === 'sub' ? this.everyWeeks() : null });
    this.added.set(true);
  }
}
