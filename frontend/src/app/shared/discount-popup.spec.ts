import { TestBed } from '@angular/core/testing';
import { DiscountService } from '../core/services/discount.service';
import { DiscountPopup } from './discount-popup';

describe('DiscountPopup', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [DiscountPopup] });
  });

  it('minimises to a pill on close and reopens from it', async () => {
    const svc = TestBed.inject(DiscountService);
    const fixture = TestBed.createComponent(DiscountPopup);
    svc.open();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    (el.querySelector('.close') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(svc.state()).toBe('minimised');
    expect(el.querySelector('.pill')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('munami.discount')!).state).toBe('minimised');
    (el.querySelector('.pill') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('rejects invalid email and shows the code after a valid one', async () => {
    const svc = TestBed.inject(DiscountService);
    const fixture = TestBed.createComponent(DiscountPopup);
    svc.open();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'nope';
    input.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelector('.error')).toBeTruthy();
    input.value = 'lucia@correo.pe';
    input.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(svc.claimed()).toBe(true);
    expect(el.textContent).toContain('BIENVENIDO10');
  });
});
