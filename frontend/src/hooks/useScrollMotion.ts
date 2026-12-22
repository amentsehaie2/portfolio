import { useEffect, useState } from 'react';
import { motionValue, type MotionValue } from 'framer-motion';

/**
 * Scroll position (px) and page progress (0-1) as MotionValues.
 * One passive listener, work batched into a single requestAnimationFrame, and the
 * document height is cached (refreshed by a ResizeObserver) so scrolling never
 * reads layout properties like scrollHeight while styles are dirty (no forced reflow).
 */
export function useScrollMotion(): { scrollY: MotionValue<number>; progress: MotionValue<number> } {
  const [values] = useState(() => ({ scrollY: motionValue(0), progress: motionValue(0) }));

  useEffect(() => {
    const { scrollY, progress } = values;
    let max = 1;
    let frame = 0;

    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const apply = () => {
      frame = 0;
      const y = window.scrollY;
      scrollY.set(y);
      progress.set(Math.min(1, Math.max(0, y / max)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    // measure after layout has settled, never inside the scroll handler
    const first = requestAnimationFrame(() => {
      measure();
      apply();
    });
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.documentElement);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(first);
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [values]);

  return values;
}
