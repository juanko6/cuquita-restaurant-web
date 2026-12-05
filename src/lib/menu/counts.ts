/**
 * Cuántos platos hay, contados del propio menú.
 *
 * El copy decía «88 platos» y «setenta y cuatro de comida» a mano, y el restaurante
 * quitó seis antojitos sin avisar a nadie: la web siguió prometiendo 88 durante meses.
 * Las cifras se cuentan aquí y se interpolan en el texto, así que la próxima vez que
 * toquen la carta en MenuUnfolded el número se corrige solo en el siguiente build.
 *
 * La separación entre comida y bebida sale del nombre de la categoría, que es el único
 * dato que da el proveedor: no hay marca de tipo. Si algún día añaden una categoría de
 * bebidas con otro nombre, se añade aquí y el test de la carta lo canta.
 */
import type { Menu } from './types.ts';

const BEBIDA = /bebidas|beverages|sodas|drinks/i;

/**
 * Tipo y no interfaz: así TypeScript le da firma de índice implícita y entra tal cual
 * en `conCifras`, que recibe un diccionario de cifras.
 */
export type MenuCounts = {
  /** Platos de comida: todo lo que no cae en una categoría de bebida. */
  readonly comida: number;
  readonly bebidas: number;
  readonly total: number;
};

export function menuCounts(menu: Menu): MenuCounts {
  let comida = 0;
  let bebidas = 0;

  for (const category of menu.categories) {
    if (BEBIDA.test(category.name)) bebidas += category.dishes.length;
    else comida += category.dishes.length;
  }

  return { comida, bebidas, total: comida + bebidas };
}
