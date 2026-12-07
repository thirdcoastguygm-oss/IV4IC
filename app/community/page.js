import { pageMetadata } from '../seo';
import Home from '../page';
export const metadata = pageMetadata(
  '/community',
  'Independent Voter Forums by State and District',
  'Meet independent voters and join political discussions in your state or congressional district. Browse national, state and district forums.'
);

export default function Page(){return <Home view="community"/>}
