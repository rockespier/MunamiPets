export interface Photo {
  src: string;
  srcset?: string;
  width: number;
  height: number;
  alt: string;
}

export type FoodType = 'seca' | 'fresca' | 'cruda';
export type Stage = 'cachorro' | 'adulto' | 'senior';
export type Size = 'pequeña' | 'mediana' | 'grande';
export type Activity = 'baja' | 'media' | 'alta';
export type BodyCondition = 'delgado' | 'ideal' | 'sobrepeso';

export interface Presentation {
  id: string;
  label: string;
  grams: number;
  price: number;
}

export interface NutrientRow {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  type: FoodType;
  stages: Stage[];
  sizes: Size[];
  tagline: string;
  description: string;
  kcalPerKg: number;
  colour: string;
  ingredients: string[];
  nutrition: NutrientRow[];
  presentations: Presentation[];
}

export interface Breed {
  name: string;
  size: Size;
}

export interface DogProfile {
  name: string;
  ageYears: number;
  ageMonths: number;
  breed: string;
  size: Size;
  weightKg: number;
  sterilised: boolean;
  condition: BodyCondition;
  activity: Activity;
  foodType: FoodType;
}

export interface PlanResult {
  stage: Stage;
  kcalPerDay: number;
  product: Product;
  presentation: Presentation;
  gramsPerDay: number;
  daysPerBag: number;
  everyWeeks: 2 | 4 | 6;
  pricePerDay: number;
}

export interface PlateItem {
  key: string;
  productSlug: string;
  presentationId: string;
  qty: number;
  /** null = compra única */
  everyWeeks: 2 | 4 | 6 | null;
  dogName?: string;
}

export type SubscriptionStatus = 'activa' | 'pausada';

export interface Subscription {
  id: string;
  dogName: string;
  productSlug: string;
  presentationId: string;
  qty: number;
  everyWeeks: 2 | 4 | 6;
  nextDelivery: string;
  status: SubscriptionStatus;
}

export interface PastOrder {
  number: string;
  date: string;
  items: string;
  total: number;
  status: 'Entregado' | 'En camino';
}

export interface Testimonial {
  dog: string;
  owner: string;
  district: string;
  quote: string;
  photo: Photo;
}
