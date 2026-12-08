import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PRODUCTS, TYPE_LABEL } from '../../core/data/products';
import { FoodType, Size, Stage } from '../../core/models';
import { Bag } from '../../shared/bag';
import { SolesPipe } from '../../shared/soles.pipe';

@Component({
  selector: 'app-catalogo',
  imports: [RouterLink, Bag, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section cat">
      <div class="wrap">
        <div class="head-row">
          <div>
            <p class="eyebrow">Alimentos</p>
            <h1>Explora nuestras recetas</h1>
          </div>
          <p>¿No sabes cuál elegir? <a routerLink="/plan" class="link">Arma su plan y te lo recomendamos <span class="arrow" aria-hidden="true">→</span></a></p>
        </div>

        <div class="filters" role="group" aria-label="Filtros">
          @for (g of groups; track g.param) {
            <div class="filters__group">
              <span class="filters__label" [id]="'f-' + g.param">{{ g.label }}</span>
              <div class="filters__chips" role="group" [attr.aria-labelledby]="'f-' + g.param">
                <button type="button" class="fchip" [attr.aria-pressed]="!current()[g.param]" (click)="set(g.param, null)">Todos</button>
                @for (o of g.options; track o.value) {
                  <button type="button" class="fchip" [attr.aria-pressed]="current()[g.param] === o.value" (click)="set(g.param, o.value)">{{ o.label }}</button>
                }
              </div>
            </div>
          }
        </div>

        <p class="count" aria-live="polite">{{ results().length }} {{ results().length === 1 ? 'receta' : 'recetas' }}</p>

        @if (results().length) {
          <ul class="grid">
            @for (p of results(); track p.slug) {
              <li>
                <a class="card" [routerLink]="['/catalogo', p.slug]">
                  <div class="card__bag" [style.--tint]="p.colour"><app-bag [product]="p" /></div>
                  <div class="card__body">
                    <span class="chip">{{ typeLabel[p.type] }}</span>
                    <h2>{{ p.name }}</h2>
                    <p>{{ p.tagline }}</p>
                    <p class="card__price">desde <strong class="price">{{ minPrice(p.slug) | soles }}</strong></p>
                  </div>
                </a>
              </li>
            }
          </ul>
        } @else {
          <div class="empty">
            <p>No hay recetas con esa combinación.</p>
            <button type="button" class="btn btn--ghost" (click)="clear()">Quitar filtros</button>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .cat { padding-top: clamp(40px, 6vw, 72px); }
    h1 { font-size: var(--t-h2); }
    .filters { display: flex; flex-wrap: wrap; gap: 20px 40px; padding: 24px; margin-bottom: 20px; border-radius: var(--radius); background: var(--surface); }
    .filters__group { display: grid; gap: 10px; }
    .filters__label { font-size: .75rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
    .filters__chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .fchip { min-height: 40px; padding: 8px 16px; border: 1.5px solid var(--line); border-radius: 999px; background: var(--paper); color: var(--ink); font: 600 .875rem var(--font-text); cursor: pointer; transition: border-color 160ms var(--ease); }
    .fchip:hover { border-color: var(--ink); }
    .fchip[aria-pressed='true'] { background: var(--ink); border-color: var(--ink); color: #fff; }
    .count { margin-bottom: 20px; color: var(--muted); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; list-style: none; margin: 0; padding: 0; }
    .card { display: flex; flex-direction: column; height: 100%; border-radius: var(--radius); background: var(--paper); text-decoration: none; overflow: hidden; transition: transform 220ms var(--ease), box-shadow 220ms var(--ease); }
    .card:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(31, 28, 23, .1); }
    .card__bag { padding: 32px 25%; background: color-mix(in srgb, var(--tint) 14%, var(--ground)); }
    .card__bag app-bag { transition: transform 300ms var(--ease); }
    .card:hover .card__bag app-bag { transform: translateY(-4px) rotate(-2deg); }
    .card__body { display: flex; flex-direction: column; gap: 8px; flex: 1; padding: 20px 24px 24px; }
    .card__body .chip { align-self: flex-start; }
    .card h2 { font-size: 1.625rem; }
    .card p { color: var(--muted); }
    .card .card__price { margin-top: auto; padding-top: 12px; color: var(--ink); }
    .card__price strong { font-size: 1.25rem; }
    .empty { display: grid; justify-items: start; gap: 16px; padding: 48px; border-radius: var(--radius); background: var(--surface); }
    @media (max-width: 960px) { .grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } .filters { padding: 16px; } }
  `,
})
export class Catalogo {
  readonly tipo = input<FoodType>();
  readonly etapa = input<Stage>();
  readonly tamano = input<Size>();
  private readonly router = inject(Router);
  protected readonly typeLabel = TYPE_LABEL;

  protected readonly groups = [
    { param: 'tipo', label: 'Tipo', options: [{ value: 'seca', label: 'Croqueta' }, { value: 'fresca', label: 'Fresca' }, { value: 'cruda', label: 'Cruda' }] },
    { param: 'etapa', label: 'Etapa', options: [{ value: 'cachorro', label: 'Cachorro' }, { value: 'adulto', label: 'Adulto' }, { value: 'senior', label: 'Senior' }] },
    { param: 'tamano', label: 'Tamaño', options: [{ value: 'pequeña', label: 'Pequeño' }, { value: 'mediana', label: 'Mediano' }, { value: 'grande', label: 'Grande' }] },
  ] as const;

  protected readonly current = computed<Record<string, string | undefined>>(() => ({ tipo: this.tipo(), etapa: this.etapa(), tamano: this.tamano() }));

  protected readonly results = computed(() =>
    PRODUCTS.filter(
      (p) =>
        (!this.tipo() || p.type === this.tipo()) &&
        (!this.etapa() || p.stages.includes(this.etapa()!)) &&
        (!this.tamano() || p.sizes.includes(this.tamano()!)),
    ),
  );

  protected minPrice(slug: string): number {
    return Math.min(...PRODUCTS.find((p) => p.slug === slug)!.presentations.map((x) => x.price));
  }

  protected set(param: string, value: string | null): void {
    this.router.navigate([], { queryParams: { [param]: value }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected clear(): void {
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }
}
