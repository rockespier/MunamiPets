import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { PRODUCTS } from '../data/products';
import { PlateItem, Presentation, Product } from '../models';
import { DiscountService } from './discount.service';

const STORAGE_KEY = 'munami.plate';
export const FIRST_ORDER_SUBSCRIPTION_OFF = 0.5;
export const WELCOME_OFF = 0.1;
export const FREE_SHIPPING_FROM = 150;
export const SHIPPING = { lima: 10, provincias: 25 } as const;

export interface PlateLine extends PlateItem {
  product: Product;
  presentation: Presentation;
  subtotal: number;
  discount: number;
}

/** El "plato" reemplaza al carrito. Estado en signals, persistido en localStorage. */
@Injectable({ providedIn: 'root' })
export class PlateService {
  private readonly discount = inject(DiscountService);
  readonly items = signal<PlateItem[]>(load());

  readonly lines = computed<PlateLine[]>(() =>
    this.items().flatMap((i) => {
      const product = PRODUCTS.find((p) => p.slug === i.productSlug);
      const presentation = product?.presentations.find((p) => p.id === i.presentationId);
      if (!product || !presentation) return [];
      const subtotal = round(presentation.price * i.qty);
      const rate = i.everyWeeks ? FIRST_ORDER_SUBSCRIPTION_OFF : this.discount.claimed() ? WELCOME_OFF : 0;
      return [{ ...i, product, presentation, subtotal, discount: round(subtotal * rate) }];
    }),
  );
  readonly count = computed(() => this.items().reduce((n, i) => n + i.qty, 0));
  readonly subtotal = computed(() => round(this.lines().reduce((s, l) => s + l.subtotal, 0)));
  readonly discountTotal = computed(() => round(this.lines().reduce((s, l) => s + l.discount, 0)));
  readonly total = computed(() => round(this.subtotal() - this.discountTotal()));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items()));
      } catch {
        /* storage blocked: keep in memory */
      }
    });
  }

  add(item: Omit<PlateItem, 'key'>): void {
    const key = `${item.productSlug}|${item.presentationId}|${item.everyWeeks ?? 'unica'}`;
    this.items.update((list) => {
      const existing = list.find((i) => i.key === key);
      return existing
        ? list.map((i) => (i.key === key ? { ...i, qty: i.qty + item.qty } : i))
        : [...list, { ...item, key }];
    });
  }

  setQty(key: string, qty: number): void {
    if (qty <= 0) return this.remove(key);
    this.items.update((list) => list.map((i) => (i.key === key ? { ...i, qty } : i)));
  }

  remove(key: string): void {
    this.items.update((list) => list.filter((i) => i.key !== key));
  }

  clear(): void {
    this.items.set([]);
  }

  shippingFor(zone: keyof typeof SHIPPING): number {
    return this.total() >= FREE_SHIPPING_FROM ? 0 : SHIPPING[zone];
  }
}

function load(): PlateItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
