import { Analytics } from '@vercel/analytics/next';
import './style.css';

export const metadata = {
  title: 'IV4IC | The After Party',
  description: 'Independent Voters for Independent Candidates',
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
