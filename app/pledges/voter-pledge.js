import { useEffect, useState } from 'react';

function districtName({ state_name, district_number }) {
  return district_number === 0 ? `${state_name} at large` : `${state_name} District ${district_number}`;
}

const formatCount = new Intl.NumberFormat('en-US');

export default function VoterPledge({ db, signedIn }) {
  const [summary, setSummary] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        if (!db) throw new Error('Pledge totals are temporarily unavailable.');
        const { data, error } = await db.rpc('voter_pledge_summary');
        if (error) throw error;
        if (active) setSummary(data);
      } catch (error) {
        if (active) setError(error.message);
      }
    }
    loadSummary();
    return () => { active = false; };
  }, [db]);

  async function signPledge() {
    setBusy(true);
    setError('');
    try {
      const { data, error } = await db.rpc('sign_voter_pledge');
      if (error) throw error;
      setSummary(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="voter-pledge">
      <p>Each confirmed account can sign once. Only pledge counts are public.</p>
      {signedIn ? (
        summary?.signed ? <p role="status"><strong>You’ve signed the Independent Voter Pledge.</strong></p> : (
          <button type="button" onClick={signPledge} disabled={busy || !summary}>
            {busy ? 'Signing…' : 'Sign the Independent Voter Pledge'}
          </button>
        )
      ) : <p><a href="/membership">Join or sign in to sign the pledge</a></p>}
      {error && <p role="alert">{error}</p>}
      {!summary && !error && <p role="status">Loading pledge totals…</p>}
      {summary && (
        <div className="pledge-totals" aria-label="Voter pledge totals">
          <div>
            <h4>National total</h4>
            <p className="pledge-count">{formatCount.format(summary.national_total)}</p>
          </div>
          <div>
            <h4>Your home district</h4>
            {summary.home_district ? (
              <>
                <p className="pledge-count">{formatCount.format(summary.home_district.total)}</p>
                <p>{districtName(summary.home_district)}</p>
              </>
            ) : (
              <p><a href="/membership">{signedIn ? 'Set your district in My Account' : 'Sign in to see your district'}</a></p>
            )}
          </div>
          <div>
            <h4>Top five districts</h4>
            {summary.top_districts.length ? (
              <ol>
                {summary.top_districts.map(district => (
                  <li key={district.id}>{districtName(district)} <strong>({formatCount.format(district.total)})</strong></li>
                ))}
              </ol>
            ) : <p>No district pledges yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
