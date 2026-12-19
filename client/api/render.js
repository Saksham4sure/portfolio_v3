import fs from 'node:fs';
import path from 'node:path';
import { getCanonicalOrigin, renderRouteHtml } from './_seo.js';

let cachedTemplateHtml = null;

async function loadBaseHtml() {
  if (cachedTemplateHtml) return cachedTemplateHtml;

  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'client', 'dist', 'index.html'),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      cachedTemplateHtml = fs.readFileSync(filePath, 'utf8');
      return cachedTemplateHtml;
    }
  }

  const origin = getCanonicalOrigin();
  const res = await fetch(`${origin}/index.html`);
  if (res.ok) {
    cachedTemplateHtml = await res.text();
    return cachedTemplateHtml;
  }

  throw new Error('Built index.html template could not be loaded');
}

export default async function handler(req, res) {
  try {
    const urlObj = new URL(req.url || '/', 'https://www.sakshamstha.com.np');
    const route = urlObj.searchParams.get('route') || urlObj.pathname || '/';
    const baseHtml = await loadBaseHtml();
    const { status, html, xRobotsTag, cacheControl } = await renderRouteHtml(route, baseHtml);

    res.statusCode = status;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cacheControl || 'no-cache');
    if (xRobotsTag) {
      res.setHeader('X-Robots-Tag', xRobotsTag);
    }
    res.end(html);
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Unable to render page');
  }
}
