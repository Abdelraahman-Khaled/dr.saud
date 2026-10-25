'use client';

import { motion, useReducedMotion } from 'framer-motion';

// Fades its content in when it scrolls into view. The defaults are the site's standard
// "rise and fade" reveal; sections can pass their own starting state, viewport and timing.
export default function Reveal({
  as = 'div',
  className,
  delay = 0,
  from = { opacity: 0, y: 22 },
  viewport = { once: true, amount: 0.12 },
  transition = { duration: 0.65, delay },
  children,
}) {
  const reducedMotion = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      className={className}
      initial={reducedMotion ? false : from}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={transition}
    >
      {children}
    </Component>
  );
}
