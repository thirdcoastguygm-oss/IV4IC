import { pageMetadata } from '../seo';
import Home from '../page';
import MediaCollection from './media-collection';

export const metadata = pageMetadata(
  '/media',
  'Independent Voter Media Archive',
  'Preview and download IV4IC graphics, memes, infographics and short videos for sharing.'
);

export default function MediaPage() {
  return (
    <Home view="media">
      <section className="media-archive" aria-labelledby="media-title">
        <h2 id="media-title">Media Archive</h2>
        <p>Download IV4IC media to share on your own social accounts.</p>
        <p>When you share, credit IV4IC and include <a href="https://tinyurl.com/AfterPartyPolitics">tinyurl.com/AfterPartyPolitics</a>.</p>
        <MediaCollection />
      </section>
    </Home>
  );
}
