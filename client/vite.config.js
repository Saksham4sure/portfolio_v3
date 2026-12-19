import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function seoBuildPlugin(siteUrl, apiUrl) {
  const cleanOrigin = (siteUrl || '').trim().replace(/\/+$/, '');
  const cleanApi = (apiUrl || '').trim().replace(/\/+$/, '');

  return {
    name: 'portfolio-seo-build',
    transformIndexHtml(html) {
      if (!cleanOrigin) return html;
      return html
        .replace('</head>', `    <link rel="canonical" href="${cleanOrigin}/" />\n  </head>`)
        .replaceAll('content="/og-image.png"', `content="${cleanOrigin}/og-image.png"`)
        .replaceAll('"url": "/', `"url": "${cleanOrigin}/`)
        .replaceAll('"@id": "/#', `"@id": "${cleanOrigin}/#`)
        .replaceAll('"image": "/og-image.png"', `"image": "${cleanOrigin}/og-image.png"`);
    },
    async closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(distDir)) return;

      const robotsPath = path.join(distDir, 'robots.txt');
      if (fs.existsSync(robotsPath) && cleanOrigin) {
        const robots = fs.readFileSync(robotsPath, 'utf8');
        fs.writeFileSync(robotsPath, robots.replace('Sitemap: /sitemap.xml', `Sitemap: ${cleanOrigin}/sitemap.xml`));
      }

      if (!cleanOrigin && !cleanApi) return;

      let projects = [];
      if (cleanApi) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 2500);
          const res = await fetch(`${cleanApi}/projects`, { signal: controller.signal });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.projects)) {
              projects = data.projects;
            }
          }
        } catch {
          // Graceful fallback to base sitemap when API is offline during build
        }
      }

      const base = cleanOrigin || '';
      const today = new Date().toISOString().split('T')[0];
      const urls = [
        `  <url>\n    <loc>${escapeXml(`${base}/`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
      ];

      for (const p of projects) {
        if (!p?.slug) continue;
        const loc = escapeXml(`${base}/projects/${encodeURIComponent(p.slug)}`);
        const lastmod = p.updatedAt || p.createdAt ? new Date(p.updatedAt || p.createdAt).toISOString().split('T')[0] : today;
        const imageBlock = p.imageUrl
          ? `\n    <image:image>\n      <image:loc>${escapeXml(p.imageUrl)}</image:loc>\n      <image:title>${escapeXml(`${p.title} — Saksham Shrestha`)}</image:title>\n    </image:image>`
          : '';
        urls.push(
          `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${imageBlock}\n  </url>`
        );
      }

      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoBuildPlugin(env.VITE_SITE_URL, env.VITE_API_URL),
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
      },
    },
  };
});
