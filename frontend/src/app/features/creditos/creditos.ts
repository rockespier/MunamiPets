import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

interface Credit {
  file: string;
  alt: string;
  by: string;
  licence: string;
  licenceUrl: string;
  page: string;
}

@Component({
  selector: 'app-creditos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section">
      <div class="wrap">
        <h1>Créditos de fotos</h1>
        <p class="lede">Fotos referenciales de Wikimedia Commons, usadas bajo las licencias indicadas. Se reemplazan por fotos propias de Munami.</p>
        <ul>
          @for (c of credits(); track c.file) {
            <li>
              <a [href]="c.page" target="_blank" rel="noopener">{{ c.alt }}</a>, de {{ c.by }} ·
              <a [href]="c.licenceUrl" target="_blank" rel="noopener">{{ c.licence }}</a>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `h1 { font-size: var(--t-h2); margin-bottom: 16px; } .lede { margin-bottom: 32px; } ul { display: grid; gap: 10px; padding-left: 20px; }`,
})
export class Creditos {
  protected readonly credits = toSignal(
    inject(HttpClient)
      .get<{ photos: Credit[] }>('img/credits.json')
      .pipe(map((r) => r.photos)),
    { initialValue: [] as Credit[] },
  );
}
