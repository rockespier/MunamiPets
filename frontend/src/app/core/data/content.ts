import { Testimonial } from '../models';
import { PHOTOS } from './photos';

/** Testimonios DE EJEMPLO para la demo: se reemplazan por reseñas reales de clientes de Munami. */
export const TESTIMONIALS: Testimonial[] = [
  { dog: 'Toby', owner: 'Lucía', district: 'Miraflores', quote: 'Le calcularon la porción exacta y bajó el kilo que le sobraba. Ahora espera la caja en la puerta.', photo: PHOTOS.beagle },
  { dog: 'Nala', owner: 'Diego', district: 'Surco', quote: 'Era muy mañosa para comer. Con la fresca deja el plato limpio en dos minutos.', photo: PHOTOS.frenchie },
  { dog: 'Rocky', owner: 'Andrea', district: 'La Molina', quote: 'Me olvidaba de comprar y se quedaba sin comida. Con la suscripción llega justo cada 4 semanas.', photo: PHOTOS.adult2 },
  { dog: 'Kira', owner: 'Martín', district: 'San Borja', quote: 'A sus 10 años está más activa. El senior le sentó bien a sus articulaciones.', photo: PHOTOS.senior },
];

export const COMPARISON = [
  { label: 'Primer ingrediente', munami: 'Carne fresca: pollo, res, pavo o salmón', other: 'Harinas de subproductos o cereales' },
  { label: 'Proceso', munami: 'Horneada a baja temperatura o cocida al vapor', other: 'Extrusión a alta temperatura' },
  { label: 'Conservantes', munami: 'Naturales (vitamina E, romero)', other: 'Artificiales (BHA, BHT)' },
  { label: 'Porción', munami: 'Calculada según su edad, raza, peso y actividad', other: 'Tabla genérica en la bolsa' },
  { label: 'Compra', munami: 'Llega sola a tu puerta cuando se va a acabar', other: 'Ir a la tienda y cargar la bolsa' },
];

export const GUARANTEES = [
  { title: 'Satisfacción garantizada', text: 'Si a tu perro no le gusta su primera bolsa, te devolvemos el dinero.' },
  { title: 'Sin amarres', text: 'Pausa, omite una entrega o cancela tu suscripción cuando quieras desde tu cuenta.' },
  { title: 'Fórmulas con veterinario', text: 'Cada receta está balanceada por un médico veterinario colegiado.' },
];

export const FAQS = [
  { q: '¿Cómo saben cuánto debe comer mi perro?', a: 'Calculamos su energía diaria con su peso, edad, nivel de actividad y si está esterilizado. Es una guía: tu veterinario siempre tiene la última palabra.' },
  { q: '¿A dónde hacen delivery?', a: 'Lima Metropolitana en 24 a 48 horas y provincias por courier en 3 a 5 días hábiles. Envío gratis desde S/ 150.' },
  { q: '¿Puedo pausar o cancelar la suscripción?', a: 'Sí, desde Mi cuenta: pausa, omite la próxima entrega, cambia la frecuencia o cancela sin penalidad.' },
  { q: '¿Cómo pago?', a: 'Con tarjeta de crédito o débito, Yape o Plin. Las suscripciones se cobran con tarjeta en cada entrega.' },
];
