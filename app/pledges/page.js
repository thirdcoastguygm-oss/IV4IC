import { pageMetadata } from '../seo';
import Home from '../page';
export const metadata = pageMetadata(
  '/pledges',
  'Independent Voter and Candidate Pledges',
  'Read and sign the IV4IC Independent Voter Pledge. See how many voters have pledged and what independent congressional candidates commit to.'
);

export default function Page(){return <Home view="pledges"/>}
