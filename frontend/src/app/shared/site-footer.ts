import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from './logo';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="wrap">
        <div class="footer__top">
          <div class="footer__brand">
            <app-logo [light]="true" />
            <p>Alimento para perros recomendado según su edad, raza y peso. Entregas en Lima Metropolitana y envíos a provincias.</p>
          </div>
          <div>
            <h2 class="footer__h">Alimentos</h2>
            <ul>
              <li><a routerLink="/catalogo" [queryParams]="{ tipo: 'seca' }">Croqueta horneada</a></li>
              <li><a routerLink="/catalogo" [queryParams]="{ tipo: 'fresca' }">Fresca cocida</a></li>
              <li><a routerLink="/catalogo" [queryParams]="{ tipo: 'cruda' }">Cruda BARF</a></li>
              <li><a routerLink="/catalogo" [queryParams]="{ etapa: 'cachorro' }">Cachorros</a></li>
              <li><a routerLink="/catalogo" [queryParams]="{ etapa: 'senior' }">Seniors</a></li>
            </ul>
          </div>
          <div>
            <h2 class="footer__h">Munami</h2>
            <ul>
              <li><a routerLink="/plan">Arma tu plan</a></li>
              <li><a routerLink="/" fragment="como-funciona">Cómo funciona</a></li>
              <li><a routerLink="/" fragment="preguntas">Preguntas frecuentes</a></li>
              <li><a routerLink="/cuenta">Mi cuenta y suscripciones</a></li>
            </ul>
          </div>
          <div>
            <h2 class="footer__h">Atención</h2>
            <ul>
              <li>Lun a sáb, 9:00 a 18:00</li>
              <li><a href="mailto:hola@munami.example">hola&#64;munami.example</a></li>
              <li>Pagos con tarjeta, Yape y Plin</li>
              <li><a routerLink="/" fragment="preguntas">Libro de reclamaciones</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__legal">
          <p>© {{ year }} Munami Pets. Demo de propuesta preparada por Rtres Web Solutions. Precios y productos referenciales.</p>
          <p><a routerLink="/creditos">Créditos de fotos</a></p>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer { background: var(--green-deep); color: #cfdccc; padding-block: 72px 32px; font-size: .9375rem; }
    .footer a { color: #f3f0e8; text-decoration: none; }
    .footer a:hover { color: var(--gold); }
    .footer__top { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1.2fr; gap: 40px; }
    .footer__brand p { margin-top: 20px; max-width: 34ch; }
    .footer__h { font: 700 .8125rem/1 var(--font-text); letter-spacing: .14em; text-transform: uppercase; color: var(--gold); margin-bottom: 18px; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
    li { min-height: 32px; display: flex; align-items: center; }
    .footer__legal { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; margin-top: 56px; padding-top: 24px; border-top: 1px solid #3d6447; font-size: .8125rem; color: #a9bea5; }
    @media (max-width: 900px) { .footer__top { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 520px) { .footer__top { grid-template-columns: 1fr; } }
  `,
})
export class SiteFooter {
  protected readonly year = new Date().getFullYear();
}
