import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { PlateService } from '../../core/services/plate.service';
import { Plan } from './plan';

describe('Plan wizard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [Plan], providers: [provideRouter([])] });
  });

  function set(el: HTMLElement, selector: string, value: string) {
    const input = el.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
    input.value = value;
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
  }

  it('blocks step 1 without a name, then builds a plan and subscribes', async () => {
    const fixture = TestBed.createComponent(Plan);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const submit = () => (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));

    submit();
    await fixture.whenStable();
    expect(el.querySelector('.error')).toBeTruthy();

    set(el, '#name', 'Toby');
    submit();
    await fixture.whenStable();
    set(el, '#ageYears', '4');
    set(el, '#breed', 'Beagle');
    submit();
    await fixture.whenStable();
    set(el, '#weightKg', '12');
    submit();
    await fixture.whenStable();

    expect(el.querySelector('.result h1')?.textContent).toContain('Clásica');
    expect(el.textContent).toContain('El plan de Toby');

    (el.querySelector('.result .btn--cta') as HTMLButtonElement).click();
    const plate = TestBed.inject(PlateService);
    expect(plate.items()[0]).toMatchObject({ productSlug: 'clasica-pollo-arroz', everyWeeks: 4, dogName: 'Toby' });
    expect(navigate).toHaveBeenCalledWith(['/plato']);
  });
});
