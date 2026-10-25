'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import Photo from '@/components/ui/Photo';

// The doctor's portrait with the floating "specialised care" badge and the experience card.
export default function HeroPortrait({ name, title, badge, years }) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="portrait-composition">
      <Photo src="/doctor-saud.webp" alt={name} sizes="(max-width: 800px) 100vw, 560px" portrait preload />
      <div className="portrait-shade" />
      <motion.div
        className="portrait-badge"
        animate={reducedMotion ? {} : { y: [0, -9, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ShieldCheck size={25} />
        <span>{badge}</span>
      </motion.div>
      <motion.div
        className="portrait-experience"
        initial={reducedMotion ? false : { opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.7, duration: 0.7 }}
      >
        <strong>10</strong>
        <span>{years}</span>
      </motion.div>
      <div className="portrait-signature">
        <b>{name}</b>
        <span>{title}</span>
      </div>
    </div>
  );
}
