import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Logo referencial para la demo (Munami aún no tiene identidad). */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <img src="brand/isotipo.svg" alt="" width="40" height="40" />
    <span class="word" [class.word--light]="light()">munami<small>pets</small></span>
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; }
    img { width: 40px; height: 40px; }
    .word { font: 600 1.625rem/1 var(--font-display); letter-spacing: -.03em; color: var(--green); display: inline-flex; align-items: baseline; gap: 4px; }
    .word small { font: 700 .6875rem/1 var(--font-text); letter-spacing: .18em; text-transform: uppercase; color: var(--cta); }
    .word--light { color: var(--paper); }
    .word--light small { color: var(--gold); }
  `,
})
export class Logo {
  readonly light = input(false);
}
