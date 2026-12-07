import { notFound } from 'next/navigation';
import Home from '../../page';
import { pageMetadata } from '../../seo';
import StateBallotEntries from '../state-ballot-entries';
import { states, stateGuidePath, stateFilingGuides, electionOfficeDirectory, officeOrder } from '../state-guides';

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

function stateDetails(slug) {
  const state = states.find(item => stateGuidePath(item) === `/resources/${slug}`);
  if (!state) notFound();
  return state;
}

export async function generateMetadata({ params }) {
  const state = stateDetails((await params).state);
  return pageMetadata(
    stateGuidePath(state),
    `Independent Candidate Ballot Access in ${state.name}`,
    `How to get on the congressional ballot as an independent in ${state.name}. Find signature requirements, election-cycle notes, and official filing guides.`
  );
}

async function getBallotEntries(code) {
  const url = new URL('/rest/v1/ballot_access', process.env.NEXT_PUBLIC_SUPABASE_URL);
  url.search = new URLSearchParams({
    select: 'id,office,election_year,requirements,source_url,verified_at',
    state_code: `eq.${code}`,
    office: 'in.("U.S. House","U.S. Senate")',
    verified_at: 'not.is.null',
  }).toString();
  const response = await fetch(url, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    next: { revalidate },
  });
  if (!response.ok) throw new Error('Could not load the public ballot-access records.');
  const rows = await response.json();
  if (!rows.length) notFound();
  return rows.sort((a, b) => officeOrder.indexOf(a.office) - officeOrder.indexOf(b.office) || b.election_year - a.election_year);
}

export default async function StateGuide({ params }) {
  const state = stateDetails((await params).state);
  const records = await getBallotEntries(state.code);
  const filingGuide = stateFilingGuides[state.code] || electionOfficeDirectory;

  return (
    <Home view="state-resources">
      <section aria-labelledby="state-guide-title">
        <p><a href="/resources">All state ballot-access guides</a></p>
        <h2 id="state-guide-title">Running for Congress as an independent in {state.name}</h2>
        <p>Start with the entry for your office and election year. Use closed-cycle entries as planning references, and check the official instructions before you collect signatures.</p>
        <p><a href={filingGuide}>{state.name} candidate filing guidelines</a>{' · '}
          <a href={electionOfficeDirectory}>State election office directory</a></p>
        <StateBallotEntries records={records} stateName={state.name} filingGuide={filingGuide} />
        <p><a href={`/community?forum=${state.code.toLowerCase()}`}>Discuss ballot access in the {state.name} forum</a></p>
      </section>
    </Home>
  );
}
