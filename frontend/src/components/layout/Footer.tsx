import { Github, Linkedin, Instagram, ArrowLeft, ArrowUp } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { track } from '../../lib/track';
import logoImage from '../../assets/images/logo2-120.webp';
import { scrollBehavior } from '../../lib/motion';


const SOCIAL_LINKS = [
  { id: 'linkedin',  href: 'https://www.linkedin.com/in/amen-tsehaie-158a80274/', icon: <Linkedin size={18} aria-hidden="true" />,  label: 'LinkedIn profile'  },
  { id: 'github',    href: 'https://github.com/amentsehaie2',                     icon: <Github size={18} aria-hidden="true" />,    label: 'GitHub profile'    },
  { id: 'instagram', href: 'https://www.instagram.com/amenino.2/',                                                   icon: <Instagram size={18} aria-hidden="true" />, label: 'Instagram profile' },
];


const scrollToTop = () => window.scrollTo({ top: 0, behavior: scrollBehavior() });

export const Footer = () => {
  const location = useLocation();
  const isBlogPage = location.pathname.startsWith('/blog');

  return (
    <footer className="relative z-10 bg-dark border-t border-transparent"
      style={{ borderImage: 'linear-gradient(to right, #0099ff, #00d4ff) 1' }}
    >
      {/* Top gradient line */}
      <div className="h-px w-full bg-gradient-to-r from-primary via-secondary to-accent opacity-40" />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">

          {/* Logo */}
          <div className="flex items-center justify-center w-12 h-12 rounded-[10px] bg-transparent select-none flex-shrink-0">
            <img src={logoImage} alt="Amen Tsehaie logo" width={120} height={74} className="theme-logo w-10 h-10 object-contain scale-[1.38] drop-shadow-[0_0_14px_rgba(255,255,255,0.18)]" />
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => track('profile_click', { platform: link.id, link_location: 'footer' })}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} (opens in a new tab)`}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-white/5 border border-white/10 text-white/50 hover:bg-primary/10 hover:border-primary/30 hover:text-brand transition-all duration-300"
              >
                {link.icon}
              </a>
            ))}
          </div>

        </div>

        {/* Bottom row */}
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/60 text-center">
            Copyright © 2026 Amen Tsehaie - All rights reserved.
          </p>
          {isBlogPage ? (
            <Link
              to="/"
              aria-label="Back to home"
              className="flex items-center gap-2 text-xs text-white/60 hover:text-brand transition-colors duration-300 group"
            >
              <ArrowLeft size={14} aria-hidden="true" className="group-hover:-translate-x-0.5 transition-transform duration-300" />
              Back to home
            </Link>
          ) : (
            <button
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex items-center gap-2 text-xs text-white/60 hover:text-brand transition-colors duration-300 group"
            >
              <ArrowUp size={14} aria-hidden="true" className="group-hover:-translate-y-0.5 transition-transform duration-300" />
              Back to top
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
