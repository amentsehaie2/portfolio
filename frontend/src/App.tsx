import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FluidBackground } from './components/ui/FluidBackground';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { GetToKnowMeBetter } from './components/sections/GetToKnowMeBetter';
import { Portfolio } from './components/sections/Portfolio';
import { Skills } from './components/sections/Skills';
import { Contact } from './components/sections/Contact';
import { ScrollProgress } from './components/ui/ScrollProgress';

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
        <About />
        <GetToKnowMeBetter />
        <Portfolio />
        <Skills />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}

export default App;
