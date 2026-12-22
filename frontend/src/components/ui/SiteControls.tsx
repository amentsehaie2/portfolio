import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Pause, Play, Sun } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';

const buttonClasses =
  'relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-dark/70 text-white/80 backdrop-blur-md transition-colors duration-300 hover:border-primary/50 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark';

// Icon swap: the outgoing icon spins and shrinks away while the new one spins in.
const iconMotion = {
  initial: { rotate: -90, scale: 0.4, opacity: 0 },
  animate: { rotate: 0, scale: 1, opacity: 1 },
  exit: { rotate: 90, scale: 0.4, opacity: 0 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

export const SiteControls = ({ className = '' }: { className?: string }) => {
  const { theme, wavesPaused, toggleTheme, toggleWaves } = usePreferences();
  const isLight = theme === 'light';

  return (
    <div className={`items-center gap-2 ${className}`}>
      <motion.button
        type="button"
        onClick={toggleWaves}
        whileTap={{ scale: 0.88 }}
        whileHover={{ scale: 1.08 }}
        aria-pressed={wavesPaused}
        aria-label={wavesPaused ? 'Play background animation' : 'Pause background animation'}
        title={wavesPaused ? 'Play background animation' : 'Pause background animation'}
        className={buttonClasses}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={wavesPaused ? 'play' : 'pause'} className="flex" {...iconMotion}>
            {wavesPaused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <motion.button
        type="button"
        onClick={toggleTheme}
        whileTap={{ scale: 0.88 }}
        whileHover={{ scale: 1.08 }}
        aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
        title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
        className={buttonClasses}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={theme} className="flex" {...iconMotion}>
            {isLight ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
};
