import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://veru.ichisieben.dev',
  integrations: [
    sitemap({
      // Excluir páginas no indexables del sitemap.
      filter: (page) =>
        !page.includes('/checkout') && !page.includes('/pedido-confirmado'),
    }),
  ],
});
