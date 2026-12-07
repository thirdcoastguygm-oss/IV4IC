import Home from '../page';
import { pageMetadata } from '../seo';

export const metadata = pageMetadata(
  '/independent-voters',
  'Independent Voters | Find Your Political Community',
  'Fed up with both parties? Talk with independent voters in your congressional district, find independent candidates, and learn how to help one run.'
);

export default function IndependentVotersPage() {
  return (
    <Home view="independent-voters">
      <section aria-labelledby="independent-voters-title">
        <h2 id="independent-voters-title">A community for independent voters</h2>
        <p>If you’re fed up with both parties, start with the people who elect your representative. What do your neighbors want from Congress? Who in your district has earned their trust?</p>
        <h3>Looking for an alternative to the two major parties?</h3>
        <p>Read <a href="/articles/both-parties-and-the-media-screwed-us-time-to-go-independent">the case for going independent</a> if you’re wondering whom you can support when neither major party speaks for you.</p>
        <h3>Can an independent candidate actually win?</h3>
        <p>
          If you’d vote for an independent who could win, start with{' '}
          <a href="/articles/the-takeaway-for-2028-no-one-is-really-talking-about">the 2028 election takeaway</a>.
          Then see <a href="/articles/why-the-independent-movement-should-start-with-the-u-s-house-of-representatives">why local House races are the place to start</a> and what it takes to build support in a district.
        </p>
        <h3>Meet independent voters near you</h3>
        <p>Open Community and choose your state or congressional district. You can read discussions before joining. A free account lets you post, ask questions and share what you’re working on.</p>
        <p><a href="/community#district-forums">Find your congressional district forum</a></p>
        <h3>Find independent candidates</h3>
        <p>Use the candidate directory to see who has signed the IV4IC Candidate Pledge. Filter by state and district. Each listing shows the office and election year so you can see which race a candidate is running in.</p>
        <p><a href="/candidates">Find independent congressional candidates</a></p>
        <h3>Help an independent get on the ballot</h3>
        <p>Pick the state, office and election year. Then find the official petition, the signature minimum and which voters are eligible to sign. Use the state filing instructions for exact dates and deadlines.</p>
        <p><a href="/resources">Find your state’s ballot-access guide</a></p>
        <h3>Get to know IV4IC</h3>
        <p>Independent Voters for Independent Candidates is organizing around U.S. House and Senate races. Read how the <a href="/strategy/house">House strategy</a> starts in individual districts and how the <a href="/strategy/senate">Senate strategy</a> builds across staggered elections.</p>
      </section>
    </Home>
  );
}
