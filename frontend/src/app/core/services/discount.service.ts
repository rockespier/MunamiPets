import { Injectable, effect, signal } from '@angular/core';

export type PopupState = 'idle' | 'open' | 'minimised' | 'hidden';

interface Stored {
  state: PopupState;
  email: string | null;
}

const KEY = 'munami.discount';

/**
 * Popup de 10 % a cambio del email. Al cerrarlo se minimiza a una píldora que acompaña
 * la navegación; al dejar el email queda reclamado. F1: POST /api/leads.
 */
@Injectable({ providedIn: 'root' })
export class DiscountService {
  readonly code = 'BIENVENIDO10';
  readonly state = signal<PopupState>(read().state);
  readonly email = signal<string | null>(read().email);
  readonly claimed = signal<boolean>(read().email !== null);

  constructor() {
    effect(() => {
      const value: Stored = { state: this.state(), email: this.email() };
      try {
        localStorage.setItem(KEY, JSON.stringify(value));
      } catch {
        /* ignore */
      }
    });
  }

  open(): void {
    this.state.set('open');
  }

  /** Primera visita: abre el popup tras unos segundos. */
  scheduleFirstOpen(delayMs = 6000): void {
    if (this.state() !== 'idle') return;
    setTimeout(() => {
      const busy = /^\/(plan|plato|checkout|cuenta)/.test(location.pathname);
      if (this.state() === 'idle' && !busy) this.open();
    }, delayMs);
  }

  minimise(): void {
    this.state.set(this.claimed() ? 'hidden' : 'minimised');
  }

  claim(email: string): void {
    this.email.set(email.trim().toLowerCase());
    this.claimed.set(true);
  }

  dismissForGood(): void {
    this.state.set('hidden');
  }
}

function read(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Stored;
  } catch {
    /* ignore */
  }
  return { state: 'idle', email: null };
}
