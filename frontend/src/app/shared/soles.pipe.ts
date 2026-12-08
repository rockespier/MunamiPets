import { Pipe, PipeTransform } from '@angular/core';

const formatter = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 129.9 → "S/ 129.90" */
@Pipe({ name: 'soles' })
export class SolesPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '' : `S/ ${formatter.format(value)}`;
  }
}
