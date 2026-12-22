/// <reference types="node" />
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './app/Router';
import { getAllPosts } from './blog/lib/posts';
import { blogIndexSeo, DEFAULT_TITLE, notFoundSeo, postSeo, seoToHtml, SITE_URL, type SeoData } from './blog/lib/seo';

const HOME_DESCRIPTION =
  'Software engineer Amen Tsehaie builds functional, intuitive and performant web apps in React, TypeScript, C# and Python. See my projects or get in touch.';

export interface PrerenderRoute {
  /** Route path, or '/404' for the not-found page */
  path: string;
  seo: SeoData;
  html: string;
  headHtml: string;
}

// renderToString cannot wait for React.lazy chunks; the pipeable stream can (onAllReady).
const render = (url: string) =>
  new Promise<string>((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _encoding, callback) {
        html += chunk.toString();
        callback();
      },
    });
    sink.on('finish', () => resolve(html));
    const { pipe } = renderToPipeableStream(
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>,
      {
        // Never outline completed Suspense boundaries into hidden streamed segments: the HTML must be static and complete.
        progressiveChunkSize: Number.MAX_SAFE_INTEGER,
        onAllReady: () => pipe(sink),
        onShellError: reject,
        onError: reject,
      },
    );
  });

export const getPrerenderRoutes = async (): Promise<PrerenderRoute[]> => {
  const posts = getAllPosts();
  const routes: PrerenderRoute[] = [];

  // The home page keeps the head tags from index.html, so it has no generated headHtml.
  routes.push({
    path: '/',
    seo: { title: DEFAULT_TITLE, description: HOME_DESCRIPTION, canonical: `${SITE_URL}/`, type: 'website', jsonLd: [] },
    html: await render('/'),
    headHtml: '',
  });

  const blogSeo = blogIndexSeo();
  routes.push({
    path: '/blog',
    seo: blogSeo,
    html: await render('/blog'),
    headHtml: seoToHtml(blogSeo),
  });

  for (const post of posts) {
    const seo = postSeo(post);
    routes.push({
      path: `/blog/${post.slug}`,
      seo,
      html: await render(`/blog/${post.slug}`),
      headHtml: seoToHtml(seo),
    });
  }

  const nf = notFoundSeo();
  routes.push({ path: '/404', seo: nf, html: await render('/blog/page-not-found'), headHtml: seoToHtml(nf) });

  return routes;
};

export const siteUrl = SITE_URL;
