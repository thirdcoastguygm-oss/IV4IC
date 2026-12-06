import Home from '../page';
import MediaCollection from './media-collection';

export const metadata = {
  title: 'Media Archive | IV4IC',
  description: 'Preview and download IV4IC memes, video shorts, infographics, and graphics to share.',
};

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
