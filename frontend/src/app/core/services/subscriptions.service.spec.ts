import { TestBed } from '@angular/core/testing';
import { SubscriptionsService, addDays } from './subscriptions.service';

describe('SubscriptionsService', () => {
  let subs: SubscriptionsService;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    subs = TestBed.inject(SubscriptionsService);
  });

  it('pauses and reactivates', () => {
    subs.togglePause('S-1042');
    expect(subs.active().map((s) => s.id)).toEqual(['S-1043']);
    subs.togglePause('S-1042');
    expect(subs.active().length).toBe(2);
  });

  it('skips next delivery by one cycle', () => {
    subs.skipNext('S-1042');
    expect(subs.subscriptions().find((s) => s.id === 'S-1042')!.nextDelivery).toBe('2027-01-12');
  });

  it('changes frequency and ignores quantity below 1', () => {
    subs.setFrequency('S-1043', 6);
    subs.setQty('S-1043', 0);
    const s = subs.subscriptions().find((x) => x.id === 'S-1043')!;
    expect(s.everyWeeks).toBe(6);
    expect(s.qty).toBe(2);
  });

  it('adds days across months', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });
});
