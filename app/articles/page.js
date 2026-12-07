import { pageMetadata } from '../seo';
import fs from 'node:fs';
import ParticipationCallout from '../participation-callout';
import SiteBrand from '../site-brand';
import path from 'node:path';
export const metadata = pageMetadata(
  '/articles',
  'Independent Politics Articles and Editorials',
  'Read IV4IC articles on independent representation, money in politics, economic inequality and the two-party system.'
);
export default function Articles(){const dir=path.join(process.cwd(),'archive','wix');const posts=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))).sort((a,b)=>new Date(b.firstPublishedDate)-new Date(a.firstPublishedDate));return <><header><SiteBrand /><nav><a href="/">Home</a><a href="/articles">Articles</a><a href="/community">Community</a><a href="/resources">Resources</a><a href="/mission">Mission</a><a href="/pledges">Pledges</a><a href="/candidates">Candidates</a><a href="/media">Media Archive</a></nav></header><main className="editorial-directory"><h2>Articles and editorials</h2>{posts.map(p=>{const image=p.media?.editorialImage?.url||p.media?.wixMedia?.image?.url||p.media?.embedMedia?.thumbnail?.url;return <article className="editorial-row" key={p.slug}><a href={'/articles/'+p.slug} className="editorial-thumb" aria-label={p.title}>{image?<img src={image} alt="" loading="lazy"/>:<span aria-hidden="true">📰</span>}</a><div><h3><a href={'/articles/'+p.slug}>{p.title}</a></h3><small>{new Date(p.firstPublishedDate).toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'})}</small><p>{p.excerpt}</p><a href={'/articles/'+p.slug}>Read article →</a></div></article>})}<ParticipationCallout view="articles"/></main></>}
