'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';

// One answer open at a time; the first one starts open. Answers are HTML from the dashboard editor.
export default function FaqAccordion({ items }) {
  const [open, setOpen] = useState(0);
  const reducedMotion = useReducedMotion();

  return (
    <div>
      {items.map(({ id, question, answer }, index) => {
        const selected = open === index;
        return (
          <div className={`faq-item ${selected ? 'selected' : ''}`} key={id}>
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
                  <div className="rich-content" dangerouslySetInnerHTML={{ __html: answer }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
