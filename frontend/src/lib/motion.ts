// Smooth scrolling is skipped for users who asked their OS for reduced motion.
// Only call from event handlers: it reads `window`, so it must not run during prerender.
export const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
