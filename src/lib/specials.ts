/**
 * Especiales del día.
 *
 * MenuUnfolded guarda cada especial con un array `recurrence_days` de enteros 0-6,
 * donde 0 es lunes. El restaurante limpió la lista en diciembre de 2026 y ahora trae
 * dos: la sopa de pollo solo el lunes, y los patacones con chicharrón todos los días
 * abiertos —los seis que no son martes—. El martes, día de cierre, ya no tiene nada
 * marcado, que era lo que había que arreglar en el proveedor.
 *
 * Por eso de miércoles a domingo no hay plato propio y el bloque de la portada lo
 * dice: tener un solo especial de día es una decisión suya, no un fallo de aquí.
 */

import type { Special } from './menu/types.ts';

export const WEEKDAYS = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export type { Special };

/** Índice de MenuUnfolded (0 = lunes) a partir de una fecha. */
export function toMenuDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function weekdayFromIndex(index: number): Weekday {
  const day = WEEKDAYS[index];
  if (!day) throw new RangeError(`Índice de día fuera de rango: ${index}`);
  return day;
}

/**
 * Especiales activos de un día concreto, en el orden en que llegan.
 * Devuelve un array vacío los días sin especial: el bloque de la home se apaga solo.
 */
export function specialsForDay(specials: readonly Special[], dayIndex: number): Special[] {
  if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex > 6) {
    throw new RangeError(`Índice de día fuera de rango: ${dayIndex}`);
  }
  return specials.filter((s) => s.isActive && s.recurrenceDays.includes(dayIndex));
}

/**
 * El especial que encabeza el bloque "Hoy en Cuquita": el más específico del día.
 * Un plato que solo sale los jueves manda sobre uno que sale todos los días.
 */
export function headlineSpecial(specials: readonly Special[], dayIndex: number): Special | null {
  const todays = specialsForDay(specials, dayIndex);
  if (todays.length === 0) return null;
  return todays.reduce((most, candidate) =>
    candidate.recurrenceDays.length < most.recurrenceDays.length ? candidate : most,
  );
}

/** Días que el restaurante abre: todos menos el martes. */
export const DIAS_ABIERTOS = 6;

/**
 * Un especial que está todos los días abiertos no es "el plato del jueves": es parte
 * de la oferta fija. Distinguirlos importa en la tira semanal, donde poner los
 * patacones de todos los días bajo el miércoles hace creer que son cosa del miércoles.
 */
export function isEveryday(special: Special): boolean {
  return special.recurrenceDays.length >= DIAS_ABIERTOS;
}

/** El plato propio de un día, ignorando los que están siempre. */
export function daySpecial(specials: readonly Special[], dayIndex: number): Special | null {
  const propios = specialsForDay(specials, dayIndex).filter((special) => !isEveryday(special));
  return propios[0] ?? null;
}

/** Los que están todos los días abiertos, para contarlos aparte. */
export function everydaySpecials(specials: readonly Special[]): Special[] {
  return specials.filter((special) => special.isActive && isEveryday(special));
}
