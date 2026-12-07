import { pageMetadata, siteName, siteUrl } from '../../seo';
import {notFound} from 'next/navigation';
import ParticipationCallout from '../../participation-callout';
import SiteBrand from '../../site-brand';
import fs from 'node:fs';
import path from 'node:path';
const directory=path.join(process.cwd(),'archive','wix');
export const dynamicParams=false;
export function generateStaticParams(){return fs.readdirSync(directory).filter(f=>f.endsWith('.json')).map(f=>({slug:f.slice(0,-5)}))}
function read(slug){if(!/^[a-z0-9-]+$/.test(slug))notFound();const file=path.join(directory,slug+'.json');if(!fs.existsSync(file))notFound();return JSON.parse(fs.readFileSync(file,'utf8'))}
function articleImage(post) {
  const editorial = post.media?.editorialImage?.url;
  return editorial?.startsWith('/') ? editorial :
    safe(post.media?.wixMedia?.image?.url) || safe(post.media?.embedMedia?.thumbnail?.url);
}

const searchDescriptions = {
  'both-parties-and-the-media-screwed-us-time-to-go-independent':
    'Fed up with Democrats and Republicans? Explore the case for independent congressional candidates and what they can offer voters looking for another choice.',
  'the-takeaway-for-2028-no-one-is-really-talking-about':
    'Can an independent candidate win? Explore how voters can turn support for independents into viable congressional campaigns in 2028.',
  'why-the-independent-movement-should-start-with-the-u-s-house-of-representatives':
    'Why start with the U.S. House? See how independent candidates can build local support and compete for Congress district by district.',
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = read(slug);
  const description = searchDescriptions[slug] || post.excerpt || post.title;
  return pageMetadata('/articles/' + slug, post.title, description, {
    image: articleImage(post),
    article: {
      publishedTime: post.firstPublishedDate,
      modifiedTime: post.lastPublishedDate || post.firstPublishedDate,
    },
  });
}

function ArticleMetadata({ post, slug }) {
  const image = articleImage(post);
  const url = siteUrl + '/articles/' + slug;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: searchDescriptions[slug] || post.excerpt,
    ...(image && { image: [new URL(image, siteUrl).href] }),
    datePublished: post.firstPublishedDate,
    dateModified: post.lastPublishedDate || post.firstPublishedDate,
    mainEntityOfPage: url,
    publisher: { '@type': 'Organization', name: siteName, url: siteUrl },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, '\\u003c'),
  }} />;
}
function safe(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)?x.href:undefined}catch{return undefined}}
function Node({n}){const children=(n.nodes||[]).map((c,i)=><Node key={i} n={c}/>);switch(n.type){
case 'TEXT':{let t=n.textData?.text||'';for(const d of n.textData?.decorations||[]){if(d.type==='BOLD')t=<strong>{t}</strong>;if(d.type==='ITALIC')t=<em>{t}</em>;if(d.type==='LINK'){const u=safe(d.linkData?.link?.url);if(u)t=<a href={u} rel="noopener noreferrer">{t}</a>}}return t}
case 'PARAGRAPH':return <p style={{whiteSpace:'pre-wrap'}}>{children.length?children:<br/>}</p>;
case 'HEADING':{const H='h'+Math.min(6,Math.max(2,Number(n.headingData?.level)||2));return <H>{children}</H>}
case 'BULLETED_LIST':return <ul>{children}</ul>;
case 'ORDERED_LIST':return <ol>{children}</ol>;
case 'LIST_ITEM':return <li>{children}</li>;
case 'BLOCKQUOTE':return <blockquote>{children}</blockquote>;
case 'CAPTION':return <figcaption>{children}</figcaption>;
case 'IMAGE':{const d=n.imageData||{},id=d.image?.src?.id;const u=safe(d.image?.src?.url)||(id&&/^[a-zA-Z0-9_.~-]+$/.test(id)?'https://static.wixstatic.com/media/'+id:undefined);return <figure style={{margin:'1.5rem 0',textAlign:'center'}}>{u&&<img src={u} alt={d.altText||d.caption||''} style={{maxWidth:'100%',height:'auto'}}/>}{children.length?children:d.caption&&<figcaption>{d.caption}</figcaption>}</figure>}
default:return <>{children}</>}}
const discussionPrompts = {
  'the-takeaway-for-2028-no-one-is-really-talking-about':
    'Who in your district would you trust to represent you? Ask in your district forum and share one thing you could do to help that person run. If you want to be an independent ambassador, start by inviting one neighbor into that conversation.',
  'we-built-the-wealth-why-are-we-living-on-the-trickle':
    'Ask your district forum what a living wage would cover where you live and what you’d ask an independent candidate to change first. Bring one neighbor into that conversation.',
  'the-founding-fathers-warned-us-about-party-politics':
    'Pick one warning from the founders and ask where your neighbors see it playing out in Congress today.',
  'the-benefits-of-electing-independents':
    'Ask your neighbors which benefit matters most to them and how they’d know an independent representative had delivered it.',
  'why-the-independent-movement-should-start-with-the-u-s-house-of-representatives':
    'Ask your neighbors what would make an independent House campaign viable in your district and who would help get it started.',
  'what-an-independent-candidate-should-pledge-to-do-and-not-do-to-truly-represent-the-people':
    'Choose one pledge and ask your neighbors how they’d hold their representative to it.',
  'time-to-rip-the-band-aids-off-a-path-to-universal-healthcare':
    'Ask your neighbors what one healthcare change they would want an independent candidate to address.',
  'tips-for-engaging-maga':
    'Try opening a conversation by asking what the other person wants from their representative. Bring one point of agreement to your district forum.',
};

export default async function Article({params}){const {slug}=await params;const p=read(slug);const editorialImage=p.media?.editorialImage;const cover=safe(p.media?.wixMedia?.image?.url);const video=safe(p.media?.embedMedia?.video?.url);return <><ArticleMetadata post={p} slug={slug}/><header><SiteBrand /><nav><a href="/">Home</a><a href="/articles">All articles</a><a href="/community">Community</a><a href="/pledges">Pledges</a><a href="/candidates">Candidates</a><a href="/media">Media Archive</a></nav></header><main style={{maxWidth:900,margin:'auto',padding:'1.5rem'}}><article><h1>{p.title}</h1>{p.firstPublishedDate&&<p><time dateTime={p.firstPublishedDate}>{new Date(p.firstPublishedDate).toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'})}</time></p>}{editorialImage ? <img src={editorialImage.url} alt={editorialImage.alt} width={editorialImage.width} height={editorialImage.height} style={{maxWidth:'100%',height:'auto'}}/> : cover&&p.media?.displayed&&<img src={cover} alt="" style={{maxWidth:'100%',height:'auto'}}/>}{video&&<p><a href={video} rel="noopener noreferrer">Watch original accompanying video</a></p>}{p.richContent.nodes.map((n,i)=><Node key={i} n={n}/>)}<ParticipationCallout view={p.useParticipationCallout ? "election" : "article"} prompt={discussionPrompts[p.slug]}/></article><p><a href="/articles">Return to all articles</a></p></main></>}
