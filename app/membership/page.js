import Home from '../page';

export const metadata = {
  title: 'Membership',
  description: 'Sign in or create your IV4IC membership account.',
  alternates: { canonical: '/membership' },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <Home view="membership"/>;
}
