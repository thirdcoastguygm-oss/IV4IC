import { useEffect, useState } from 'react';

const candidateFields = 'id,name,office,state_code,district_id,election_year,biography,status';
const pledgeVersion = 'iv4ic-candidate-v1';

function raceLabel(candidate) {
  const state = candidate.state_name || candidate.state_code;
  const office = candidate.office === 'senate' ? 'U.S. Senate' : 'U.S. House';
  const area = candidate.office === 'senate' ? state : (
    candidate.district_number === 0 ? `${state} at large` :
      candidate.district_number ? `${state} District ${candidate.district_number}` : candidate.district_id
  );
  return `${office} · ${area} · ${candidate.election_year}`;
}

function checked(result) {
  if (result.error) throw result.error;
  return result.data;
}

export function CandidateDirectory({ db, states, districts }) {
  const [candidates, setCandidates] = useState(null);
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const stateName = states.find(item => item.code === state)?.name;
  const stateDistricts = districts.filter(item => item.state_code === state);
  const visibleCandidates = candidates?.filter(candidate =>
    (!stateName || candidate.state_name === stateName) &&
    (district === '' || candidate.office === 'senate' || candidate.district_number === Number(district))
  );
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (!db) throw new Error('The candidate directory is temporarily unavailable.');
        const result = checked(await db.rpc('signed_candidate_directory'));
        if (active) setCandidates(result);
      } catch (error) {
        if (active) setError(error.message);
      }
    }
    load();
    return () => { active = false; };
  }, [db]);

  return (
    <section aria-labelledby="candidate-directory-heading">
      <h2 id="candidate-directory-heading">Find independent candidates</h2>
      <p>Browse congressional candidates who have signed the <a href="/pledges#candidate-pledge">Independent Candidate Pledge</a>.</p>
      <div className="candidate-filters">
        <label>State
          <select value={state} onChange={event => {
            setState(event.target.value);
            setDistrict('');
          }}>
            <option value="">All states</option>
            {states.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>
        </label>
        <label>Congressional district
          <select value={district} disabled={!state || !stateDistricts.length} onChange={event => setDistrict(event.target.value)}>
            <option value="">{state ? 'All districts' : 'Choose a state first'}</option>
            {stateDistricts.map(item => (
              <option key={item.id} value={item.district_number}>
                {item.district_number === 0 ? 'At large' : `District ${item.district_number}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      {district !== '' && <p>Statewide U.S. Senate races are included.</p>}
      {error && <p role="alert">{error}</p>}
      {!candidates && !error && <p role="status">Loading candidate signers…</p>}
      {candidates && <p role="status">
        {visibleCandidates.length === 0
          ? (stateName ? 'No pledge signers found for this selection.' : 'No approved candidates have signed yet.')
          : `${visibleCandidates.length} ${visibleCandidates.length === 1 ? 'candidate' : 'candidates'} found.`}
      </p>}
      {visibleCandidates?.map(candidate => (
        <article key={candidate.id}>
          <h3>{candidate.name}</h3>
          <p>{raceLabel(candidate)}</p>
          {candidate.biography && <p>{candidate.biography}</p>}
          <small>Signed on {new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(candidate.signed_at))}</small>
        </article>
      ))}
    </section>
  );
}

export function CandidateSigning({ db, userId }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!db || !userId) return;
    let active = true;
    async function load() {
      try {
        const [candidates, signatures] = await Promise.all([
          db.from('candidate_profiles').select(candidateFields).eq('owner_id', userId).eq('status', 'approved').in('office', ['house', 'senate']).order('election_year', { ascending: false }),
          db.from('candidate_pledges').select('candidate_id').eq('pledge_version', pledgeVersion),
        ]);
        const approved = checked(candidates);
        const signed = checked(signatures).map(signature => signature.candidate_id);
        if (active) setData({ approved, signed });
      } catch (error) {
        if (active) setError(error.message);
      }
    }
    load();
    return () => { active = false; };
  }, [db, userId]);

  async function sign(candidate) {
    setBusy(true);
    setError('');
    try {
      checked(await db.rpc('sign_candidate_pledge', { candidate }));
      setData(current => ({ ...current, signed: [...current.signed, candidate] }));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p>Approved candidates can sign for their registered race. Signing publishes your candidate name, race, biography and signing date in the <a href="/candidates">candidate directory</a>.</p>
      {!userId && <p><a href="/membership">Join or sign in to register as a candidate</a></p>}
      {userId && data?.approved.length === 0 && <p><a href="/membership#membership-options">Register your candidacy or check its approval status</a></p>}
      {userId && !data && !error && <p role="status">Checking candidate approval…</p>}
      {error && <p role="alert">{error}</p>}
      {data?.approved.map(candidate => (
        <div key={candidate.id}>
          <p><strong>{raceLabel(candidate)}</strong></p>
          {data.signed.includes(candidate.id) ? <p role="status">You’ve signed for this race.</p> :
            <button type="button" disabled={busy} onClick={() => sign(candidate.id)}>Sign the Independent Candidate Pledge</button>}
        </div>
      ))}
    </>
  );
}

export function MembershipOptions({ db, userId, states, districts, role }) {
  const [candidates, setCandidates] = useState(null);
  const [organizer, setOrganizer] = useState(null);
  const [office, setOffice] = useState('house');
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [candidateResult, organizerResult] = await Promise.all([
          db.from('candidate_profiles').select(candidateFields).eq('owner_id', userId).order('created_at'),
          db.from('organizer_memberships').select('status').eq('user_id', userId).maybeSingle(),
        ]);
        const applications = checked(candidateResult);
        const organizerApplication = checked(organizerResult);
        if (active) {
          setCandidates(applications);
          setOrganizer(organizerApplication);
        }
      } catch (error) {
        if (active) setMessage({ error: true, text: error.message });
      }
    }
    load();
    return () => { active = false; };
  }, [db, userId]);

  async function submitCandidate(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setMessage(null);
    try {
      const candidate = checked(await db.from('candidate_profiles').insert({
        owner_id: userId,
        name: fields.get('name').trim(),
        office,
        state_code: state,
        district_id: office === 'house' ? fields.get('district') : null,
        election_year: Number(fields.get('year')),
        biography: fields.get('biography').trim(),
      }).select(candidateFields).single());
      setCandidates(current => [...current, candidate]);
      form.reset();
      setState('');
      setOffice('house');
      setMessage({ text: 'Candidate registration submitted for review.' });
    } catch (error) {
      setMessage({ error: true, text: error.code === '23505' ? 'You already applied for this race.' : error.message });
    } finally {
      setBusy(false);
    }
  }

  async function applyToOrganize() {
    setBusy(true);
    setMessage(null);
    try {
      const application = checked(await db.from('organizer_memberships').insert({ user_id: userId }).select('status').single());
      setOrganizer(application);
      setMessage({ text: 'Organizer request submitted for review.' });
    } catch (error) {
      setMessage({ error: true, text: error.message });
    } finally {
      setBusy(false);
    }
  }

  const reviewer = ['admin', 'moderator'].includes(role);
  const activeRoles = ['Voter'];
  if (candidates?.some(candidate => candidate.status === 'approved')) activeRoles.push('Candidate');
  if (organizer?.status === 'approved') activeRoles.push('Organizer');
  if (reviewer) activeRoles.push(role === 'admin' ? 'Site administrator' : 'Site moderator');

  return (
    <section id="membership-options" aria-labelledby="membership-options-heading">
      <h2 id="membership-options-heading">Membership roles</h2>
      <p><strong>Your active roles</strong> {activeRoles.join(', ')}</p>
      <h3>Candidate registration</h3>
      <p>Apply for the congressional race you plan to run in. A site moderator reviews your registration before you can sign the candidate pledge.</p>
      {candidates?.length > 0 && <ul>{candidates.map(candidate => (
        <li key={candidate.id}>{raceLabel(candidate)} · {candidate.status}
          {candidate.status === 'approved' && <> · <a href="/pledges#candidate-pledge">Go to the candidate pledge</a></>}
        </li>
      ))}</ul>}
      <details>
        <summary>Register a candidacy</summary>
        <form onSubmit={submitCandidate}>
          <label>Candidate name<input name="name" required minLength={2} maxLength={100} /></label>
          <label>Office<select value={office} onChange={event => setOffice(event.target.value)}>
            <option value="house">U.S. House</option><option value="senate">U.S. Senate</option>
          </select></label>
          <label>State<select value={state} required onChange={event => setState(event.target.value)}>
            <option value="">Select a state</option>
            {states.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select></label>
          {office === 'house' && <label>Congressional district<select name="district" key={state} required>
            <option value="">Select a district</option>
            {districts.filter(item => item.state_code === state).map(item => (
              <option key={item.id} value={item.id}>{item.district_number || 'At large'}</option>
            ))}
          </select></label>}
          <label>Election year<input name="year" type="number" min={2026} max={9999} required /></label>
          <label>Short public biography<textarea name="biography" maxLength={1500} rows={3} /></label>
          <button type="submit" disabled={busy || !candidates}>Submit for review</button>
        </form>
      </details>
      <h3>Organizer membership</h3>
      {organizer ? <p>Organizer request {organizer.status}.</p> :
        <button type="button" disabled={busy || !candidates} onClick={applyToOrganize}>Request organizer membership</button>}
      {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      {reviewer && <MembershipReview db={db} userId={userId}/>}
    </section>
  );
}

function MembershipReview({ db, userId }) {
  const [applications, setApplications] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [candidates, organizers] = await Promise.all([
          db.from('candidate_profiles').select(candidateFields).neq('owner_id', userId).in('office', ['house', 'senate']).order('created_at'),
          db.rpc('organizer_review_queue'),
        ]);
        const next = { candidates: checked(candidates), organizers: checked(organizers).filter(row => row.user_id !== userId) };
        if (active) setApplications(next);
      } catch (error) {
        if (active) setError(error.message);
      }
    }
    load();
    return () => { active = false; };
  }, [db, userId]);

  async function review(group, key, id, previousStatus, status) {
    const table = group === 'candidates' ? 'candidate_profiles' : 'organizer_memberships';
    setBusy(true);
    setError('');
    try {
      const result = checked(await db.from(table).update({ status }).eq(key, id).eq('status', previousStatus).select('status').maybeSingle());
      if (!result) throw new Error('This application changed before your decision was saved. Reload and review its current status.');
      setApplications(current => ({
        ...current,
        [group]: current[group].map(row => row[key] === id ? { ...row, status: result.status } : row),
      }));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details>
      <summary>Review membership applications</summary>
      {error && <p role="alert">{error}</p>}
      {!applications && !error && <p role="status">Loading applications…</p>}
      {applications &&
        Object.entries(applications).map(([group, rows]) => (
          <div key={group}>
            <h4>{group === 'candidates' ? 'Candidates' : 'Organizers'}</h4>
            {rows.length === 0 && <p>No applications.</p>}
            {rows.map(row => {
              const key = group === 'candidates' ? 'id' : 'user_id';
              return (
                <article key={row[key]}>
                  <h5>{row.name || row.email}</h5>
                  <p>{row.office && <>{raceLabel(row)} · </>}{row.status}</p>
                  {row.biography && <p>{row.biography}</p>}
                  <button type="button" disabled={busy || row.status === 'approved'} onClick={() => review(group, key, row[key], row.status, 'approved')}>Approve</button>
                  <button type="button" disabled={busy || row.status === 'rejected'} onClick={() => review(group, key, row[key], row.status, 'rejected')}>{row.status === 'approved' ? 'Revoke approval' : 'Reject'}</button>
                </article>
              );
            })}
          </div>
        ))}
    </details>
  );
}
