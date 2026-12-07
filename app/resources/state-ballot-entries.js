export default function StateBallotEntries({ records, stateName, filingGuide, heading: Heading = 'h3' }) {
  return records.map(record => {
    const researchDate = new Intl.DateTimeFormat('en-US', {timeZone: 'UTC'}).format(new Date(record.verified_at));
    const prefix = stateName + '. ';
    const entry = record.requirements.startsWith(prefix) ? record.requirements.slice(prefix.length) : record.requirements;
    const [cycleNote, signatureGuide, details] = entry.split('\n\n');
    return (
      <article key={record.id}>
        <Heading>{record.office} · {record.election_year}</Heading>
        <p><small>Best info available at the date of research {researchDate}</small></p>
        {signatureGuide ? (
          <>
            <p>{cycleNote}</p>
            <p><strong>How many signatures do I need?</strong> {signatureGuide}</p>
            <p><a href={record.source_url}>Source for this signature rule</a></p>
            <p><a href={filingGuide}>{stateName} filing guidelines for dates and deadlines</a></p>
            {details && <details><summary>More about filing</summary><p>{details}</p></details>}
          </>
        ) : (
          <>
            <p>{entry}</p>
            <p><a href={record.source_url}>Source for this {record.election_year} entry</a></p>
          </>
        )}
      </article>
    );
  });
}
