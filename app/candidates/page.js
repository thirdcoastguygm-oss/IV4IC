import { pageMetadata } from '../seo';
import Home from '../page';

export const metadata = pageMetadata(
  '/candidates',
  'Find Independent Congressional Candidates by State and District',
  'Find independent U.S. House and Senate candidates who have signed the IV4IC Candidate Pledge. Filter by state or congressional district.'
);

export default function CandidatesPage() {
  return <Home view="candidates" />;
}
