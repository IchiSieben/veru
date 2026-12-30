import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://hualca.ichisieben.dev',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/checkout') && !page.includes('/pedido-confirmado'),
    }),
  ],
});
