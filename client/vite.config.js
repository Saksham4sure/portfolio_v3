import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

function canonicalOriginPlugin(siteUrl) {
  let cleanOrigin = 'https://www.sakshamstha.com.np';
  try {
    const candidate = String(siteUrl || '').trim();
    if (candidate) {
      cleanOrigin = new URL(candidate).origin;
    }
  } catch {
    cleanOrigin = 'https://www.sakshamstha.com.np';
  }

  return {
    name: 'portfolio-canonical-origin',
    transformIndexHtml(html) {
      if (cleanOrigin === 'https://www.sakshamstha.com.np') return html;
      return html.replaceAll('https://www.sakshamstha.com.np', cleanOrigin);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      canonicalOriginPlugin(env.VITE_SITE_URL),
    ],
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) {
              return 'vendor-gsap';
            }
            if (id.includes('node_modules/lenis')) {
              return 'vendor-lenis';
            }
          },
        },
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
        '/sitemap.xml': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
        '/robots.txt': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
