import Image from 'next/image';

export const articleImages = ['/article-consultation.webp', '/article-postpartum.webp', '/article-recovery.webp'];

// Article photo: compact on article cards, full width with a caption on the article page.
export default function ArticleCover({ dict, index, compact = false }) {
  const visual = dict.articleVisuals.items[index];

  return (
    <figure className={`article-cover ${compact ? 'compact' : ''}`}>
      <div className="article-image-frame">
        <Image
          src={articleImages[index]}
          alt={visual.alt}
          width={1536}
          height={1024}
          sizes={compact ? '(max-width: 800px) 100vw, 400px' : '(max-width: 1240px) 100vw, 1140px'}
          quality={90}
          loading={compact ? 'lazy' : 'eager'}
        />
        {compact && <span className="image-disclosure">{dict.common.illustrativeImage}</span>}
      </div>
      {!compact && (
        <figcaption>
          <span>{visual.caption}</span>
          <small>{dict.articleVisuals.coverNote}</small>
        </figcaption>
      )}
    </figure>
  );
}
