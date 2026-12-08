import { Injectable, computed, signal } from '@angular/core';
import { PRODUCTS } from '../data/products';
import { PastOrder, Subscription } from '../models';

const DEMO_USER = { name: 'Lucía', email: 'lucia@ejemplo.pe' };

const INITIAL: Subscription[] = [
  { id: 'S-1042', dogName: 'Toby', productSlug: 'clasica-pollo-arroz', presentationId: '7kg', qty: 1, everyWeeks: 4, nextDelivery: '2026-12-15', status: 'activa' },
  { id: 'S-1043', dogName: 'Mora', productSlug: 'fresca-res-quinua', presentationId: '2kg', qty: 2, everyWeeks: 2, nextDelivery: '2026-12-10', status: 'activa' },
];

const HISTORY: PastOrder[] = [
  { number: 'MP-30871', date: '2026-11-17', items: 'Clásica Pollo & Arroz 7 kg', total: 199.9, status: 'Entregado' },
  { number: 'MP-30812', date: '2026-11-26', items: 'Fresca Res & Quinua 2 kg ×2', total: 179.8, status: 'Entregado' },
  { number: 'MP-30544', date: '2026-10-20', items: 'Clásica Pollo & Arroz 7 kg', total: 199.9, status: 'Entregado' },
  { number: 'MP-30401', date: '2026-10-13', items: 'Fresca Res & Quinua 2 kg ×2', total: 179.8, status: 'Entregado' },
];

/** Cuenta simulada. F2: GET/PATCH /api/me/subscriptions. */
@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  readonly user = signal<{ name: string; email: string } | null>(null);
  readonly subscriptions = signal<Subscription[]>(structuredClone(INITIAL));
  readonly history = HISTORY;
  readonly active = computed(() => this.subscriptions().filter((s) => s.status === 'activa'));

  login(email: string): void {
    this.user.set({ ...DEMO_USER, email: email || DEMO_USER.email });
  }

  logout(): void {
    this.user.set(null);
  }

  togglePause(id: string): void {
    this.patch(id, (s) => ({ ...s, status: s.status === 'activa' ? 'pausada' : 'activa' }));
  }

  /** Omite la próxima entrega: la mueve un ciclo hacia adelante. */
  skipNext(id: string): void {
    this.patch(id, (s) => ({ ...s, nextDelivery: addDays(s.nextDelivery, s.everyWeeks * 7) }));
  }

  setFrequency(id: string, everyWeeks: 2 | 4 | 6): void {
    this.patch(id, (s) => ({ ...s, everyWeeks }));
  }

  setQty(id: string, qty: number): void {
    if (qty < 1) return;
    this.patch(id, (s) => ({ ...s, qty }));
  }

  productOf(s: Subscription) {
    const product = PRODUCTS.find((p) => p.slug === s.productSlug)!;
    const presentation = product.presentations.find((p) => p.id === s.presentationId)!;
    return { product, presentation, price: Math.round(presentation.price * s.qty * 100) / 100 };
  }

  private patch(id: string, fn: (s: Subscription) => Subscription): void {
    this.subscriptions.update((list) => list.map((s) => (s.id === id ? fn(s) : s)));
  }
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
