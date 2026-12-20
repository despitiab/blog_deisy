import { beforeAll, describe, expect, it } from 'vitest';
import { leerCss, leerHtml, listarPaginasBlog } from '../helpers/dist';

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
  const patron = new RegExp(`(?:^|[};,])${selector.replace(/\s+/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[{,])`, 'g');
  for (const m of css.matchAll(patron)) {
    resultado.push(bloqueDesde(css, m.index ?? 0));
  }
  return resultado;
}

function algunaRegla(selectores: string[], contiene: string): boolean {
  return selectores.some((s) => reglas(s).some((r) => r.includes(contiene)));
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

describe('páginas de lectura', () => {
  it('hay entradas publicadas', () => {
    expect(listarPaginasBlog().length).toBeGreaterThan(0);
  });

  it('muestra un índice coherente con los títulos', () => {
    for (const pagina of listarPaginasBlog()) {
      const html = leerHtml(pagina);
      const titulos = html.querySelectorAll('.prose h1, .prose h2');
      const aside = html.querySelector('aside.toc');
      const layout = html.querySelector('.article-layout');
      if (titulos.length >= 2) {
        expect(aside, pagina).not.toBeNull();
        expect(layout?.classList.contains('has-toc'), pagina).toBe(true);
        const enlaces = aside?.querySelectorAll('a') ?? [];
        expect(enlaces.map((a) => a.getAttribute('href')), pagina).toEqual(
          titulos.map((t) => `#${t.id}`),
        );
        for (const t of titulos) {
          expect(t.id, pagina).not.toBe('');
          expect(html.querySelectorAll(`[id="${t.id}"]`).length, `${pagina} #${t.id}`).toBeGreaterThan(0);
        }
      } else {
        expect(aside, pagina).toBeNull();
        expect(layout?.classList.contains('has-toc') ?? false, pagina).toBe(false);
      }
    }
  });

  it('muestra la cabecera de la entrada a todo el ancho', () => {
    for (const pagina of listarPaginasBlog()) {
      const interior = leerHtml(pagina).querySelector('header.post-head > div.narrow');
      expect(interior, pagina).not.toBeNull();
      expect(interior?.querySelector('.eyebrow'), pagina).not.toBeNull();
      expect(interior?.querySelector('h1'), pagina).not.toBeNull();
      expect(interior?.querySelector('.lede'), pagina).not.toBeNull();
    }
  });

  it('coloca el índice arriba del texto en móvil', () => {
    expect(algunaRegla(['.toc'], 'position:sticky')).toBe(true);
    const bloques = mediaQueries(/max-width:900px|width<=900px/);
    expect(bloques.some((b) => /\.toc\{[^}]*position:static/.test(b))).toBe(true);
  });

  it('da estilo de lectura al contenido', () => {
    expect(algunaRegla(['.prose ul li:before', '.prose ul li::before'], 'content')).toBe(true);
    for (const selector of ['.prose ol', '.prose blockquote', '.prose th', '.prose img', '.prose a']) {
      expect(reglas(selector).length, selector).toBeGreaterThan(0);
    }
    expect(algunaRegla(['.prose table'], 'overflow-x:auto')).toBe(true);
  });

  it('limita el alto de la portada', () => {
    expect(algunaRegla(['.post-cover img'], 'max-height')).toBe(true);
  });

  it('aplica la nueva cabecera a Sobre mí conservando sus textos', () => {
    const html = leerHtml('about/index.html');
    expect(html.querySelector('header.post-head > div.narrow')).not.toBeNull();
    const texto = html.toString();
    expect(texto).toContain('Hola, soy Deisy');
    expect(texto).not.toContain('LinkedIn');
    expect(texto).not.toContain('vExpert');
  });
});
