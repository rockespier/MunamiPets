import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Ícono de plato de comida (reemplaza al carrito). */
@Component({
  selector: 'app-plate-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 17h24a12 9 0 0 1-24 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <path d="M2.5 17h27" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="11" cy="13.5" r="2" fill="currentColor" />
      <circle cx="16" cy="12" r="2.2" fill="currentColor" />
      <circle cx="21" cy="13.5" r="2" fill="currentColor" />
      <circle cx="13.5" cy="9.5" r="1.6" fill="currentColor" />
      <circle cx="18.5" cy="9.5" r="1.6" fill="currentColor" />
    </svg>
  `,
  styles: `:host { display: inline-flex; }`,
})
export class PlateIcon {
  readonly size = input(28);
}
