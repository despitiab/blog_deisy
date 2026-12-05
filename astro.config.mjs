import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// En GitHub Actions, SITE y BASE salen del repo (ver .github/workflows/deploy.yml).
// En local se usan los valores por defecto.
const site = process.env.SITE || 'http://localhost:4321';
const base = process.env.BASE || '/';

export default defineConfig({
  site,
  base,
  integrations: [sitemap()],
});
