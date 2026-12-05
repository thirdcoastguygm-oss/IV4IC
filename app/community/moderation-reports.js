import {useEffect, useState} from 'react';

export default function ModerationReports({db}) {
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    async function loadReports() {
      try {
        const {data, error} = await db.from('moderation_reports')
          .select('id,reason,created_at,topic:forum_topics(title,body,status,forum:forums(title),id),post:forum_posts(body,status,topic:forum_topics(title,forum:forums(title)))')
          .order('created_at', {ascending: false})
          .limit(100);

        if (error) throw error;
        if (active) setReports(data);
      } catch (error) {
        if (active) setError(error.message || 'Could not load reports.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReports();
    return () => { active = false; };
  }, [db, refreshCount]);

  return (
    <section aria-labelledby="moderation-reports-title">
      <h2 id="moderation-reports-title">Moderation reports</h2>
      <button type="button" disabled={loading} onClick={() => setRefreshCount(count => count + 1)}>
        Refresh reports
      </button>
      {loading && <p role="status">Loading reports…</p>}
      {error && <p role="alert">{error}</p>}
      {reports?.length === 0 && !loading && !error && <p>No reports submitted.</p>}
      {reports?.map(report => {
        const discussion = report.topic ?? report.post?.topic;
        const content = report.topic ?? report.post;

        return (
          <article key={report.id}>
            <h3>{discussion?.title ?? 'Reported content'}</h3>
            <p>{discussion?.forum?.title} · {report.post ? 'Reply' : 'Discussion'} · {content?.status ?? 'Unavailable'}</p>
            <p><strong>Report reason:</strong> {report.reason}</p>
            {content && <blockquote>{content.body}</blockquote>}
            <time dateTime={report.created_at}>{new Date(report.created_at).toLocaleString()}</time>
          </article>
        );
      })}
    </section>
  );
}
