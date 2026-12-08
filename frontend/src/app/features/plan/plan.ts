import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BREEDS, PRODUCTS, TYPE_LABEL } from '../../core/data/products';
import { Activity, BodyCondition, DogProfile, FoodType, PlanResult } from '../../core/models';
import { buildPlan } from '../../core/services/nutrition';
import { FIRST_ORDER_SUBSCRIPTION_OFF, PlateService } from '../../core/services/plate.service';
import { Bag } from '../../shared/bag';
import { SolesPipe } from '../../shared/soles.pipe';

type Step = 1 | 2 | 3 | 4;

@Component({
  selector: 'app-plan',
  imports: [ReactiveFormsModule, RouterLink, Bag, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plan.html',
  styleUrl: './plan.scss',
})
export class Plan {
  private readonly plate = inject(PlateService);
  private readonly router = inject(Router);
  protected readonly breeds = BREEDS;
  protected readonly typeLabel = TYPE_LABEL;
  protected readonly off = FIRST_ORDER_SUBSCRIPTION_OFF;
  protected readonly labels = ['Tu perro', 'Edad y raza', 'Cuerpo y rutina', 'Su plan'];
  protected readonly step = signal<Step>(1);
  protected readonly result = signal<PlanResult | null>(null);

  protected readonly activities: { id: Activity; label: string; hint: string }[] = [
    { id: 'baja', label: 'Tranquilo', hint: 'Paseos cortos, mucho sofá' },
    { id: 'media', label: 'Activo', hint: '1 a 2 paseos al día' },
    { id: 'alta', label: 'Muy activo', hint: 'Corre, juega y entrena a diario' },
  ];
  protected readonly conditions: { id: BodyCondition; label: string }[] = [
    { id: 'delgado', label: 'Delgado' },
    { id: 'ideal', label: 'Ideal' },
    { id: 'sobrepeso', label: 'Con unos kilos de más' },
  ];
  protected readonly foodTypes: FoodType[] = ['seca', 'fresca', 'cruda'];

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(30)]],
    ageYears: [2, [Validators.required, Validators.min(0), Validators.max(20)]],
    ageMonths: [0, [Validators.required, Validators.min(0), Validators.max(11)]],
    breed: ['', Validators.required],
    weightKg: [12, [Validators.required, Validators.min(1), Validators.max(90)]],
    sterilised: [false],
    condition: ['ideal' as BodyCondition],
    activity: ['media' as Activity],
    foodType: ['seca' as FoodType],
  });

  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly dogName = computed(() => this.value().name?.trim() || 'tu perro');

  protected touchedInvalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  protected next(): void {
    const fields: Record<Step, (keyof typeof this.form.controls)[]> = {
      1: ['name'],
      2: ['ageYears', 'ageMonths', 'breed'],
      3: ['weightKg'],
      4: [],
    };
    const current = this.step();
    const invalid = fields[current].filter((f) => this.form.controls[f].invalid);
    if (invalid.length) {
      invalid.forEach((f) => this.form.controls[f].markAsTouched());
      return;
    }
    if (current === 3) this.result.set(buildPlan(PRODUCTS, this.profile()));
    if (current < 4) this.step.set((current + 1) as Step);
  }

  protected back(): void {
    if (this.step() > 1) this.step.set((this.step() - 1) as Step);
  }

  protected subscribe(): void {
    const r = this.result();
    if (!r) return;
    this.plate.add({ productSlug: r.product.slug, presentationId: r.presentation.id, qty: 1, everyWeeks: r.everyWeeks, dogName: this.dogName() });
    this.router.navigate(['/plato']);
  }

  private profile(): DogProfile {
    const v = this.form.getRawValue();
    const breed = BREEDS.find((b) => b.name === v.breed) ?? BREEDS[1];
    return { ...v, name: v.name.trim(), size: breed.size };
  }
}
