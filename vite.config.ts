import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, loadEnv} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootAssetsPlugin = () => {
  return {
    name: 'root-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        try {
          const url = new URL(req.url, 'http://localhost');
          const match = url.pathname.match(/^\/(images|books|icons)\/(.+)$/);
          if (match) {
            const filename = match[2];
            const rootPath = path.resolve(__dirname, filename);
            if (fs.existsSync(rootPath)) {
              req.url = `/${filename}`;
            }
          }
        } catch (e) {
          // ignore invalid URLs
        }
        next();
      });
    },
    generateBundle() {
      const exts = ['.webp', '.epub', '.fb2', '.ttf', '.png'];
      const files = fs.readdirSync(__dirname);
      files.forEach(file => {
        if (exts.some(ext => file.toLowerCase().endsWith(ext))) {
          const content = fs.readFileSync(path.resolve(__dirname, file));
          let folder = '';
          if (file.toLowerCase().endsWith('.webp') || file.toLowerCase().endsWith('.png')) {
            if (file.toLowerCase().startsWith('icon_')) folder = 'icons/';
            else folder = 'images/';
          } else if (file.toLowerCase().endsWith('.epub') || file.toLowerCase().endsWith('.fb2')) {
            folder = 'books/';
          } else if (file.toLowerCase().endsWith('.ttf')) {
            folder = 'fonts/';
          }

          this.emitFile({
            type: 'asset',
            fileName: `${folder}${file}`,
            source: content
          });
        }
      });
    }
  };
};

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: './',
    plugins: [
      react(), 
      tailwindcss(), 
      rootAssetsPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        devOptions: {
          enabled: false
        },
        includeAssets: ['icon_512.png'],
        manifest: {
          name: 'Помощь кающимся',
          short_name: 'Кающимся',
          lang: 'ru',
          description: 'Дневник для подготовки к исповеди и духовная литература',
          theme_color: '#C33B3B',
          background_color: '#F2EAD3',
          display: 'standalone',
          orientation: 'portrait',
          scope: './',
          start_url: './',
          id: './',
          icons: [
            {
              src: 'icon_512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            }
          ]
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,ttf,woff,woff2,json,webmanifest}'],
          globIgnores: ['**/books/**'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /\/api\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {
                  statuses: [200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/(?:orthocal\.info|script\.pravoslavie\.ru)\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'orthodox-calendar-cors-cache',
                networkTimeoutSeconds: 4,
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 14
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|webp|gif|ttf|woff|woff2|epub|fb2)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'static-assets-cache',
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) {
                return 'vendor-react';
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
            }
          }
        }
      }
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      hmr: false,
    },
  };
});
