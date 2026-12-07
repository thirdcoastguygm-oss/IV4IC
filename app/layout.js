import { Analytics } from '@vercel/analytics/next';
import './style.css';
import { pageMetadata, siteUrl } from './seo';

export const metadata = {
  metadataBase: new URL(siteUrl),
  ...pageMetadata('/', 'Independent Voters for Independent Candidates | IV4IC',
    'Fed up with both parties? Find your independent voter community, meet congressional candidates, and learn how to help an independent get on the ballot.'),
  title: {
    default: 'Independent Voters for Independent Candidates | IV4IC',
    template: '%s | IV4IC',
  },
  icons: { icon: { url: '/images/iv4ic-logo.webp', type: 'image/webp', sizes: '438x438' } },
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
