import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';

const reportFields = 'id,reason,created_at,source,urgent,reviewed_at,topic:forum_topics(id,title,body,status,forum:forums(title,slug)),post:forum_posts(id,body,status,topic:forum_topics(id,title,forum:forums(title,slug)))';

export default function ModerationReports({db}) {
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);
  const [reviewing, setReviewing] = useState(null);
  const [alertTarget, setAlertTarget] = useState(null);

  useEffect(() => {
    setAlertTarget(document.getElementById('moderation-urgent-alert'));
  }, []);

  useEffect(() => {
    let active = true;
    let pending = false;

    async function loadReports() {
      if (pending) return;
      pending = true;
      try {
        const {data, error} = await db.from('moderation_reports')
          .select(reportFields)
          .order('reviewed_at', {ascending: true, nullsFirst: true})
          .order('urgent', {ascending: false})
          .order('created_at', {ascending: false})
          .limit(100);
        if (error) throw error;
        if (active) {
          setReports(data);
          setError('');
        }
      } catch (error) {
        if (active) setError(error.message || 'Could not load reports.');
      } finally {
        pending = false;
        if (active) setLoading(false);
      }
    }

    loadReports();
    const timer = setInterval(loadReports, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [db, refreshCount]);

  async function markReviewed(reportId) {
    setReviewing(reportId);
    try {
      const {error} = await db.from('moderation_reports')
        .update({reviewed_at: new Date().toISOString()})
        .eq('id', reportId)
        .select('id')
        .single();
      if (error) throw error;
      setRefreshCount(count => count + 1);
    } catch (error) {
      setError(error.message || 'Could not mark the report reviewed.');
    } finally {
      setReviewing(null);
    }
  }

  const urgentReports = reports.filter(report => report.urgent && !report.reviewed_at);

  return (
    <section aria-labelledby="moderation-reports-title" id="moderation-reports">
      <h2 id="moderation-reports-title">Moderation reports</h2>
      {alertTarget && urgentReports.length > 0 && createPortal(
        <p className="notice"><strong><a href={'#moderation-report-' + urgentReports[0].id}>
          {urgentReports.length === 1 ? '1 urgent report needs review' : urgentReports.length + ' urgent reports need review'}
        </a></strong></p>,
        alertTarget
      )}
      <button type="button" disabled={loading} onClick={() => setRefreshCount(count => count + 1)}>
        Refresh reports
      </button>
      {loading && <p role="status">Loading reports…</p>}
      {error && <p role="alert">{error}</p>}
      {!reports.length && !loading && !error && <p>No reports submitted.</p>}
      {reports.map(report => {
        const discussion = report.topic ?? report.post?.topic;
        const content = report.topic ?? report.post;
        const forum = discussion?.forum;
        const params = forum && new URLSearchParams({forum: forum.slug, topic: discussion.id});
        if (params && report.post) params.set('reply', report.post.id);

        return (
          <article key={report.id} id={'moderation-report-' + report.id}>
            <h3>{discussion?.title ?? 'Reported content'}</h3>
            <p>{forum?.title} · {report.post ? 'Reply' : 'Discussion'} · {content?.status ?? 'Unavailable'}</p>
            {report.source === 'automatic' && (
              <p><strong>{report.urgent ? 'Urgent automated flag' : 'Automated flag'}</strong>
                {report.reviewed_at && ' · Reviewed'}</p>
            )}
            <p><strong>Report reason:</strong> {report.reason}</p>
            {content && <blockquote>{content.body}</blockquote>}
            <time dateTime={report.created_at}>{new Date(report.created_at).toLocaleString()}</time>
            {params && <p><a href={'/community?' + params}>Open {report.post ? 'reply' : 'discussion'} in forum</a></p>}
            {report.source === 'automatic' && !report.reviewed_at && (
              <button type="button" disabled={reviewing !== null} onClick={() => markReviewed(report.id)}>
                Mark reviewed
              </button>
            )}
          </article>
        );
      })}
    </section>
  );
}
