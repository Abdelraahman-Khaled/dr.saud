import { Fragment } from 'react';

// Dictionary strings may contain a few inline tags: <br/>, <br desktop/> (a line break only on
// desktop), <em>…</em> and <b>…</b>. Everything else is rendered as plain text.
const TOKENS = /(<br\/>|<br desktop\/>|<em>.*?<\/em>|<b>.*?<\/b>)/;

export default function RichText({ text }) {
  return text
    .split(TOKENS)
    .filter(Boolean)
    .map((part, index) => {
      if (part === '<br/>') return <br key={index} />;
      if (part === '<br desktop/>') return <br key={index} className="desktop" />;
      const tag = part.match(/^<(em|b)>(.*)<\/\1>$/);
      if (tag) {
        const Tag = tag[1];
        return <Tag key={index}>{tag[2]}</Tag>;
      }
      return <Fragment key={index}>{part}</Fragment>;
    });
}
