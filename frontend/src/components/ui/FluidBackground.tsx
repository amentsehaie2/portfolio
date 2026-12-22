import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { useScrollMotion } from '../../hooks/useScrollMotion';
import { usePreferences } from '../../context/PreferencesContext';

// Two renderers share the same wave shapes and colours:
//  - "heavy" (desktop with a mouse): the original SMIL path morph with Gaussian-blur filters.
//  - "lite" (phones, tablets, touch): the same blurred layers as separate SVGs that only translate/scale,
//    so each blur is rasterised once and the animation stays on the compositor.
// Both animate by default and both obey the pause button (and the OS reduced-motion setting by default).
const HEAVY_QUERY = '(min-width: 768px) and (hover: hover)';

const VIEWBOX = '0 -200 1440 1200';

// Colours come from CSS variables in index.css so the waves follow the light/dark theme.
const stop = (name: string) => ({ stopColor: `var(${name})` });

const WaveDefs = ({ lite }: { lite: boolean }) => {
  // Lite filters are limited to the visible viewBox so the GPU buffers never exceed the screen size.
  const region = lite
    ? { filterUnits: 'userSpaceOnUse' as const, x: 0, y: -200, width: 1440, height: 1200 }
    : { x: '-50%', y: '-50%', width: '200%', height: '200%' };

  return (
    <defs>
      <linearGradient id="neonGlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={stop('--wave-edge')} />
        <stop offset="20%" style={stop('--wave-s1')} />
        <stop offset="50%" style={stop('--wave-mid')} />
        <stop offset="80%" style={stop('--wave-s2')} />
        <stop offset="100%" style={stop('--wave-edge')} />
      </linearGradient>

      <linearGradient id="cyanCoreGlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={stop('--wave-edge')} />
        <stop offset="30%" style={stop('--wave-core1')} />
        <stop offset="50%" style={stop('--wave-core2')} />
        <stop offset="70%" style={stop('--wave-core3')} />
        <stop offset="100%" style={stop('--wave-edge')} />
      </linearGradient>

      <linearGradient id="glassFill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="rgba(0, 255, 255, 0.0)" />
        <stop offset="50%" stopColor="rgba(0, 200, 255, 0.15)" />
        <stop offset="100%" stopColor="rgba(0, 255, 255, 0.0)" />
      </linearGradient>

      <filter id="mist-blur" {...region}>
        <feGaussianBlur stdDeviation="60" result="blur" />
      </filter>

      <filter id="glow-blur" {...region}>
        <feGaussianBlur stdDeviation="25" result="blur" />
      </filter>

      <filter id="bloom" {...region}>
        <feGaussianBlur stdDeviation="15" result="blur1" />
        <feGaussianBlur stdDeviation="8" result="blur2" />
        <feMerge>
          <feMergeNode in="blur1" />
          <feMergeNode in="blur2" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
};

interface Layer {
  id: string;
  d: string;
  /** Second keyframe of the heavy morph (the animation returns to `d`). */
  to: string;
  dur: number;
  /** Lite drift keyframes and duration. */
  drift: 'a' | 'b' | 'c';
  driftDur: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  opacity?: number;
  filter?: string;
  additive?: boolean;
}

const LAYERS: Layer[] = [
  {
    id: 'mist',
    d: 'M-100 350 C 300 150, 500 600, 800 350 C 1100 100, 1300 600, 1600 350',
    to: 'M-100 300 C 300 550, 500 150, 800 350 C 1100 550, 1300 150, 1600 300',
    dur: 24,
    drift: 'a',
    driftDur: 26,
    stroke: 'url(#neonGlow)',
    strokeWidth: 160,
    strokeOpacity: 0.4,
    filter: 'url(#mist-blur)',
  },
  {
    id: 'ribbon',
    d: 'M-100 400 C 350 250, 550 650, 800 400 C 1050 150, 1250 650, 1600 400',
    to: 'M-100 350 C 350 600, 550 200, 800 400 C 1050 600, 1250 200, 1600 350',
    dur: 18,
    drift: 'b',
    driftDur: 20,
    stroke: 'url(#neonGlow)',
    strokeWidth: 80,
    strokeOpacity: 0.7,
    filter: 'url(#glow-blur)',
  },
  {
    id: 'glass',
    d: 'M-100 450 C 350 300, 550 700, 800 450 C 1050 200, 1250 700, 1600 450 L 1600 600 C 1250 850, 1050 350, 800 600 C 550 850, 350 450, -100 600 Z',
    to: 'M-100 380 C 350 650, 550 250, 800 450 C 1050 650, 1250 250, 1600 380 L 1600 530 C 1250 400, 1050 800, 800 600 C 550 400, 350 800, -100 530 Z',
    dur: 16,
    drift: 'c',
    driftDur: 18,
    fill: 'url(#glassFill)',
    opacity: 0.8,
    additive: true,
  },
  {
    id: 'core',
    d: 'M-100 450 C 350 300, 550 700, 800 450 C 1050 200, 1250 700, 1600 450',
    to: 'M-100 380 C 350 650, 550 250, 800 450 C 1050 650, 1250 250, 1600 380',
    dur: 16,
    drift: 'a',
    driftDur: 18,
    stroke: 'url(#cyanCoreGlow)',
    strokeWidth: 35,
    strokeOpacity: 0.85,
    filter: 'url(#bloom)',
  },
  {
    id: 'front',
    d: 'M-100 530 C 450 350, 650 750, 900 530 C 1100 350, 1300 750, 1600 530',
    to: 'M-100 460 C 450 700, 650 350, 900 530 C 1100 750, 1300 350, 1600 460',
    dur: 12,
    drift: 'b',
    driftDur: 14,
    stroke: 'url(#cyanCoreGlow)',
    strokeWidth: 20,
    strokeOpacity: 0.75,
    filter: 'url(#bloom)',
  },
];

const blend = (layer: Layer) => ({
  mixBlendMode: (layer.additive ? 'var(--wave-blend-add)' : 'var(--wave-blend)') as CSSProperties['mixBlendMode'],
});

// `blendInPath` is only for the heavy renderer, where every path blends inside one shared svg.
// In the lite renderer the blend is set on each layer's own <svg> instead.
const WavePath = ({ layer, animated, blendInPath }: { layer: Layer; animated: boolean; blendInPath: boolean }) => (
  <path
    fill={layer.fill ?? 'none'}
    stroke={layer.stroke}
    strokeWidth={layer.strokeWidth}
    strokeOpacity={layer.strokeOpacity}
    opacity={layer.opacity}
    filter={layer.filter}
    style={blendInPath ? blend(layer) : undefined}
    d={layer.d}
  >
    {animated && (
      <animate
        attributeName="d"
        dur={`${layer.dur}s`}
        repeatCount="indefinite"
        values={`${layer.d};${layer.to};${layer.d}`}
      />
    )}
  </path>
);

export const FluidBackground = () => {
  const { wavesPaused } = usePreferences();
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScrollMotion();
  const y = useTransform(scrollY, [0, 2000], [0, -300]);
  const [heavy, setHeavy] = useState(false);
  const heavySvg = useRef<SVGSVGElement>(null);
  const [tabHidden, setTabHidden] = useState(false);
  // Nothing is drawn in a hidden tab, so stop the animation clocks there as well as when the user paused.
  const stopped = wavesPaused || tabHidden;

  useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(HEAVY_QUERY);
    const update = () => setHeavy(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // SMIL animations keep their own clock: pause/unpause freezes and resumes them in place.
  useEffect(() => {
    const svg = heavySvg.current;
    if (!svg) return;
    if (stopped) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [stopped, heavy]);

  return (
    <div
      className={`fixed inset-0 z-0 overflow-hidden bg-[rgb(var(--wave-bg))] pointer-events-none w-full h-full ${
        stopped ? 'waves-paused' : ''
      }`}
    >
      <div className="absolute inset-0" style={{ opacity: 'var(--wave-opacity)' }}>
        {heavy ? (
          <motion.div
            // Scroll parallax is skipped for people who prefer reduced motion
            style={reduceMotion ? undefined : { y }}
            className="absolute inset-0 w-full h-[120%] -top-[10%] opacity-100 will-change-transform"
          >
            <svg
              ref={heavySvg}
              className="absolute w-full h-full left-0 top-0"
              preserveAspectRatio="none"
              // Expand the viewBox vertically so the blur/strokes don't clip at the edges
              viewBox={VIEWBOX}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <WaveDefs lite={false} />
              {LAYERS.map((layer) => (
                <WavePath key={layer.id} layer={layer} animated blendInPath />
              ))}
            </svg>

            {/* CSS Glassmorphism & Atmospheric Depth blending over the background elements */}
            <div className="absolute inset-0 backdrop-blur-[1px] opacity-10 pointer-events-none" />
          </motion.div>
        ) : (
          // The svg is wider than the screen and cropped (slice) so the blur is round and the drift never shows an edge.
          <div className="absolute inset-0 w-full h-[120%] -top-[10%]">
            {/* Shared gradients and filters. Zero-sized instead of display:none, which breaks url(#id) references. */}
            <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
              <WaveDefs lite />
            </svg>
            {LAYERS.map((layer) => (
              <svg
                key={layer.id}
                className="wave-lite absolute left-[-20%] top-0 h-full w-[140%]"
                style={{
                  animationName: `wave-drift-${layer.drift}`,
                  animationDuration: `${layer.driftDur}s`,
                  ...blend(layer),
                }}
                preserveAspectRatio="xMidYMid slice"
                viewBox={VIEWBOX}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <WavePath layer={layer} animated={false} blendInPath={false} />
              </svg>
            ))}
          </div>
        )}
      </div>

      {/* Edge vignettes to naturally blend the wave into the canvas at top and bottom edges */}
      <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--wave-bg))] via-transparent to-transparent opacity-90 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-[rgb(var(--wave-bg))] via-transparent to-transparent opacity-90 pointer-events-none" />
    </div>
  );
};
