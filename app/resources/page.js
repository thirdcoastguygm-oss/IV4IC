import Home from '../page';
import { pageMetadata } from '../seo';
import { states, stateGuidePath } from './state-guides';

export const metadata = pageMetadata(
  '/resources',
  'Independent Candidate Ballot Access by State',
  'Find state filing guides, petition signature rules, and nomination forms for independent candidates running for the U.S. House or Senate.'
);

export default function ResourcesPage() {
  return (
    <Home view="resources">
      <section aria-labelledby="state-guides-title">
        <h2 id="state-guides-title">Congressional ballot-access guides by state</h2>
        <ul className="state-guide-links">
          {states.map(state => <li key={state.code}><a href={stateGuidePath(state)}>{state.name}</a></li>)}
        </ul>
      </section>
    </Home>
  );
}
