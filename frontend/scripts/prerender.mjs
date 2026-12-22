// Post-build step: writes static HTML for the home page, /blog, every post and the 404 page, plus sitemap.xml.
// Run after `vite build` (client) and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { getPrerenderRoutes, siteUrl } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const routes = await getPrerenderRoutes();

const warn = (message) => console.warn(`  WARN ${message}`);

for (const route of routes) {
  const { seo } = route;
  if (seo.title.length > 60) warn(`${route.path}: title is ${seo.title.length} chars (max 60)`);
  if (seo.description.length > 155) warn(`${route.path}: description is ${seo.description.length} chars (max 155)`);
  const h1Count = (route.html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count !== 1) warn(`${route.path}: expected exactly one <h1>, found ${h1Count}`);

  const isHome = route.path === '/';
  // The home page keeps the description, canonical and social tags from index.html; the other routes have their own.
  let page = isHome
    ? template
    : template
        .replace(/[ \t]*<!-- seo:home:start[\s\S]*?<!-- seo:home:end -->\r?\n?/, '')
        .replace(/<title>[\s\S]*?<\/title>/, route.headHtml);
  // 404.html is served for any unknown URL, so its content can never match what the router renders on the client.
  // The marker tells main.tsx to render it fresh instead of hydrating.
  const rootAttrs = route.path === '/404' ? ' data-static-404' : '';
  page = page.replace('<div id="root"></div>', () => `<div id="root"${rootAttrs}>${route.html}</div>`);
  if (page === template) throw new Error(`Template markers not found for ${route.path}`);

  const file = route.path === '/404' ? path.join(dist, '404.html') : path.join(dist, route.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page);
  console.log(`prerendered ${route.path}`);
}

// No per-post dates exist in the content, so every URL gets the build date.
const lastmod = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: `${siteUrl}/` },
  ...routes.filter((r) => r.path !== '/404' && r.path !== '/').map((r) => ({ loc: `${siteUrl}${r.path}` })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);
console.log('wrote sitemap.xml');

await rm(ssrDir, { recursive: true, force: true });
