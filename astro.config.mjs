import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { inlineVisualEditor } from './src/editor/integration';

export default defineConfig({
  site: 'https://michelefaccoli.com',
  integrations: [sitemap(), inlineVisualEditor()],
  devToolbar: { enabled: false },
});
