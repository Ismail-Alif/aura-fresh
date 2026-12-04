import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  server: {
    proxy: {
      '/api/order': {
        target: 'https://api.vocabjoy.com',
        changeOrigin: true,
        rewrite: () => '/of/order/create',
      },
      '/api/capi': {
        target: 'https://api.vocabjoy.com',
        changeOrigin: true,
        rewrite: () => '/of/capi',
      },
    },
  },
});
