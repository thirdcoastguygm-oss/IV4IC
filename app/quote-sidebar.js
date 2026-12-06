'use client';

import { useEffect, useState } from 'react';

const quotes = [
  {
    text: 'The alternate domination of one faction over another … is itself a frightful despotism.',
    author: 'George Washington',
    source: 'Farewell Address, 1796',
  },
  {
    text: 'Who are to be the objects of popular choice? Every citizen whose merit may recommend him to the esteem and confidence of his country.',
    author: 'Publius',
    source: 'Federalist No. 57, 1788',
  },
  {
    text: 'the earth is given as a common stock for man to labour & live on.',
    author: 'Thomas Jefferson',
    source: 'Letter to James Madison, 1785',
  },
  {
    text: 'Labor is prior to and independent of capital.',
    author: 'Abraham Lincoln',
    source: 'First Annual Message, 1861',
  },
  {
    text: 'Power concedes nothing without a demand. It never did and it never will.',
    author: 'Frederick Douglass',
    source: 'West India Emancipation speech, 1857',
  },
  {
    text: 'property shall be the servant and not the master of the commonwealth',
    author: 'Theodore Roosevelt',
    source: 'The New Nationalism, 1910',
  },
  {
    text: 'Thus it is manifest that the best political community is formed by citizens of the middle class',
    author: 'Aristotle',
    source: 'Politics, Book IV, 4th century BCE',
  },
  {
    text: 'Factions subvert government, render laws impotent, and beget the fiercest animosities among men',
    author: 'David Hume',
    source: 'Of Parties in General, 1741',
  },
  {
    text: 'But the most common and durable source of factions has been the various and unequal distribution of property.',
    author: 'James Madison',
    source: 'Federalist No. 10, 1787',
  },
  {
    text: 'constant experience shews us that every man invested with power is apt to abuse it, and to carry his authority as far as it will go.',
    author: 'Montesquieu',
    source: 'The Spirit of Laws, 1748',
  },
  {
    text: 'no citizen shall ever be wealthy enough to buy another, and none poor enough to be forced to sell himself',
    author: 'Jean-Jacques Rousseau',
    source: 'The Social Contract, 1762',
  },
  {
    text: 'Power tends to corrupt and absolute power corrupts absolutely.',
    author: 'Lord Acton',
    source: 'Letter to Bishop Mandell Creighton, 1887',
  },
  {
    text: 'Protection, therefore, against the tyranny of the magistrate is not enough; there needs protection also against the tyranny of the prevailing opinion and feeling',
    author: 'John Stuart Mill',
    source: 'On Liberty, 1859',
  },
  {
    text: 'The potential for the disastrous rise of misplaced power exists and will persist.',
    author: 'Dwight D. Eisenhower',
    source: 'Farewell Address, 1961',
  },
  {
    text: 'Among us today a concentration of private power without equal in history is growing.',
    author: 'Franklin D. Roosevelt',
    source: 'Message to Congress on Curbing Monopolies, 1938',
  },
  {
    text: 'In politics we will have equality and in social and economic life we will have inequality.',
    author: 'B. R. Ambedkar',
    source: 'Address to India’s Constituent Assembly, 1949',
  },
  {
    text: 'People of the same trade seldom meet together, even for merriment and diversion, but the conversation ends in a conspiracy against the public',
    author: 'Adam Smith',
    source: 'The Wealth of Nations, 1776',
  },
  {
    text: 'But it is justice, and not charity, that is the principle of the plan.',
    author: 'Thomas Paine',
    source: 'Agrarian Justice, 1797',
  },
];

export default function QuoteSidebar() {
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rotating = !reducedMotion && !hovered && !focused;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyPreference = () => setReducedMotion(preference.matches);
    applyPreference();
    preference.addEventListener('change', applyPreference);
    return () => preference.removeEventListener('change', applyPreference);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % quotes.length), 15000);
    return () => window.clearInterval(timer);
  }, [rotating]);

  return (
    <div
      className="quote-panel"
      role="region"
      aria-labelledby="quote-panel-title"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <h2 id="quote-panel-title">In Their Own Words</h2>
      <div className="quote-slides">
        {quotes.map(({ text, author, source }, i) => (
          <figure key={source} className="quote-slide" aria-hidden={index !== i} data-current={index === i}>
            <blockquote>“{text}”</blockquote>
            <figcaption>
              <strong>{author}</strong>
              <cite>{source}</cite>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
