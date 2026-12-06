const invitations = {
  home: 'The people who will change who represents you live in your district. Help bring them together.',
  articles: 'Put the ideas you read here to work. Pick one to discuss with your neighbors.',
  article: 'Bring one idea from this article to your neighbors and ask what you could do together.',
  election: 'Ask your neighbors what they want from their representative and who in your community has earned enough trust to run.',
  community: 'Your district forum starts with people willing to ask the first question or answer one.',
  resources: 'An independent candidate needs people who know the rules and are willing to gather signatures. Share what you learn with your district.',
  mission: 'Help elect representatives who answer to the people in their districts. Start by finding neighbors willing to work toward that goal with you.',
  'house-strategy': 'Every independent House campaign starts in one district. Ask your neighbors who they would trust to represent them.',
  'senate-strategy': 'A statewide campaign takes volunteers in many districts. Invite your state forum to discuss who could run and what it would take to get them on the ballot.',
  pledges: 'Help make these commitments the standard in your district. Ask your neighbors what they would want a candidate to pledge.',
  membership: 'Your involvement gives your district’s forum a reason to exist. Introduce yourself and tell your neighbors what brought you here.',
};

export default function ParticipationCallout({view}) {
  const isSenate = view === 'senate-strategy';
  return (
    <aside className="civic-invitation" aria-label="Get involved">
      <h2>This can’t happen without you</h2>
      <p>{invitations[view]}</p>
      <p>
        <a className="civic-action" href={isSenate ? '/community#state-forums' : '/community#district-forums'}>
          {isSenate ? 'Start a conversation in your state' : 'Start a conversation in your district'}
        </a>
      </p>
      <p>Want to be an independent ambassador? Tell two people why you’d support an independent and invite them to join the conversation.</p>
    </aside>
  );
}
