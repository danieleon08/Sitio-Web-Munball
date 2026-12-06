import { Pipe, PipeTransform } from '@angular/core';
import { formatCop } from '../../core/utils/format';

/** Formatea un precio en pesos colombianos: `{{ 129900 | cop }}` → "$ 129.900". */
@Pipe({ name: 'cop' })
export class CopPipe implements PipeTransform {
  transform(value: number): string {
    return formatCop(value);
  }
}
