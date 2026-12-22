import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from '../App';
import { PreferencesProvider } from '../context/PreferencesContext';

// The blog (markdown renderer and all posts) is not needed to show the home page, so it is a separate chunk.
// Prerendering waits for these, and the browser hydrates them once the chunk has arrived.
const BlogIndex = lazy(() => import('../blog/pages/BlogIndex').then((m) => ({ default: m.BlogIndex })));
const BlogNotFound = lazy(() => import('../blog/pages/BlogNotFound').then((m) => ({ default: m.BlogNotFound })));
const BlogPostPage = lazy(() => import('../blog/pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));

export const AppRoutes = () => (
  <PreferencesProvider>
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="*" element={<BlogNotFound />} />
      </Routes>
    </Suspense>
  </PreferencesProvider>
);

export const AppRouter = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);
