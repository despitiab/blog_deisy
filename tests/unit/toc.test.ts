import { describe, expect, it } from 'vitest';
import { tocHeadings, type Heading } from '../../src/lib/toc';

const h = (depth: number, slug: string): Heading => ({ depth, slug, text: slug });

describe('tocHeadings', () => {
  it('devuelve vacío con una lista vacía', () => {
    expect(tocHeadings([])).toEqual([]);
  });

  it('devuelve vacío con un solo h2', () => {
    expect(tocHeadings([h(2, 'a')])).toEqual([]);
  });

  it('devuelve h1 y h2 en orden', () => {
    const lista = [h(1, 'a'), h(2, 'b')];
    expect(tocHeadings(lista)).toEqual(lista);
  });

  it('descarta los h3 entre dos h2', () => {
    expect(tocHeadings([h(2, 'a'), h(3, 'b'), h(2, 'c')])).toEqual([h(2, 'a'), h(2, 'c')]);
  });

  it('devuelve vacío con dos h3', () => {
    expect(tocHeadings([h(3, 'a'), h(3, 'b')])).toEqual([]);
  });
});
