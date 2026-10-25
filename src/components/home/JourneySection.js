'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, Check, FileText, MessageCircle, ShieldCheck, Stethoscope } from 'lucide-react';
import { useRef } from 'react';
import { padNumber } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';
import Photo from '@/components/ui/Photo';
import RichText from '@/components/ui/RichText';

const stepIcons = [MessageCircle, Stethoscope, FileText, Check];

// The four consultation steps, with a progress line that fills as the section scrolls by.
export default function JourneySection({ text, illustrativeImage }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });

  return (
    <section id="journey" ref={ref} className="section container story-journey">
      <div className="journey-sticky">
        <span className="kicker">{text.kicker}</span>
        <h2>
          <RichText text={text.title} />
        </h2>
        <p>
          <RichText text={text.intro} />
        </p>
        <div className="journey-image">
          <Photo src="/medical-still.webp" alt={text.imageAlt} sizes="(max-width: 800px) 100vw, 50vw" />
          <span className="photo-caption">{illustrativeImage}</span>
          <div className="journey-image-label">
            <ShieldCheck size={22} />
            <span>{text.imageLabel}</span>
          </div>
        </div>
      </div>
      <div className="story-steps">
        <div className="story-line">
          <motion.div style={{ scaleY: reducedMotion ? 1 : progress }} />
        </div>
        {text.steps.map((step, index) => {
          const Icon = stepIcons[index];
          return (
            <motion.article
              className="story-step"
              key={step.title}
              initial={reducedMotion ? false : { opacity: 0.35, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ amount: 0.6 }}
              transition={{ duration: 0.6 }}
            >
              <span className="story-number">{padNumber(index + 1)}</span>
              <Icon size={29} />
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <small>{step.detail}</small>
            </motion.article>
          );
        })}
        <a className="btn" target="_blank" rel="noopener noreferrer" href={whatsappUrl(text.ctaMessage)}>
          {text.cta} <ArrowLeft size={18} />
        </a>
      </div>
    </section>
  );
}
