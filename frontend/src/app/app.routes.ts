import { Routes } from '@angular/router';
import { Home } from './features/home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Munami Pets · Alimento para perros con delivery en Lima' },
  { path: 'plan', loadComponent: () => import('./features/plan/plan').then((m) => m.Plan), title: 'Arma tu plan · Munami Pets' },
  { path: 'catalogo', loadComponent: () => import('./features/catalogo/catalogo').then((m) => m.Catalogo), title: 'Alimentos · Munami Pets' },
  { path: 'catalogo/:slug', loadComponent: () => import('./features/catalogo/producto').then((m) => m.Producto) },
  { path: 'plato', loadComponent: () => import('./features/plato/plato').then((m) => m.Plato), title: 'Mi plato · Munami Pets' },
  { path: 'checkout', loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout), title: 'Finalizar compra · Munami Pets' },
  { path: 'cuenta', loadComponent: () => import('./features/cuenta/cuenta').then((m) => m.Cuenta), title: 'Mi cuenta · Munami Pets' },
  { path: 'creditos', loadComponent: () => import('./features/creditos/creditos').then((m) => m.Creditos), title: 'Créditos · Munami Pets' },
  { path: '**', redirectTo: '' },
];
