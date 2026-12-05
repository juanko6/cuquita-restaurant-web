/**
 * Los textos de la web, fuera de las plantillas.
 *
 * Ningún literal de copy dentro de un `.astro`: así se traduce todo en un sitio y
 * un test comprueba que las dos versiones tienen exactamente las mismas claves, que
 * es la forma barata de no dejarse un bloque sin traducir.
 */
import es from '../content/copy/es.json' with { type: 'json' };
import en from '../content/copy/en.json' with { type: 'json' };
import type { Locale } from './menu/types.ts';

const copias = { es, en } as const;

export type Copy = typeof es;

export function copy(locale: Locale): Copy {
  return copias[locale];
}

/**
 * Rellena los huecos `{clave}` de un texto de copy.
 *
 * Solo se usa para las cifras de la carta, que las cuenta `menuCounts` en vez de
 * escribirlas a mano: el restaurante quita y pone platos cuando quiere y el número
 * tiene que seguirle. Si falta una clave, deja el hueco a la vista en vez de callarlo,
 * que es más fácil de ver en una revisión que un texto con un «undefined» dentro.
 */
export function conCifras(texto: string, cifras: Readonly<Record<string, number>>): string {
  return texto.replace(/\{(\w+)\}/g, (hueco, clave: string) => {
    const valor = cifras[clave];
    return valor === undefined ? hueco : String(valor);
  });
}

/** Las rutas equivalentes en cada idioma, para el enlace de cambio y el hreflang. */
export const RUTAS = {
  inicio: { es: '/', en: '/en/' },
  carta: { es: '/carta', en: '/en/menu' },
  experiencia: { es: '/nuestra-experiencia', en: '/en/our-experience' },
  visita: { es: '/visitanos', en: '/en/find-us' },
  legal: { es: '/legal', en: '/en/legal' },
} as const;

export type Ruta = keyof typeof RUTAS;

export function ruta(nombre: Ruta, locale: Locale): string {
  return RUTAS[nombre][locale];
}

export function otroIdioma(locale: Locale): Locale {
  return locale === 'es' ? 'en' : 'es';
}
