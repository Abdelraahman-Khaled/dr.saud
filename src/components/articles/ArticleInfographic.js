import { Activity, ArrowLeft, CalendarDays, ClipboardList, FileText, MessageCircle, Stethoscope } from 'lucide-react';
import { padNumber } from '@/lib/format';

const stepIcons = [
  [Activity, ClipboardList, Stethoscope],
  [CalendarDays, FileText, MessageCircle],
  [ClipboardList, Activity, CalendarDays],
];

// Three-step visual guide shown inside each article.
export default function ArticleInfographic({ dict, index }) {
  const visual = dict.articleVisuals.items[index];

  return (
    <figure className="article-infographic">
      <figcaption>
        <span className="kicker">{dict.articleVisuals.guideKicker}</span>
        <h2>{visual.label}</h2>
        <p>{visual.intro}</p>
      </figcaption>
      <div className="visual-steps">
        {visual.steps.map(([title, text], step) => {
          const Icon = stepIcons[index][step];
          return (
            <div className="visual-step" key={title}>
              <div className="visual-step-top">
                <Icon size={26} />
                <span>{padNumber(step + 1)}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              {step < 2 && <ArrowLeft className="step-arrow" size={18} />}
            </div>
          );
        })}
      </div>
      <p className="visual-note">{visual.note}</p>
    </figure>
  );
}
