export default function SiteBrand({ showTagline = false }) {
  return (
    <div className="site-brand">
      <a className="site-brand-mark" href="/" aria-label="IV4IC home">
        <img src="/images/iv4ic-logo.webp" alt="" width="438" height="438" />
      </a>
      <div>
        <h1>IV4IC — The After Party</h1>
        {showTagline && <p>Independent Voters for Independent Candidates</p>}
      </div>
    </div>
  );
}
