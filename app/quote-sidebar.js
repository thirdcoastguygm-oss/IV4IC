'use client';

import { useEffect, useState } from 'react';

const quotes = [
  {
    text: 'The alternate domination of one faction over another … is itself a frightful despotism.',
    author: 'George Washington',
    source: 'Farewell Address, 1796',
    url: 'https://www.senate.gov/artandhistory/history/resources/pdf/Washingtons_Farewell_Address.pdf#page=17',
  },
  {
    text: 'Who are to be the objects of popular choice? Every citizen whose merit may recommend him to the esteem and confidence of his country.',
    source: 'Federalist No. 57, 1788',
    url: 'https://guides.loc.gov/federalist-papers/text-51-60',
  },
  {
    text: 'the earth is given as a common stock for man to labour & live on.',
    author: 'Thomas Jefferson',
    source: 'Letter to James Madison, 1785',
    url: 'https://tjrs.monticello.org/letter/73',
  },
  {
    text: 'Labor is prior to and independent of capital.',
    author: 'Abraham Lincoln',
    source: 'First Annual Message, 1861',
    url: 'https://www.presidency.ucsb.edu/documents/first-annual-message-9',
  },
  {
    text: 'Power concedes nothing without a demand. It never did and it never will.',
    author: 'Frederick Douglass',
    source: 'West India Emancipation speech, 1857',
    url: 'https://blogs.loc.gov/law/files/2020/05/2020-Law-Day-Public-Program-Booklet-042220.pdf#page=19',
  },
  {
    text: 'property shall be the servant and not the master of the commonwealth',
    author: 'Theodore Roosevelt',
    source: 'The New Nationalism, 1910',
    url: 'https://obamawhitehouse.archives.gov/blog/2011/12/06/archives-president-teddy-roosevelt-new-nationalism-speech',
  },
];

export default function QuoteSidebar() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rotating = playing && !hovered && !focused;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyPreference = () => setPlaying(!preference.matches);
    applyPreference();
    preference.addEventListener('change', applyPreference);
    return () => preference.removeEventListener('change', applyPreference);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % quotes.length), 15000);
    return () => window.clearInterval(timer);
  }, [rotating]);

  function move(offset) {
    setIndex(current => (current + offset + quotes.length) % quotes.length);
  }

  return (
    <div
      className="quote-panel"
      role="region"
      aria-labelledby="quote-panel-title"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <h2 id="quote-panel-title">In Their Own Words</h2>
      <div className="quote-slides" aria-live={rotating ? 'off' : 'polite'}>
        {quotes.map(({ text, author, source, url }, i) => (
          <figure key={source} className="quote-slide" aria-hidden={index !== i} data-current={index === i}>
            <blockquote cite={url}>“{text}”</blockquote>
            <figcaption>
              {author && <strong>{author}</strong>}
              <a href={url}>{source}</a>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="quote-controls" role="group" aria-label="Quote controls">
        <button type="button" onClick={() => move(-1)} aria-label="Previous quote">‹</button>
        <button type="button" onClick={() => setPlaying(current => !current)}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next quote">›</button>
      </div>
    </div>
  );
}
