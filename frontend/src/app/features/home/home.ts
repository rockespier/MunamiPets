import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPARISON, FAQS, GUARANTEES, TESTIMONIALS } from '../../core/data/content';
import { PHOTOS } from '../../core/data/photos';
import { PRODUCTS, TYPE_LABEL } from '../../core/data/products';
import { FoodType } from '../../core/models';
import { Bag } from '../../shared/bag';
import { SolesPipe } from '../../shared/soles.pipe';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Bag, SolesPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly photos = PHOTOS;
  protected readonly heroBag = PRODUCTS[0];
  protected readonly stages = [
    { id: 'cachorro', title: 'Cachorro', range: 'Hasta 12 meses', text: 'DHA y calcio para crecer fuerte.', photo: PHOTOS.puppy },
    { id: 'adulto', title: 'Adulto', range: '1 a 7 años', text: 'Energía justa para su día a día.', photo: PHOTOS.collie },
    { id: 'senior', title: 'Senior', range: 'Desde 7 años', text: 'Articulaciones y peso bajo control.', photo: PHOTOS.senior },
  ];
  protected readonly steps = [
    { title: 'Cuéntanos de tu perro', text: 'Edad, raza, peso y actividad. Toma un minuto.' },
    { title: 'Recibe su plan', text: 'La línea ideal, su porción diaria en gramos y cada cuánto se acaba la bolsa.' },
    { title: 'Llega a tu puerta', text: 'Cada 2, 4 o 6 semanas. Pausa o cambia cuando quieras.' },
  ];
  protected readonly lines = (['seca', 'fresca', 'cruda'] as FoodType[]).map((type) => {
    const products = PRODUCTS.filter((p) => p.type === type);
    const from = Math.min(...products.flatMap((p) => p.presentations.map((x) => x.price)));
    return { type, label: TYPE_LABEL[type], product: products[0], count: products.length, from };
  });
  protected readonly lineText: Record<FoodType, string> = {
    seca: 'Práctica y crocante, horneada a baja temperatura.',
    fresca: 'Comida real cocida al vapor, en porciones listas.',
    cruda: 'Dieta BARF balanceada en medallones congelados.',
  };
  protected readonly comparison = COMPARISON;
  protected readonly testimonials = TESTIMONIALS;
  protected readonly guarantees = GUARANTEES;
  protected readonly faqs = FAQS;
}
