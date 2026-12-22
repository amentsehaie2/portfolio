import { lazy, Suspense, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FluidBackground } from './components/ui/FluidBackground';
import { Hero } from './components/sections/Hero';
import { ScrollProgress } from './components/ui/ScrollProgress';

// Below-the-fold sections are separate chunks. Prerendering waits for them, so their HTML is still in the page,
// and the browser hydrates each one when its chunk has loaded.
const About = lazy(() => import('./components/sections/About').then((m) => ({ default: m.About })));
const GetToKnowMeBetter = lazy(() =>
  import('./components/sections/GetToKnowMeBetter').then((m) => ({ default: m.GetToKnowMeBetter })),
);
const Portfolio = lazy(() => import('./components/sections/Portfolio').then((m) => ({ default: m.Portfolio })));
const Skills = lazy(() => import('./components/sections/Skills').then((m) => ({ default: m.Skills })));
const Contact = lazy(() => import('./components/sections/Contact').then((m) => ({ default: m.Contact })));

function App() {
  useEffect(() => {
    window.scrollTo(0, 0);
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-dark text-white font-sans selection:bg-primary/30">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:font-medium focus:text-[#0d0d0d] focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to content
      </a>
    <ScrollProgress />
      <FluidBackground />
      <Header />

      <main id="main" tabIndex={-1} className="relative z-10 focus:outline-none">
        <Hero />
        <Suspense fallback={null}>
          <About />
          <GetToKnowMeBetter />
          <Portfolio />
          <Skills />
          <Contact />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

export default App;
