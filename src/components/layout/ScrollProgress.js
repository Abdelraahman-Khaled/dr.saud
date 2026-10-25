'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

// Thin bar at the top of the window showing how far the page has been scrolled.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
}
