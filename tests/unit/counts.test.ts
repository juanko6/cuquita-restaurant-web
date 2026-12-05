import { describe, expect, it } from 'vitest';
import { menuCounts } from '../../src/lib/menu/counts.ts';
import { getMenu } from '../../src/lib/menu/index.ts';
import { conCifras, copy } from '../../src/lib/i18n.ts';
import { LOCALES } from '../../src/lib/menu/types.ts';

describe('menuCounts', () => {
  it('reparte la carta real entre comida y bebida sin perder ni un plato', () => {
    const menu = getMenu('es');
    const cifras = menuCounts(menu);
    const platos = menu.categories.flatMap((category) => category.dishes).length;

    expect(cifras.total).toBe(platos);
    expect(cifras.comida + cifras.bebidas).toBe(cifras.total);
    expect(cifras.comida).toBeGreaterThan(cifras.bebidas);
    expect(cifras.bebidas).toBeGreaterThan(0);
  });

  it('cuenta lo mismo en los dos idiomas: son los mismos platos', () => {
    expect(menuCounts(getMenu('en'))).toEqual(menuCounts(getMenu('es')));
  });
});

describe('conCifras', () => {
  it('sustituye los huecos por el número que les toca', () => {
    expect(conCifras('{comida} platos y {bebidas} bebidas', { comida: 68, bebidas: 14 })).toBe(
      '68 platos y 14 bebidas',
    );
  });

  it('deja el hueco a la vista si falta la clave, en vez de escribir undefined', () => {
    expect(conCifras('{platos} platos', {})).toBe('{platos} platos');
  });
});

describe('los textos con cifras de la carta', () => {
  // Las tres frases que llevan números son las que se cayeron cuando el restaurante
  // quitó seis antojitos. Si alguien vuelve a escribir la cifra a mano, esto lo pilla.
  const CLAVES = ['{total}', '{comida}', '{bebidas}'] as const;

  for (const locale of LOCALES) {
    it(`no tienen ninguna cifra escrita a mano en ${locale}`, () => {
      const t = copy(locale);
      const textos = [t.carta.descripcion, t.carta.entradilla, t.inicio.conceptoTexto];

      for (const texto of textos) {
        expect(CLAVES.some((clave) => texto.includes(clave))).toBe(true);
        expect(texto).not.toMatch(/\b\d{2}\s+(platos|dishes)\b/);
      }
    });

    it(`se rellenan por completo en ${locale}`, () => {
      const t = copy(locale);
      const cifras = menuCounts(getMenu(locale));
      const textos = [t.carta.descripcion, t.carta.entradilla, t.inicio.conceptoTexto];

      for (const texto of textos) {
        expect(conCifras(texto, cifras)).not.toMatch(/\{\w+\}/);
      }
    });
  }
});
