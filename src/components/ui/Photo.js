'use client';

import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

const MotionImage = motion.create(Image);

// A cover photo that fades in and drifts slightly while scrolling (parallax).
// Portraits stay still and are anchored to the top so faces are never cropped.
// Pass eager for photos that appear above the fold, so they are not lazy-loaded.
export default function Photo({ src, alt, sizes, portrait = false, eager = false }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? ['0%', '0%'] : ['-7%', '7%']);

  return (
    <div ref={ref} className="photo-reveal">
      <MotionImage
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={90}
        loading={eager ? 'eager' : 'lazy'}
        style={portrait ? { y: 0, scale: 1.02, transformOrigin: 'top center' } : { y, scale: 1.16, transformOrigin: 'center' }}
        initial={reducedMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      />
    </div>
  );
}
