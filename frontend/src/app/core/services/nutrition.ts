import { DogProfile, PlanResult, Presentation, Product, Size, Stage } from '../models';

/**
 * Recomendador orientativo (no reemplaza la indicación de un veterinario).
 * RER = 70 × kg^0.75 · MER = RER × factor según etapa, actividad y esterilización.
 */

export function lifeStage(totalMonths: number, size: Size): Stage {
  const puppyUntil = size === 'grande' ? 15 : 12;
  const seniorFrom = size === 'grande' ? 72 : 84;
  if (totalMonths < puppyUntil) return 'cachorro';
  if (totalMonths >= seniorFrom) return 'senior';
  return 'adulto';
}

export function restingEnergy(weightKg: number): number {
  return 70 * Math.pow(weightKg, 0.75);
}

export function energyFactor(dog: DogProfile, stage: Stage, totalMonths: number): number {
  let factor: number;
  if (stage === 'cachorro') factor = totalMonths < 4 ? 3 : 2;
  else if (stage === 'senior') factor = 1.2;
  else factor = { baja: 1.4, media: 1.6, alta: 1.8 }[dog.activity];
  if (dog.sterilised && stage !== 'cachorro') factor -= 0.2;
  return factor;
}

export function dailyCalories(dog: DogProfile): number {
  const months = dog.ageYears * 12 + dog.ageMonths;
  const stage = lifeStage(months, dog.size);
  const weight = dog.condition === 'sobrepeso' ? dog.weightKg * 0.9 : dog.weightKg;
  const extra = dog.condition === 'delgado' ? 1.1 : 1;
  return Math.round(restingEnergy(weight) * energyFactor(dog, stage, months) * extra);
}

export function gramsPerDay(kcalPerDay: number, product: Product): number {
  return Math.round((kcalPerDay / product.kcalPerKg) * 1000);
}

/** Producto de la línea elegida que mejor calza con la etapa y el tamaño. */
export function pickProduct(products: Product[], dog: DogProfile, stage: Stage): Product {
  const ofType = products.filter((p) => p.type === dog.foodType);
  const pool = ofType.length ? ofType : products;
  return (
    pool.find((p) => p.stages.includes(stage) && p.sizes.includes(dog.size)) ??
    pool.find((p) => p.stages.includes(stage)) ??
    pool.find((p) => p.sizes.includes(dog.size)) ??
    pool[0]
  );
}

/** Frecuencia de entrega más cercana a la duración real de la bolsa. */
export function deliveryWeeks(daysPerBag: number): 2 | 4 | 6 {
  const options = [2, 4, 6] as const;
  return options.reduce((best, w) => (Math.abs(w * 7 - daysPerBag) < Math.abs(best * 7 - daysPerBag) ? w : best));
}

/** Presentación que dura más cerca de 4 semanas (sin pasar de 6). */
export function pickPresentation(product: Product, grams: number): Presentation {
  const ideal = 28;
  const scored = product.presentations.map((p) => ({ p, days: p.grams / grams }));
  const withinSix = scored.filter((s) => s.days <= 42);
  const pool = withinSix.length ? withinSix : [scored.reduce((a, b) => (a.days < b.days ? a : b))];
  return pool.reduce((a, b) => (Math.abs(b.days - ideal) < Math.abs(a.days - ideal) ? b : a)).p;
}

export function buildPlan(products: Product[], dog: DogProfile): PlanResult {
  const months = dog.ageYears * 12 + dog.ageMonths;
  const stage = lifeStage(months, dog.size);
  const kcalPerDay = dailyCalories(dog);
  const product = pickProduct(products, dog, stage);
  const grams = gramsPerDay(kcalPerDay, product);
  const presentation = pickPresentation(product, grams);
  const daysPerBag = Math.floor(presentation.grams / grams);
  return {
    stage,
    kcalPerDay,
    product,
    presentation,
    gramsPerDay: grams,
    daysPerBag,
    everyWeeks: deliveryWeeks(daysPerBag),
    pricePerDay: Math.round((presentation.price / presentation.grams) * grams * 100) / 100,
  };
}
