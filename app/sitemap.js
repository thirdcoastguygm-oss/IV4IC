import fs from 'node:fs';
import path from 'node:path';
import { siteUrl } from './seo';
import { states, stateGuidePath } from './resources/state-guides';

const pages = [
  '/', '/independent-voters', '/community', '/candidates', '/resources',
  '/articles', '/mission', '/strategy/house', '/strategy/senate', '/pledges', '/media',
];

export default function sitemap() {
  const directory = path.join(process.cwd(), 'archive', 'wix');
  const articles = fs.readdirSync(directory).filter(file => file.endsWith('.json')).map(file => {
    const article = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
    const updated = new Date(article.lastPublishedDate || article.firstPublishedDate);
    return {
      url: `${siteUrl}/articles/${file.slice(0, -5)}`,
      ...(Number.isFinite(updated.valueOf()) && { lastModified: updated }),
    };
  });
  return [
    ...pages.map(page => ({ url: siteUrl + page })),
    ...states.map(state => ({ url: siteUrl + stateGuidePath(state) })),
    ...articles,
  ];
}
