import { PRODUCTS } from '../data/products';
import { DogProfile } from '../models';
import { buildPlan, dailyCalories, deliveryWeeks, lifeStage, restingEnergy } from './nutrition';

const toby: DogProfile = {
  name: 'Toby', ageYears: 4, ageMonths: 0, breed: 'Beagle', size: 'mediana', weightKg: 12,
  sterilised: false, condition: 'ideal', activity: 'media', foodType: 'seca',
};

describe('nutrition', () => {
  it('classifies life stage by age and size', () => {
    expect(lifeStage(6, 'pequeña')).toBe('cachorro');
    expect(lifeStage(13, 'grande')).toBe('cachorro');
    expect(lifeStage(13, 'pequeña')).toBe('adulto');
    expect(lifeStage(80, 'grande')).toBe('senior');
    expect(lifeStage(80, 'pequeña')).toBe('adulto');
  });

  it('computes resting energy', () => {
    expect(Math.round(restingEnergy(10))).toBe(394);
  });

  it('applies activity, sterilisation and body condition', () => {
    const base = dailyCalories(toby); // 70·12^0.75·1.6 ≈ 721
    expect(base).toBeGreaterThan(700);
    expect(base).toBeLessThan(740);
    expect(dailyCalories({ ...toby, sterilised: true })).toBeLessThan(base);
    expect(dailyCalories({ ...toby, condition: 'sobrepeso' })).toBeLessThan(base);
    expect(dailyCalories({ ...toby, activity: 'alta' })).toBeGreaterThan(base);
  });

  it('rounds delivery frequency to 2, 4 or 6 weeks', () => {
    expect(deliveryWeeks(10)).toBe(2);
    expect(deliveryWeeks(30)).toBe(4);
    expect(deliveryWeeks(50)).toBe(6);
  });

  it('builds a plan for an adult medium dog on kibble', () => {
    const plan = buildPlan(PRODUCTS, toby);
    expect(plan.stage).toBe('adulto');
    expect(plan.product.slug).toBe('clasica-pollo-arroz');
    expect(plan.gramsPerDay).toBeGreaterThan(190);
    expect(plan.gramsPerDay).toBeLessThan(210);
    expect(plan.presentation.id).toBe('7kg'); // ~35 días
    expect(plan.everyWeeks).toBe(4);
    expect(plan.pricePerDay).toBeGreaterThan(5);
  });

  it('recommends the puppy line for a 5-month puppy', () => {
    const plan = buildPlan(PRODUCTS, { ...toby, ageYears: 0, ageMonths: 5, weightKg: 6 });
    expect(plan.product.slug).toBe('cachorro-salmon');
  });

  it('recommends the senior line and respects fresh food preference', () => {
    expect(buildPlan(PRODUCTS, { ...toby, ageYears: 9 }).product.slug).toBe('senior-pavo-camote');
    expect(buildPlan(PRODUCTS, { ...toby, foodType: 'fresca' }).product.type).toBe('fresca');
  });
});
