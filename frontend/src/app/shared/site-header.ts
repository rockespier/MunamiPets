import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PlateService } from '../core/services/plate.service';
import { Logo } from './logo';
import { PlateIcon } from './plate-icon';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Logo, PlateIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
  template: `
    <a class="promo" routerLink="/plan">
      <strong>50 % de descuento</strong> en tu primer pedido con suscripción
      <span class="promo__cta">Armar mi plan <span class="arrow" aria-hidden="true">→</span></span>
    </a>
    <header class="nav">
      <div class="wrap nav__inner">
        <a routerLink="/" class="nav__logo" aria-label="Munami Pets, inicio" (click)="menuOpen.set(false)"><app-logo /></a>
        <nav id="menu" class="nav__menu" [class.is-open]="menuOpen()" aria-label="Principal">
          <ul>
            <li><a routerLink="/catalogo" routerLinkActive="is-active" (click)="menuOpen.set(false)">Alimentos</a></li>
            <li><a routerLink="/plan" routerLinkActive="is-active" (click)="menuOpen.set(false)">Arma tu plan</a></li>
            <li><a routerLink="/" fragment="como-funciona" (click)="menuOpen.set(false)">Cómo funciona</a></li>
            <li><a routerLink="/cuenta" routerLinkActive="is-active" (click)="menuOpen.set(false)">Mi cuenta</a></li>
          </ul>
        </nav>
        <a routerLink="/plan" class="btn btn--cta nav__cta">Armar mi plan</a>
        <a routerLink="/plato" class="plate" [attr.aria-label]="'Mi plato, ' + plate.count() + ' productos'">
          <app-plate-icon [size]="30" />
          @if (plate.count() > 0) {
            <span class="plate__count" aria-hidden="true">{{ plate.count() }}</span>
          }
        </a>
        <button type="button" class="nav__toggle" [attr.aria-expanded]="menuOpen()" aria-controls="menu" (click)="menuOpen.set(!menuOpen())">
          <span class="sr-only">{{ menuOpen() ? 'Cerrar menú' : 'Abrir menú' }}</span>
          <span class="bars" [class.is-x]="menuOpen()" aria-hidden="true"><i></i><i></i></span>
        </button>
      </div>
    </header>
  `,
  styles: `
    :host { position: sticky; top: 0; z-index: 50; display: block; }
    .promo { display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 4px 14px; min-height: 40px; padding: 6px var(--gutter); background: var(--cta); color: #fff; font-size: .875rem; text-decoration: none; text-align: center; }
    .promo__cta { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
    .promo:hover .arrow { transform: translateX(3px); }
    .nav { background: var(--ground); border-bottom: 1px solid var(--line); }
    .nav__inner { display: flex; align-items: center; gap: 28px; min-height: 72px; }
    .nav__logo { margin-right: auto; text-decoration: none; }
    .nav__menu ul { display: flex; gap: 28px; list-style: none; margin: 0; padding: 0; }
    .nav__menu a { position: relative; display: inline-flex; align-items: center; min-height: 44px; font-weight: 600; text-decoration: none; }
    .nav__menu a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 8px; height: 2px; background: var(--green); transform: scaleX(0); transform-origin: left; transition: transform 220ms var(--ease); }
    .nav__menu a:hover::after, .nav__menu a.is-active::after { transform: scaleX(1); }
    .nav__cta { min-height: 44px; padding: 10px 20px; }
    .plate { position: relative; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; color: var(--green); transition: background 160ms var(--ease), transform 160ms var(--ease); }
    .plate:hover { background: var(--green-soft); transform: translateY(-2px); }
    .plate__count { position: absolute; top: 2px; right: 0; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px; background: var(--cta); color: #fff; font: 700 .75rem/20px var(--font-text); text-align: center; }
    .nav__toggle { display: none; width: 48px; height: 48px; border: 1.5px solid var(--ink); border-radius: 50%; background: transparent; cursor: pointer; }
    .bars { display: grid; gap: 6px; width: 18px; margin: auto; }
    .bars i { display: block; height: 2px; background: var(--ink); transition: transform 200ms var(--ease); }
    .bars.is-x i:first-child { transform: translateY(4px) rotate(45deg); }
    .bars.is-x i:last-child { transform: translateY(-4px) rotate(-45deg); }
    @media (max-width: 960px) {
      .nav__inner { gap: 8px; }
      .nav__cta { display: none; }
      .nav__toggle { display: block; }
      .nav__menu { position: fixed; inset: var(--header-h) 0 0 0; display: none; padding: 24px var(--gutter); background: var(--ground); }
      .nav__menu.is-open { display: block; }
      .nav__menu ul { flex-direction: column; gap: 4px; }
      .nav__menu a { font: 400 2rem/1.2 var(--font-display); min-height: 56px; }
    }
    @media (max-width: 480px) { .promo { font-size: .8125rem; } .promo__cta { display: none; } }
  `,
})
export class SiteHeader {
  protected readonly plate = inject(PlateService);
  protected readonly menuOpen = signal(false);
}
