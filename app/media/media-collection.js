'use client';

import { useState } from 'react';

const categories = [
  { id: 'all', label: 'All media' },
  { id: 'memes', label: 'Memes' },
  { id: 'video-shorts', label: 'Video shorts' },
  { id: 'infographics', label: 'Infographics' },
  { id: 'graphics', label: 'Graphics' },
];

const media = [
  {
    title: 'Anti-Partisanship',
    category: 'graphics',
    src: '/images/anti-partisanship.webp',
    filename: 'IV4IC-anti-partisanship.webp',
    format: 'WebP',
    alt: 'A personal statement about 30 years of anti-partisanship, criticizing the two-party system and challenging the idea that independents are spoilers.',
    width: 1920,
    height: 1200,
  },
  {
    title: 'IV4IC logo',
    category: 'graphics',
    src: '/images/iv4ic-logo.webp',
    downloadSrc: '/images/iv4ic-logo.png',
    filename: 'IV4IC-logo.png',
    format: 'PNG',
    alt: 'The IV4IC emblem with red and blue scales, stars, and stripes.',
    width: 438,
    height: 438,
  },
];

export default function MediaCollection() {
  const [category, setCategory] = useState('all');
  const visibleMedia = category === 'all' ? media : media.filter(item => item.category === category);
  const categoryLabel = categories.find(item => item.id === category).label;

  return (
    <>
      <div className="media-filters" role="group" aria-label="Filter media by category">
        {categories.map(item => (
          <button
            key={item.id}
            type="button"
            aria-pressed={category === item.id}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {visibleMedia.length === 0 ? (
        <p role="status">No {categoryLabel.toLowerCase()} have been added yet.</p>
      ) : (
        <div className="media-grid">
          {visibleMedia.map(item => (
            <article className="media-card" key={item.src}>
              <h3>{item.title}</h3>
              {item.category === 'video-shorts' ? (
                <video controls preload="metadata" src={item.src} poster={item.poster} aria-label={item.title}>
                  {item.captions && <track kind="captions" src={item.captions} srcLang="en" label="English" default />}
                </video>
              ) : (
                <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" />
              )}
              <a className="civic-action" href={item.downloadSrc || item.src} download={item.filename}>
                Download {item.title} ({item.format})
              </a>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
