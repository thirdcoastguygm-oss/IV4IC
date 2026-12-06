import {useRef, useState} from 'react';

const houseLookup = 'https://www.house.gov/representatives/find-your-representative';

function DistrictLookup({forums, onSelect}) {
  const dialog = useRef(null);
  const [address, setAddress] = useState('');
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const lookupRequest = useRef(null);

  async function lookUpAddress(event) {
    event.preventDefault();
    const controller = new AbortController();
    lookupRequest.current = controller;
    setLoading(true);
    setError('');
    setMatches(null);
    try {
      const response = await fetch('/api/district', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({address}),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMatches(result.districts);
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message || 'Could not look up the address.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function resetLookup() {
    lookupRequest.current?.abort();
    setAddress('');
    setMatches(null);
    setError('');
    setLoading(false);
  }

  return (
    <>
      <button className="forum-lookup-trigger" type="button" onClick={() => dialog.current.showModal()}>
        Find my congressional district
      </button>
      <dialog ref={dialog} className="district-lookup" aria-labelledby="district-lookup-title" onClose={resetLookup}>
        <h3 id="district-lookup-title">Find your congressional district</h3>
        <form action="https://ziplook.house.gov/htbin/findrep_house" method="get" target="_blank" rel="noopener noreferrer">
          <label>ZIP code
            <input name="ZIP" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" maxLength={5} required />
          </label>
          <button type="submit">Look up ZIP on House.gov (new tab)</button>
        </form>
        <form onSubmit={lookUpAddress}>
          <label>Street address, city, state and ZIP
            <input value={address} onChange={event => setAddress(event.target.value)} minLength={8} maxLength={250} required />
          </label>
          <p><small>Street addresses are sent to the U.S. Census Bureau to find your district.</small></p>
          <button type="submit" disabled={loading}>{loading ? 'Looking up address…' : 'Look up address'}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {matches?.length === 0 && <p role="status">No district matched. Check the address or try the U.S. House lookup.</p>}
        {!!matches?.length && (
          <ul aria-label="Matching congressional districts">
            {matches.map(({id, congress}) => {
              const forum = forums.find(entry => entry.district_id === id);
              return (
                <li key={id}>
                  {forum ? (
                    <button type="button" onClick={() => {
                      dialog.current.close();
                      onSelect(forum);
                    }}>{forum.title}</button>
                  ) : id}
                  {' '}<small>{congress}th Congress (Census Bureau)</small>
                </li>
              );
            })}
          </ul>
        )}
        <p><a href={houseLookup} target="_blank" rel="noopener noreferrer">U.S. House district finder (new tab)</a></p>
        <button type="button" onClick={() => dialog.current.close()}>Close</button>
      </dialog>
    </>
  );
}

export default function ForumDirectory({forums, states, districtId, selected, onSelect}) {
  const nationalForums = [];
  const stateForums = new Map();
  const districtsByState = new Map();
  for (const forum of forums) {
    if (forum.district_id) {
      const stateCode = forum.district_id.split('-')[0];
      if (!districtsByState.has(stateCode)) districtsByState.set(stateCode, []);
      districtsByState.get(stateCode).push(forum);
    } else if (forum.state_code) {
      stateForums.set(forum.state_code, forum);
    } else {
      nationalForums.push(forum);
    }
  }
  nationalForums.sort((a, b) => Number(b.slug === 'national') - Number(a.slug === 'national') || a.title.localeCompare(b.title));

  const selectedState = selected?.state_code ?? selected?.district_id?.split('-')[0];
  const memberForum = forums.find(forum => forum.district_id && forum.district_id === districtId);

  function forumLink(forum) {
    return (
      <a
        href={'/community?forum=' + encodeURIComponent(forum.slug)}
        aria-current={forum.id === selected?.id ? 'location' : undefined}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelect(forum);
        }}
      >{forum.title}</a>
    );
  }

  return (
    <nav id="district-forums" className="forum-directory" aria-label="Discussion forums">
      <DistrictLookup forums={forums} onSelect={onSelect} />
      {memberForum && <p className="member-forum-link">My district: {forumLink(memberForum)}</p>}
      <details open={selected && !selectedState ? true : undefined}>
        <summary>National</summary>
        <ul>
          {nationalForums.map(forum => <li key={forum.id}>{forumLink(forum)}</li>)}
        </ul>
      </details>
      <details id="state-forums" open={selectedState ? true : undefined}>
        <summary>States</summary>
        <ul>
          {states.map(state => {
            const generalForum = stateForums.get(state.code);
            const districtForums = districtsByState.get(state.code) ?? [];
            return (
              <li key={state.code}>
                <details open={selectedState === state.code ? true : undefined}>
                  <summary>{state.name}</summary>
                  <ul>
                    {generalForum && <li>{forumLink(generalForum)}</li>}
                    {districtForums.map(forum => <li key={forum.id}>{forumLink(forum)}</li>)}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}
