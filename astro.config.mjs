// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://tsumiki.ai',
  integrations: [
    sitemap({
      // 公開をやめて転送ページにしたもの（2026-12 再編）は sitemap に載せない
      filter: (page) => !/\/(courses|training)\//.test(page),
    }),
  ],
});
