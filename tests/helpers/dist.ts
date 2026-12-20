import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

const DIST = resolve(process.cwd(), 'dist');

function asegurarDist(): void {
  if (!existsSync(DIST)) {
    throw new Error('No existe dist/: ejecuta npm run build');
  }
}

export function leerHtml(ruta: string): HTMLElement {
  asegurarDist();
  return parse(readFileSync(join(DIST, ruta), 'utf-8'));
}

export function listarPaginasBlog(): string[] {
  asegurarDist();
  const blog = join(DIST, 'blog');
  if (!existsSync(blog)) {
    return [];
  }
  return readdirSync(blog, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(blog, e.name, 'index.html')))
    .map((e) => `blog/${e.name}/index.html`);
}

export function listarPaginasHtml(): string[] {
  asegurarDist();
  const paginas = ['index.html'];
  if (existsSync(join(DIST, 'about', 'index.html'))) {
    paginas.push('about/index.html');
  }
  return [...paginas, ...listarPaginasBlog()];
}

export function leerCss(): string {
  asegurarDist();
  const dir = join(DIST, '_astro');
  const archivos = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.css')) : [];
  return archivos
    .map((f) => readFileSync(join(dir, f), 'utf-8'))
    .join('')
    .replace(/\s+/g, '');
}
