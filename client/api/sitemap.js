import { buildSitemapXml, fetchPublishedProjects, getCanonicalOrigin } from './_seo.js';

export default async function handler(_req, res) {
  try {
    const origin = getCanonicalOrigin();
    const projects = await fetchPublishedProjects();
    const xml = buildSitemapXml(projects, origin);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    res.end(xml);
  } catch {
    const fallbackXml = buildSitemapXml([], getCanonicalOrigin());
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.end(fallbackXml);
  }
}
