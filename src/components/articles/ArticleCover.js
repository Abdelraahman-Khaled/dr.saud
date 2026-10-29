import Image from 'next/image';

// Article photo: compact on article cards, full width with a caption on the article page.
// Card photos are lazy-loaded unless `eager` is set (for a card that is above the fold).
// Images uploaded from the dashboard (/uploads/...) are served as they are, without resizing.
export default function ArticleCover({ cover, caption, note, illustrativeLabel, compact = false, eager = !compact }) {
  if (!cover?.src) return null;

  return (
    <figure className={`article-cover ${compact ? 'compact' : ''}`}>
      <div className="article-image-frame">
        <Image
          src={cover.src}
          alt={cover.alt || ''}
          width={1536}
          height={1024}
          sizes={compact ? '(max-width: 800px) 100vw, 400px' : '(max-width: 1240px) 100vw, 1140px'}
          quality={90}
          loading={eager ? 'eager' : 'lazy'}
          unoptimized={cover.src.startsWith('/uploads/') || /^https?:/.test(cover.src)}
        />
        {compact && illustrativeLabel && <span className="image-disclosure">{illustrativeLabel}</span>}
      </div>
      {!compact && (caption || note) && (
        <figcaption>
          {caption && <span>{caption}</span>}
          {note && <small>{note}</small>}
        </figcaption>
      )}
    </figure>
  );
}
