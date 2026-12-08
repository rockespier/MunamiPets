import { TestBed } from '@angular/core/testing';
import { DiscountService } from './discount.service';
import { PlateService } from './plate.service';

describe('PlateService', () => {
  let plate: PlateService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    plate = TestBed.inject(PlateService);
  });

  it('merges identical items and counts quantity', () => {
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '7kg', qty: 1, everyWeeks: 4 });
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '7kg', qty: 1, everyWeeks: 4 });
    expect(plate.items().length).toBe(1);
    expect(plate.count()).toBe(2);
  });

  it('applies 50% to subscriptions and nothing to one-off purchases without coupon', () => {
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '7kg', qty: 1, everyWeeks: 4 });
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '2kg', qty: 1, everyWeeks: null });
    expect(plate.subtotal()).toBeCloseTo(199.9 + 69.9, 2);
    expect(plate.discountTotal()).toBeCloseTo(99.95, 2);
  });

  it('applies 10% welcome coupon to one-off purchases once claimed', () => {
    TestBed.inject(DiscountService).claim('a@b.com');
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '2kg', qty: 1, everyWeeks: null });
    expect(plate.discountTotal()).toBeCloseTo(6.99, 2);
  });

  it('removes when quantity drops to zero and charges shipping under the threshold', () => {
    plate.add({ productSlug: 'clasica-pollo-arroz', presentationId: '2kg', qty: 1, everyWeeks: null });
    expect(plate.shippingFor('lima')).toBe(10);
    expect(plate.shippingFor('provincias')).toBe(25);
    plate.setQty(plate.items()[0].key, 0);
    expect(plate.items()).toEqual([]);
  });
});
