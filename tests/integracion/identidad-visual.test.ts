import { beforeAll, describe, expect, it } from 'vitest';
import { SITE } from '../../src/config';
import { leerCss, leerHtml, listarPaginasHtml } from '../helpers/dist';

let css = '';

function bloqueDesde(texto: string, inicio: number): string {
  const abre = texto.indexOf('{', inicio);
  let nivel = 0;
  for (let i = abre; i < texto.length; i++) {
    if (texto[i] === '{') nivel++;
    if (texto[i] === '}') nivel--;
    if (nivel === 0) return texto.slice(abre + 1, i);
  }
  return '';
}

function reglas(selector: string): string[] {
  const resultado: string[] = [];
  const patron = new RegExp(`(?:^|[};,])${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[{,])`, 'g');
  for (const m of css.matchAll(patron)) {
    resultado.push(bloqueDesde(css, m.index ?? 0));
  }
  return resultado;
}

function mediaQueries(condicion: RegExp): string[] {
  const resultado: string[] = [];
  for (const m of css.matchAll(/@media([^{]*)(?=\{)/g)) {
    if (condicion.test(m[1])) {
      resultado.push(bloqueDesde(css, m.index ?? 0));
    }
  }
  return resultado;
}

beforeAll(() => {
  css = leerCss();
});

describe('identidad visual de la referencia', () => {
  it('usa la paleta clara', () => {
    expect(css).toContain('--bg:#f8fafc');
    expect(css).toContain('--text:#0f172a');
    expect(css).toContain('--accent:#1d4ed8');
  });

  it('usa las tipografías Manrope y DM Sans', () => {
    // El CSS se compara sin espacios, por eso los nombres de fuente van pegados.
    expect(css).toContain('ManropeVariable');
    expect(css).toContain('DMSansVariable');
    expect(css).not.toContain('Fraunces');
    expect(css).not.toContain('InterVariable');
  });

  it('muestra la cabecera con degradado y franja multicolor', () => {
    const paginas = listarPaginasHtml();
    expect(paginas.length).toBeGreaterThan(0);
    for (const pagina of paginas) {
      expect(leerHtml(pagina).querySelector('header.site-header'), pagina).not.toBeNull();
    }
    expect(css).toContain('--band:linear-gradient(');
    const franja = [...reglas('.site-header:after'), ...reglas('.site-header::after')];
    expect(franja.some((r) => r.includes('--spectrum'))).toBe(true);
  });

  it('muestra el lema grande y centrado', () => {
    expect(reglas('.hero').some((r) => r.includes('text-align:center'))).toBe(true);
    expect(reglas('.heroh1').some((r) => r.includes('clamp(2.6rem,7vw,5rem)'))).toBe(true);
    const h1 = leerHtml('index.html').querySelector('.hero h1');
    expect(h1?.text.trim()).toBe(SITE.tagline);
  });

  it('da estilo a las tarjetas', () => {
    expect(reglas('.card').some((r) => r.includes('border-radius:8px'))).toBe(true);
    expect(reglas('.card:hover').some((r) => r.includes('box-shadow'))).toBe(true);
    expect(reglas('.card.thumb').some((r) => r.includes('aspect-ratio:16/10'))).toBe(true);
  });

  it('define el modo oscuro azul marino', () => {
    const bloques = mediaQueries(/prefers-color-scheme:dark/);
    expect(bloques.some((b) => b.includes('--bg:#0b1220'))).toBe(true);
  });

  it('ajusta la cabecera en móvil', () => {
    const bloques = mediaQueries(/max-width:600px|width<=600px/);
    expect(bloques.some((b) => b.includes('.brand{'))).toBe(true);
  });

  it('no contiene textos ajenos', () => {
    for (const pagina of listarPaginasHtml()) {
      expect(leerHtml(pagina).toString(), pagina).not.toContain('VMware');
    }
    expect(leerHtml('index.html').querySelector('title')?.text.trim()).toBe(SITE.title);
  });
});
