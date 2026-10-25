'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import RichText from '@/components/ui/RichText';

// Interactive diagram of the abdominal wall layers. The muscle layer is selected by default.
export default function AnatomySection({ text, reconstructionHref, csectionHref }) {
  const [active, setActive] = useState(2);
  const reducedMotion = useReducedMotion();

  return (
    <section className="section anatomy-section" id="abdominal-care">
      <div className="container">
        <div className="anatomy-intro">
          <span className="kicker">{text.kicker}</span>
          <h2>
            <RichText text={text.title} />
          </h2>
          <p>{text.intro}</p>
          <Link className="text-link" href={reconstructionHref}>
            {text.link} <ArrowLeft size={18} />
          </Link>
        </div>
        <div className="anatomy-layout">
          <div className="layer-controls" aria-label={text.controlsLabel}>
            <span className="layer-instruction">{text.instruction}</span>
            {text.layers.map((layer, index) => (
              <button key={layer.name} aria-pressed={active === index} onClick={() => setActive(index)}>
                <span className="layer-dot" />
                {layer.name}
              </button>
            ))}
          </div>
          <div className="anatomy-figure">
            <svg viewBox="0 0 640 420" role="img" aria-label={text.figureLabel}>
              <ellipse cx="320" cy="210" rx="225" ry="200" fill="white" stroke="#dfebf2" />
              <motion.path
                d="M105 135 Q320 95 535 135"
                fill="none"
                stroke="#a3cee2"
                strokeWidth="11"
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: active === 0 ? 1 : 0.45 }}
              />
              <motion.path
                d="M100 187 Q320 150 540 187"
                fill="none"
                stroke="#d4eaf5"
                strokeWidth="30"
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: active === 1 ? 1 : 0.6 }}
              />
              <motion.g initial={false} animate={{ opacity: active === 2 ? 1 : 0.4 }}>
                <path
                  d="M103 245 Q195 226 287 230 M353 230 Q445 226 537 245"
                  fill="none"
                  stroke="#145570"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M294 231 Q320 229 346 231"
                  fill="none"
                  stroke="#3aa6cf"
                  strokeWidth="4"
                  strokeDasharray="3 5"
                  initial={reducedMotion ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  transition={{ duration: 1.2 }}
                />
              </motion.g>
              <motion.path
                d="M109 315 Q320 291 531 315"
                fill="none"
                stroke="#8ecbe5"
                strokeWidth="10"
                strokeLinecap="round"
                initial={false}
                animate={{ opacity: active === 3 ? 1 : 0.45 }}
              />
            </svg>
            <span className="anatomy-caption">{text.caption}</span>
          </div>
        </div>
        <div className="layer-description" aria-live="polite">
          <b>{text.layers[active].name}</b>
          <p>{text.layers[active].text}</p>
        </div>
        <div className="csection-callout">
          <div className="csection-symbol">
            <Plus size={21} />
            <svg viewBox="0 0 70 30" aria-hidden="true">
              <path d="M10 9Q35 28 60 9M20 14l-2 6m14-3v6m14-8 2 6" fill="none" stroke="currentColor" strokeWidth="3" />
            </svg>
          </div>
          <div>
            <h3>{text.csection.title}</h3>
            <p>{text.csection.text}</p>
            <Link className="text-link" href={csectionHref}>
              {text.csection.link} <ArrowLeft size={20} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
