const districtForum = '/community#district-forums';
const stateForum = '/community#state-forums';

const invitations = {
  'independent-voters': {
    prompt: 'Start with a question in your district forum: who would you trust to represent your community in Congress?',
    action: 'Find your district forum',
    href: districtForum,
  },
  home: {
    prompt: 'An independent campaign can start with one conversation. Ask your neighbors what they would want from someone who represents your district.',
    action: 'Find your district forum',
    href: districtForum,
  },
  articles: {
    prompt: 'Pick one idea from an article and ask a neighbor how it could work in your district.',
    action: 'Bring an idea to your district forum',
    href: districtForum,
  },
  article: {
    prompt: 'Share one point from this article and ask your neighbors what it would mean for your district.',
    action: 'Discuss this article in your district forum',
    href: districtForum,
  },
  election: {
    prompt: 'Ask your neighbors what they want from their representative and who in your community has earned enough trust to run.',
    action: 'Start a conversation in your district',
    href: districtForum,
  },
  community: {
    prompt: 'Choose your district and post one question about what you want from your next representative.',
    action: 'Choose a forum',
    href: '#district-forums',
  },
  resources: {
    prompt: 'Find the official petition form and signature minimum for the office you’re working on. Ask two people to help plan a signature drive.',
    action: 'Find your state’s petition requirements',
    href: '#ballot-state',
  },
  'state-resources': {
    prompt: 'Decide who will check the official form and who will recruit signature gatherers. Start by sharing what you learned in your state forum.',
    action: 'Find your state forum',
    href: stateForum,
  },
  mission: {
    prompt: 'Be an ambassador for independent candidates. Tell one person why you want more choices for Congress and invite them to join a local discussion.',
    action: 'Find your district forum',
    href: districtForum,
  },
  'house-strategy': {
    prompt: 'Ask your neighbors who they would trust to represent your district. Then look up what it would take to get that person on the ballot.',
    action: 'Look up your state’s ballot-access guide',
    href: '/resources#ballot-state',
  },
  'senate-strategy': {
    prompt: 'Invite volunteers from different districts to discuss who could run statewide and how to divide the work of getting them on the ballot.',
    action: 'Find your state forum',
    href: stateForum,
  },
  pledges: {
    prompt: 'Share the candidate pledge with your neighbors. Ask which commitment they’d want a congressional candidate to make publicly.',
    action: 'Discuss the pledges in your district',
    href: districtForum,
  },
  candidates: {
    prompt: 'Ask candidates in your district how they would put the pledge into practice.',
    action: 'Find your district forum',
    href: districtForum,
  },
  media: {
    prompt: 'Share one item and ask what people in your district want from their next representative.',
    action: 'Find your district forum',
    href: districtForum,
  },
  membership: {
    prompt: 'Once you’re signed in, introduce yourself in your district forum and tell your neighbors what brought you here.',
    action: 'Find your district forum',
    href: districtForum,
  },
};

export default function ParticipationCallout({ view, prompt, compact = false }) {
  const invitation = invitations[view];
  return (
    <aside className={compact ? 'civic-invitation civic-invitation-compact' : 'civic-invitation'} aria-label="Get involved">
      {!compact && <h2>This can’t happen without you</h2>}
      <p>We can’t expect a different kind of representation if we keep handing Congress back and forth between the same two parties. Electing independents is possible, and it takes people like you to make it happen.</p>
      <p>{prompt || invitation.prompt}</p>
      <p><a className="civic-action" href={invitation.href}>{invitation.action}</a></p>
    </aside>
  );
}
