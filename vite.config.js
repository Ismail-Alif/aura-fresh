import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import loginHandler from './api/auth/login.js';
import logoutHandler from './api/auth/logout.js';
import meHandler from './api/auth/me.js';
import ordersHandler from './api/dashboard/orders.js';
import orderActionHandler from './api/dashboard/orders/[id]/[action].js';
import adStatsHandler from './api/dashboard/ad-stats.js';
import fraudCheckHandler from './api/dashboard/fraud-check/[phone].js';
import settingsHandler from './api/dashboard/settings.js';

function dashboardApiPlugin() {
  const middleware = async (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];
    if (!urlPath.startsWith('/api/auth/') && !urlPath.startsWith('/api/dashboard/')) {
      return next();
    }

    req.query = req.query || {};

    if (urlPath === '/api/auth/login') return loginHandler(req, res);
    if (urlPath === '/api/auth/logout') return logoutHandler(req, res);
    if (urlPath === '/api/auth/me') return meHandler(req, res);
    if (urlPath === '/api/dashboard/orders') return ordersHandler(req, res);
    if (urlPath === '/api/dashboard/ad-stats') return adStatsHandler(req, res);
    if (urlPath === '/api/dashboard/settings') return settingsHandler(req, res);

    const actionMatch = urlPath.match(/^\/api\/dashboard\/orders\/([^/]+)\/([^/]+)$/);
    if (actionMatch) {
      req.query.id = decodeURIComponent(actionMatch[1]);
      req.query.action = decodeURIComponent(actionMatch[2]);
      return orderActionHandler(req, res);
    }

    const fraudMatch = urlPath.match(/^\/api\/dashboard\/fraud-check\/([^/]+)$/);
    if (fraudMatch) {
      req.query.phone = decodeURIComponent(fraudMatch[1]);
      return fraudCheckHandler(req, res);
    }

    return next();
  };

  return {
    name: 'aurafresh-dashboard-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [svelte(), dashboardApiPlugin()],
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
