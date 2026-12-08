import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TYPE_LABEL } from '../core/data/products';
import { Product } from '../core/models';

/** Render de empaque referencial (doypack / bandeja) hasta tener fotos del producto real. */
@Component({
  selector: 'app-bag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 200 260" role="img" [attr.aria-label]="'Empaque de ' + product().name">
      @if (product().type === 'seca') {
        <path d="M30 26 Q100 10 170 26 L182 236 Q100 252 18 236 Z" [attr.fill]="product().colour" />
        <path d="M30 26 Q100 10 170 26 L172 46 Q100 32 28 46 Z" fill="#000" opacity=".14" />
        <rect x="44" y="70" width="112" height="132" rx="10" fill="#f8f3ea" />
      } @else {
        <rect x="22" y="40" width="156" height="190" rx="22" [attr.fill]="product().colour" />
        <rect x="22" y="40" width="156" height="26" rx="13" fill="#000" opacity=".14" />
        <rect x="40" y="78" width="120" height="124" rx="10" fill="#f8f3ea" />
      }
      <g transform="translate(100 96)">
        <circle r="13" [attr.fill]="product().colour" />
        <path d="M-8 2h16a8 6 0 0 1-16 0Z" fill="#f8f3ea" />
        <circle cx="-4" cy="-4" r="1.8" fill="#f8f3ea" /><circle cx="0" cy="-6" r="1.8" fill="#f8f3ea" /><circle cx="4" cy="-4" r="1.8" fill="#f8f3ea" />
      </g>
      <text x="100" y="128" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="17" font-weight="600" fill="#1f1c17">munami</text>
      <text x="100" y="150" text-anchor="middle" font-family="Manrope, sans-serif" font-size="10.5" font-weight="700" fill="#1f1c17">{{ firstLine() }}</text>
      <text x="100" y="164" text-anchor="middle" font-family="Manrope, sans-serif" font-size="10.5" font-weight="700" fill="#1f1c17">{{ secondLine() }}</text>
      <text x="100" y="188" text-anchor="middle" font-family="Manrope, sans-serif" font-size="8" font-weight="700" letter-spacing="1.5" [attr.fill]="product().colour">{{ typeLabel().toUpperCase() }}</text>
    </svg>
  `,
  styles: `:host { display: block; } svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 18px 24px rgba(31, 28, 23, .18)); }`,
})
export class Bag {
  readonly product = input.required<Product>();
  protected typeLabel = () => TYPE_LABEL[this.product().type];
  protected firstLine = () => this.product().name.split(' ').slice(0, 2).join(' ');
  protected secondLine = () => this.product().name.split(' ').slice(2).join(' ');
}
