import { describe, expect, it } from 'vitest';
import { getMenu } from '../../src/lib/menu/index.ts';
import { readCache, MenuCacheError } from '../../src/lib/menu/cache.ts';
import { imageFileName, toMenu } from '../../src/lib/menu/mapper.ts';
import { menuResponseSchema } from '../../src/lib/menu/schema.ts';

describe('la caché versionada', () => {
  it('tiene las dos versiones y pasan el mismo esquema que la API', () => {
    expect(() => readCache('es')).not.toThrow();
    expect(() => readCache('en')).not.toThrow();
  });

  it('avisa con un mensaje útil si falta un idioma', () => {
    // @ts-expect-error se comprueba a propósito un idioma que no existe
    expect(() => readCache('fr')).toThrow(MenuCacheError);
  });
});

describe('getMenu', () => {
  it('devuelve la carta completa en español', () => {
    const menu = getMenu('es');
    const dishes = menu.categories.flatMap((category) => category.dishes);

    // Sin número fijo, por lo mismo que en los especiales: el restaurante quitó seis
    // antojitos de golpe y el test se cayó sin que nada estuviera mal. Las cifras que
    // salen en el copy las cuenta `menuCounts`, así que tampoco hay que escribirlas
    // aquí. Lo que sí tiene que cumplirse es que la carta llegue entera y poblada.
    expect(menu.categories.length).toBeGreaterThan(5);
    expect(dishes.length).toBeGreaterThan(50);
    expect(menu.categories.every((category) => category.dishes.length > 0)).toBe(true);
    expect(menu.restaurantName).toBe('Cuquita Restaurant');
  });

  it('trae los especiales con días válidos', () => {
    const menu = getMenu('es');

    // Sin número fijo a propósito: los especiales los edita el restaurante y ya
    // cambiaron una vez —quitaron la sopa de pollo del lunes, añadieron la sopita
    // del miércoles y la costilla ahumada—, lo que rompía el test sin que nada
    // estuviera mal. Lo que sí tiene que cumplirse es la forma.
    expect(menu.specials.length).toBeGreaterThan(0);

    for (const special of menu.specials) {
      expect(special.title.length).toBeGreaterThan(0);
      expect(special.price).toBeGreaterThan(0);
      expect(special.recurrenceDays.length).toBeGreaterThan(0);
      for (const dia of special.recurrenceDays) {
        expect(dia).toBeGreaterThanOrEqual(0);
        expect(dia).toBeLessThanOrEqual(6);
      }
    }
  });

  it('algún día de la semana tiene plato propio', () => {
    const menu = getMenu('es');

    // Si esto falla, la tira semanal de la portada se queda vacía: o el
    // restaurante quitó todos los especiales de día, o algo se rompió al leerlos.
    const conPlatoPropio = [0, 1, 2, 3, 4, 5, 6].filter((dia) =>
      menu.specials.some(
        (s) => s.isActive && s.recurrenceDays.includes(dia) && s.recurrenceDays.length < 6,
      ),
    );

    expect(conPlatoPropio.length).toBeGreaterThan(0);
    // El martes cierra: no debería tener plato propio nunca.
    expect(conPlatoPropio).not.toContain(1);
  });

  it('deja los platos sin descripción como null y no como cadena vacía', () => {
    const dishes = getMenu('es').categories.flatMap((category) => category.dishes);
    const sinTexto = dishes.filter((dish) => dish.description === null);

    // Decisión del cliente (P-15): la carta se queda como está. La ficha de plato
    // tiene que funcionar con los que vengan sin descripción, que son más de un tercio.
    expect(sinTexto.length).toBeGreaterThan(0);
    expect(dishes.every((dish) => dish.description !== '')).toBe(true);
  });

  it('da a todos los platos una foto normalizada a webp', () => {
    const dishes = getMenu('es').categories.flatMap((category) => category.dishes);
    expect(dishes.every((dish) => dish.image?.endsWith('.webp'))).toBe(true);
  });

  it('la versión en inglés tiene los mismos platos y más descripciones', () => {
    const es = getMenu('es').categories.flatMap((category) => category.dishes);
    const en = getMenu('en').categories.flatMap((category) => category.dishes);
    const descritos = (dishes: typeof es) => dishes.filter((d) => d.description).length;

    expect(en.map((d) => d.id).sort()).toEqual(es.map((d) => d.id).sort());
    expect(descritos(en)).toBeGreaterThan(descritos(es));
  });
});

describe('el mapeo', () => {
  const base = menuResponseSchema.parse(readCache('es'));

  it('ordena las categorías por su sort_order y no por el orden de llegada', () => {
    const revuelto = { ...base, categories: [...base.categories].reverse() };
    const orders = toMenu(revuelto, 'es').categories.map((category) => category.order);

    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('descarta las categorías vacías: no pintan nada en la carta', () => {
    const conVacia = {
      ...base,
      categories: [...base.categories, { ...base.categories[0], id: 'vacia', dishes: [] }],
    };
    const ids = toMenu(conVacia, 'es').categories.map((category) => category.id);

    expect(ids).not.toContain('vacia');
  });
});

describe('imageFileName', () => {
  it('nombra por el id del plato, no por el archivo remoto', () => {
    expect(imageFileName('abc-123', 'https://example.com/uploads/dish_2026.jpg')).toBe(
      'abc-123.webp',
    );
  });

  it('devuelve null cuando el plato no trae foto', () => {
    expect(imageFileName('abc-123', null)).toBeNull();
  });
});

describe('coherencia de la caché', () => {
  it('cada archivo declara el idioma que le corresponde', () => {
    // Su API devuelve siempre language: "es", también con ?lang=en. writeCache lo
    // normaliza para que en.json no se contradiga a sí mismo.
    expect(readCache('es').menu.language).toBe('es');
    expect(readCache('en').menu.language).toBe('en');
  });
});
