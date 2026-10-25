'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';

// One answer open at a time; the first one starts open.
export default function FaqAccordion({ items }) {
  const [open, setOpen] = useState(0);
  const reducedMotion = useReducedMotion();

  return (
    <div>
      {items.map(([question, answer], index) => {
        const selected = open === index;
        return (
          <div className={`faq-item ${selected ? 'selected' : ''}`} key={question}>
            <button
              aria-expanded={selected}
              aria-controls={`answer-${index}`}
              onClick={() => setOpen(selected ? null : index)}
            >
              <span>{question}</span>
              {selected ? <Minus size={18} /> : <Plus size={18} />}
            </button>
            <AnimatePresence initial={false}>
              {selected && (
                <motion.div
                  id={`answer-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }}
                >
                  <p>{answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
