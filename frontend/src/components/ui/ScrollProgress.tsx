import { motion, useSpring } from 'framer-motion';
import { useScrollMotion } from '../../hooks/useScrollMotion';

export function ScrollProgress() {
  const { progress } = useScrollMotion();
  const scaleX = useSpring(progress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
      style={{ scaleX }}
    />
  );
}
