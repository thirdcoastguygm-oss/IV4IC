'use client';
import QuoteSidebar from './quote-sidebar';
import VoterPledge from './pledges/voter-pledge';
import {CandidateDirectory, CandidateSigning, MembershipOptions} from './candidates/candidate-membership';
import ParticipationCallout from './participation-callout';
import SiteBrand from './site-brand';
import {useEffect,useRef,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import ModerationReports from './community/moderation-reports';
import ForumRules from './community/forum-rules';
import ForumDirectory from './community/forum-directory';
import { electionOfficeDirectory, officeOrder, stateFilingGuides, stateGuidePath } from './resources/state-guides';
import StateBallotEntries from './resources/state-ballot-entries';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db=url&&key?createClient(url,key):null;
function BallotAccessResources({states, ballots, resources, loading}) {
  const [selectedState, setSelectedState] = useState('');
  const namesByCode = new Map(states.map(({code, name}) => [code, name]));
  for (const {state_code, requirements} of ballots) {
    if (!namesByCode.has(state_code)) namesByCode.set(state_code, requirements.split('.')[0]);
  }
  const stateOptions = [...namesByCode].sort((a, b) => a[1].localeCompare(b[1]));
  const records = ballots.filter(ballot => ballot.state_code === selectedState).sort((a, b) =>
    officeOrder.indexOf(a.office) - officeOrder.indexOf(b.office) || b.election_year - a.election_year
  );
  const stateName = namesByCode.get(selectedState);

  return (
    <section id="resources">
      <h2>How to get on the ballot as an independent</h2>
      <ol>
        <li><strong>Find the right district.</strong> For a U.S. House race, use the <a href="https://www.house.gov/representatives/find-your-representative">U.S. House district lookup</a> and write down the district number. Senate and presidential petitions are statewide, but some states also require signatures from specific places.</li>
        <li><strong>Get your signature goal and the official form.</strong> Choose your state below. Read “How many signatures do I need?” If the number changes by district and the state hasn’t published a chart, ask the elections office for the official number. Ask when you can start and who can sign.</li>
        <li><strong>Gather signatures and turn them in.</strong> If you need 400 valid signatures, ten volunteers collecting 50 each gives you 500 to check. Aim above the minimum in case some are rejected, and stay within any filing cap. Check whether a local office must verify the sheets first.</li>
      </ol>
      <p>Click your state’s filing guidelines below for the forms, the dates you can start collecting and the deadlines to turn everything in. Use prior election figures to plan, then check the rules for the election you want to enter.</p>
      <p><label htmlFor="ballot-state">Choose your state</label>{' '}
        <select id="ballot-state" value={selectedState} onChange={event => setSelectedState(event.target.value)}>
          <option value="">Select a state</option>
          {stateOptions.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      </p>
      {loading && <p role="status">Loading state ballot-access records…</p>}
      {stateName && (
        <section aria-label={stateName + ' ballot access'}>
          <h3>{stateName} ballot access</h3>
          <p><a href={stateFilingGuides[selectedState] || electionOfficeDirectory}>{stateName} filing guidelines</a>{' · '}
            <a href={electionOfficeDirectory}>State election office directory</a>
          </p>
          <p><a href={stateGuidePath({ name: stateName })}>Open the {stateName} ballot-access guide</a></p>
          <StateBallotEntries records={records} stateName={stateName} filingGuide={stateFilingGuides[selectedState] || electionOfficeDirectory} heading="h4" />
          {!loading && !records.length && <p>Ballot-access records are currently unavailable for this state.</p>}
          {records.length > 0 && <ParticipationCallout view="state-resources" compact />}
        </section>
      )}
      {resources.length > 0 && <section aria-label="Related resources"><h3>Related resources</h3>
        {resources.map(resource => <article key={resource.id}><a href={resource.url} rel="noopener noreferrer">{resource.title}</a><p>{resource.notes}</p></article>)}
      </section>}
    </section>
  );
}


function MembershipAccess({initiallyRegistering = false}) {
  const [registering, setRegistering] = useState(initiallyRegistering);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  function changeMode(nextMode) {
    setRegistering(nextMode);
    setPassword('');
    setFeedback(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !db) return;

    const emailField = event.currentTarget.elements.email;
    const passwordField = event.currentTarget.elements.password;
    if (!emailField.validity.valid) {
      setFeedback({error: true, text: 'Enter a valid email address.'});
      emailField.focus();
      return;
    }
    if (!password || (registering && password.length < 8)) {
      setFeedback({
        error: true,
        text: registering ? 'Choose a password with at least 8 characters.' : 'Enter your password.',
      });
      passwordField.focus();
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const credentials = {email: email.trim(), password};
      const {data, error} = registering
        ? await db.auth.signUp({...credentials, options: {emailRedirectTo: window.location.origin}})
        : await db.auth.signInWithPassword(credentials);
      if (error) throw error;

      setPassword('');
      if (registering && !data.session) {
        setFeedback({error: false, text: 'Check your inbox and spam folder for a confirmation link. Open the link to confirm your account before signing in.'});
      }
    } catch (error) {
      const action = registering ? 'Could not create your account.' : 'Could not sign you in.';
      setFeedback({error: true, text: [action, error.message].filter(Boolean).join(' ')});
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="membership">
      <h2>{registering ? 'Create an account' : 'Sign in'}</h2>
      {registering && <p>Enter your email address and choose a password. You’ll confirm your account by email. Afterward, open My Account to register as a candidate or request organizer membership.</p>}
      <form noValidate onSubmit={submit} aria-busy={busy}>
        <label>Email<input type="email" name="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)}/></label>
        <label>Password<input type="password" name="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 8 : undefined} aria-describedby={registering ? 'membership-password-help' : undefined} value={password} onChange={event => setPassword(event.target.value)}/></label>
        {registering && <small id="membership-password-help">Use at least 8 characters.</small>}
        {feedback && <p className="notice" role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
        <div>
          <button type="submit" disabled={!db || busy}>
            {busy ? (registering ? 'Creating account…' : 'Signing in…') : (registering ? 'Create account' : 'Sign in')}
          </button>
          <button type="button" disabled={busy} onClick={() => changeMode(!registering)}>
            {registering ? 'Sign in' : 'Register'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default function Home({view="home", children}){
const [user,U]=useState(null),[states,S]=useState([]),[districts,D]=useState([]),[forums,F]=useState([]),[state,ST]=useState(''),[district,DI]=useState(''),[forum,FO]=useState(''),[topics,T]=useState([]),[topic,TO]=useState(null),[posts,P]=useState([]),[profile,PR]=useState(null),[name,N]=useState(''),[title,TI]=useState(''),[body,B]=useState(''),[reply,R]=useState(''),[message,M]=useState(''),[busy,Q]=useState(false),[role,RO]=useState('');
function checked(r){if(r.error)throw r.error;return r.data}
async function run(fn){Q(true);M('');try{await fn()}catch(e){M(e.message||String(e))}finally{Q(false)}}
useEffect(()=>{if(!db)return;let active=true;db.auth.getSession().then(r=>{if(active){if(r.error)M(r.error.message);else U(r.data.session?.user||null)}});const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>U(session?.user||null));Promise.all([db.from('states').select('*').order('name'),db.from('congressional_districts').select('*').order('district_number'),db.from('forums').select('*').order('title')]).then(rs=>{if(!active)return;try{S(checked(rs[0]));D(checked(rs[1]));const f=checked(rs[2]);F(f);const requestedForum = new URLSearchParams(window.location.search).get('forum');
FO(f.find(x => x.slug === requestedForum)?.id || '')}catch(e){M(e.message)}});return()=>{active=false;subscription.unsubscribe()}},[]);
useEffect(()=>{let active=true;PR(null);RO('');N('');ST('');DI('');if(!user)return;Promise.all([db.from('member_profiles').select('*').eq('user_id',user.id).maybeSingle(),db.from('member_roles').select('role').eq('user_id',user.id).maybeSingle()]).then(rs=>{if(!active)return;try{const p=checked(rs[0]);PR(p);N(p?.display_name||'');DI(p?.district_id||'');ST(p?.district_id?.split('-')[0]||'');RO(checked(rs[1])?.role||'')}catch(e){M(e.message)}});return()=>{active=false}},[user?.id]);
async function loadTopics(id=forum){T(checked(await db.from('forum_topics').select('*').eq('forum_id',id).order('created_at',{ascending:false}).limit(100)))}
async function loadPosts(id){P(checked(await db.from('forum_posts').select('*').eq('topic_id',id).order('created_at').limit(200)))}
useEffect(() => {
  TO(null);
  P([]);
  T([]);
  if (!forum) return;
  let active = true;
  const params = new URLSearchParams(window.location.search);
  const requestedTopic = params.get('topic');
  const requestedReply = params.get('reply');
  const validId = value => /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value ?? '');

  async function openForum() {
    try {
      const forumTopics = checked(await db.from('forum_topics').select('*').eq('forum_id', forum)
        .order('created_at', {ascending: false}).limit(100));
      if (!active) return;
      T(forumTopics);
      if (!validId(requestedTopic)) return;

      const discussion = forumTopics.find(entry => entry.id === requestedTopic)
        ?? checked(await db.from('forum_topics').select('*').eq('forum_id', forum)
          .eq('id', requestedTopic).maybeSingle());
      if (!active || !discussion) return;

      const replies = checked(await db.from('forum_posts').select('*').eq('topic_id', discussion.id)
        .order('created_at').limit(200));
      if (validId(requestedReply) && !replies.some(entry => entry.id === requestedReply)) {
        const selectedReply = checked(await db.from('forum_posts').select('*').eq('topic_id', discussion.id)
          .eq('id', requestedReply).maybeSingle());
        if (selectedReply) replies.push(selectedReply);
      }
      if (!active) return;
      if (!forumTopics.some(entry => entry.id === discussion.id)) T([discussion, ...forumTopics]);
      TO(discussion.id);
      P(replies);
      requestAnimationFrame(() => {
        if (active) document.getElementById(validId(requestedReply) ? 'reply-' + requestedReply : 'topic-' + discussion.id)
          ?.scrollIntoView({block: 'center'});
      });
    } catch (error) {
      if (active) M(error.message);
    }
  }

  openForum();
  return () => { active = false; };
}, [forum, user?.id, role]);
const [articles, setArticles]=useState([]),[resources,setResources]=useState([]),[ballots,setBallots]=useState([]),[ballotsLoading,setBallotsLoading]=useState(Boolean(db));
useEffect(()=>{if(!db)return;Promise.all([db.from('articles').select('slug,title,body').eq('published',true).order('title'),db.from('research_sources').select('id,title,url,notes').eq('published',true),db.from('ballot_access').select('id,state_code,office,election_year,requirements,source_url,verified_at').not('verified_at','is',null)]).then(rs=>{try{setArticles(checked(rs[0]));setResources(checked(rs[1]));setBallots(checked(rs[2]))}catch(e){M(e.message)}finally{setBallotsLoading(false)}})},[]);
const staff=['admin','moderator'].includes(role);
const selectedForum = forums.find(entry => entry.id === forum);
const discussionHeading = useRef(null);

function selectForum(entry) {
  if (entry.id !== forum) {
    TO(null);
    P([]);
    T([]);
    FO(entry.id);
  }
  window.history.replaceState(null, '', '/community?forum=' + encodeURIComponent(entry.slug));
  requestAnimationFrame(() => discussionHeading.current?.focus());
}
return <><header><SiteBrand showTagline /><nav><a href="/">Home</a><a href="/membership">{user?"My account":"Join / Sign in"}</a><a href="/community">Community</a><a href="/articles">Articles</a><a href="/resources">Resources</a><a href="/mission">Mission</a><a href="/pledges">Pledges</a><a href="/candidates">Candidates</a><a href="/media">Media Archive</a></nav></header><div className={user?(view==='home'?"site-shell signed-in with-quotes":"site-shell signed-in"):"site-shell visitor"} style={view==='membership'?{gridTemplateColumns:'minmax(0,1fr)'}:undefined}><main>{view==='membership'&&!user&&<div style={{maxWidth:520,marginInline:'auto'}}><MembershipAccess initiallyRegistering/></div>}{view==='home'&&<><section className="hero"><h2>They say the definition of insanity is doing the same thing again and again and expecting different results.</h2><p>While everyone shouts for political change, y’all keep voting for the same two parties. That, my fellow Americans, is crazy.</p><p>It’s time to refresh the American experiment. Join us in the only path open for real hope of real change to retake our constitutional representation from those using it against our economic interest.</p><p>It’s time for common sense. It’s time for reason.</p><p><a href="/articles/the-takeaway-for-2028-no-one-is-really-talking-about">The Takeaway for 2028 No One Is Really Talking About</a></p></section><section aria-label="Explore IV4IC"><p><a href="/independent-voters">Independent voters: find your community and get involved</a></p><ul className="teaser-list">{[{href:'/articles',icon:'📰',title:'Bring facts and reasoned arguments to the political conversation.',description:'Examine research, historical perspectives, editorials and competing arguments about independent representation.'},{href:'/community',icon:'👥',title:'What’s happening in your congressional district?',description:'Connect with other citizens, exchange ideas and discuss local and national issues.'},{href:'/resources',icon:'📚',title:'What does it actually take to get an independent candidate on the ballot?',description:'Find your state’s petition requirements and see how to start gathering signatures.'},{href:'/mission',icon:'🎯',title:'What did America’s founders think about political parties?',description:'Explore their writings and the IV4IC mission.'},{href:'/pledges',icon:'✍️',title:'What commitments should voters expect from their representatives?',description:'Examine the IV4IC voter and candidate pledges and their proposed standards of accountability.'}].map(t=><li key={t.href}><a href={t.href}><span className="teaser-icon" aria-hidden="true">{t.icon}</span><span><strong>{t.title}</strong><span className="teaser-description">{t.description}</span></span></a></li>)}</ul></section></>}{view==='resources'&&<><BallotAccessResources states={states} ballots={ballots} resources={resources} loading={ballotsLoading}/>{children}</>}{(view==='mission'||view==='house-strategy'||view==='senate-strategy'||view==='media'||view==='independent-voters'||view==='state-resources')&&children}{view==='candidates'&&<CandidateDirectory db={db} states={states} districts={districts}/>}
{view==='pledges'&&<><section id="pledges"><h2>Voter and candidate pledges</h2><h3>Independent Voter Pledge</h3><p>I pledge to support independent candidates who sign and uphold the Independent Candidate Pledge. I will judge candidates by their integrity, actions and commitment to their constituents, rather than by political party affiliation. I recognize that restoring representative government requires my participation, not merely my vote.</p><VoterPledge key={user?.id ?? "guest"} db={db} signedIn={Boolean(user)}/><h3 id="candidate-pledge">Independent Candidate Pledge</h3><p>My allegiance is to the Constitution of the United States and the people I represent, above political parties, donors, corporations and special interests.</p><p>If elected, I pledge to:</p><ul><li><strong>Put constituents first.</strong> Place the interests of the people I represent above those of any political party, donor, corporation or special interest.</li><li><strong>Reverse trickle-down economics.</strong> Pursue policies that restore economic opportunity, strengthen working households and reverse the disproportionate concentration of wealth and economic power.</li><li><strong>Reform campaign finance.</strong> Work to eliminate the disproportionate political influence of concentrated wealth, corporations and special interests.</li><li><strong>Restore electoral competition.</strong> Remove unfair barriers to independent candidates entering elections, appearing on ballots and participating in public debates.</li><li><strong>Uphold the rule of law.</strong> Defend and uphold the laws of the United States and work to ensure that those who violate them are held accountable through due process, regardless of their wealth, position, connections to power or political influence. No person is above the law.</li><li><strong>Root out corruption and prevent its recurrence.</strong> Expose and address corruption wherever it exists, regardless of party affiliation. Pursue legislation that closes loopholes, strengthens independent oversight, prevents conflicts of interest and establishes enforceable safeguards against the abuse of public office and political power.</li></ul><p>I pledge to conduct my public service transparently, remain accountable to my constituents and never place personal or political gain above my obligations to the American people.</p><CandidateSigning key={user?.id ?? "visitor"} db={db} userId={user?.id}/></section></>}{!db&&<p role="alert">Database configuration missing. Contact the administrator.</p>}{message&&<p className="notice" role="status">{message}</p>}
{view==='community'&&<><section id="community"><h2>Community forums</h2><div id="moderation-urgent-alert" role="status"/><ForumRules/>
<div className="community-forum-layout">
<ForumDirectory forums={forums} states={states} districtId={profile?.district_id} selected={selectedForum} onSelect={selectForum}/>
<div className="forum-discussion">
{selectedForum && <h3 ref={discussionHeading} tabIndex={-1}>{selectedForum.title}</h3>}
{!selectedForum && <p>Choose a forum to read its discussions.</p>}
{user&&profile&&forum&&<form onSubmit={e=>{e.preventDefault();run(async()=>{checked(await db.from('forum_topics').insert({forum_id:forum,author_id:user.id,title:title.trim(),body:body.trim()}));TI('');B('');await loadTopics();M('Discussion published.')})}}><h3>Start a discussion</h3><label>Title<input required maxLength={200} value={title} onChange={e=>TI(e.target.value)}/></label><label>Message<textarea required maxLength={20000} value={body} onChange={e=>B(e.target.value)}/></label><button disabled={busy}>Publish now</button></form>}{selectedForum&&!topics.length&&<p>No discussions yet.</p>}{topics.map(t=><article key={t.id} id={'topic-'+t.id}><h3>{t.title}</h3><small>{new Date(t.created_at).toLocaleString()} · {t.status}</small><p>{t.body}</p><button onClick={()=>run(async()=>{TO(t.id);P([]);await loadPosts(t.id)})}>Read replies</button>{user&&<button onClick={()=>{const reason=window.prompt('Reason for reporting this discussion');if(reason?.trim())run(async()=>{checked(await db.from('moderation_reports').insert({reporter_id:user.id,topic_id:t.id,reason:reason.trim()}));M('Report submitted.')})}}>Report</button>}{staff&&<button onClick={()=>run(async()=>{checked(await db.from('forum_topics').update({status:t.status==='hidden'?'published':'hidden'}).eq('id',t.id).select('id').single());await loadTopics()})}>{t.status==='hidden'?'Restore':'Hide'}</button>}{topic===t.id&&<div>{posts.map(p=><article key={p.id} id={'reply-'+p.id}><small>{new Date(p.created_at).toLocaleString()} · {p.status}</small><p>{p.body}</p>{user&&<button onClick={()=>{const reason=window.prompt('Reason for reporting this reply');if(reason?.trim())run(async()=>{checked(await db.from('moderation_reports').insert({reporter_id:user.id,post_id:p.id,reason:reason.trim()}));M('Report submitted.')})}}>Report reply</button>}{staff&&<button onClick={()=>run(async()=>{checked(await db.from('forum_posts').update({status:p.status==='hidden'?'published':'hidden'}).eq('id',p.id).select('id').single());await loadPosts(t.id)})}>{p.status==='hidden'?'Restore':'Hide'}</button>}</article>)}{user&&profile&&t.status==='published'&&<form onSubmit={e=>{e.preventDefault();run(async()=>{checked(await db.from('forum_posts').insert({topic_id:t.id,author_id:user.id,body:reply.trim()}));R('');await loadPosts(t.id)})}}><label>Reply<textarea required maxLength={20000} value={reply} onChange={e=>R(e.target.value)}/></label><button disabled={busy}>Publish reply</button></form>}</div>}</article>)}</div></div></section>{user&&staff&&<ModerationReports key={user.id} db={db}/>}</>}{user&&view==='membership'&&<section id="membership"><h2>Your membership</h2><p>Signed in as {user.email}</p><form onSubmit={e=>{e.preventDefault();run(async()=>{const p=checked(await db.from('member_profiles').upsert({user_id:user.id,display_name:name.trim(),district_id:district||null},{onConflict:'user_id'}).select().single());PR(p);M('Profile saved.')})}}><label>Display name<input required minLength={2} maxLength={80} value={name} onChange={e=>N(e.target.value)}/></label><label>State<select value={state} onChange={e=>{ST(e.target.value);DI('')}}><option value="">Select state</option>{states.map(s=><option key={s.code} value={s.code}>{s.name}</option>)}</select></label><label>Congressional district<select value={district} onChange={e=>DI(e.target.value)}><option value="">Not selected</option>{districts.filter(d=>d.state_code===state).map(d=><option key={d.id} value={d.id}>{d.district_number===0?'At-large district':'District '+d.district_number}</option>)}</select></label><p><a href="https://www.house.gov/representatives/find-your-representative" target="_blank" rel="noopener noreferrer">Find My Congressional District ↗</a></p><small>District selection is private and self-reported. No street address required.</small><br/><button disabled={busy}>Save profile</button></form><button disabled={busy} onClick={()=>run(async()=>{checked(await db.auth.signOut());M('Signed out.')})}>Sign out</button><MembershipOptions key={user.id} db={db} userId={user.id} states={states} districts={districts} role={role}/></section>}<ParticipationCallout view={view}/></main>{((!user&&view!=='membership')||view==='home')&&<aside className={user?"membership-sidebar quote-sidebar":"membership-sidebar"} aria-label={view==='home'?"Home sidebar":"Join or sign in"}>{!user&&<><h2>Your voice belongs here</h2><p>Explore freely. Join when you are ready to participate.</p><MembershipAccess/></>}{view==='home'&&<QuoteSidebar/>}</aside>}</div></>}
