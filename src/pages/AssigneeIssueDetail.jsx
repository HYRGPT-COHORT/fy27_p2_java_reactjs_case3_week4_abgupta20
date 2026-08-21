import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import AssigneeSidebar from '../components/AssigneeSidebar';
import { issueService } from '../api/issueService';
import {
  getIssueSummary,
  getIssueDescription,
  getIssueStatus,
  getIssuePriority,
  getIssueType,
  getIssueStoryPoint,
  getIssueSprint,
  getIssueTags,
} from '../utils/models';
import {
  STATUS_OPTIONS,
  PRIORITY_LABELS,
  TYPE_LABELS,
} from '../constants/enums';

const GOLD = '#0d9488';

// small helper that shows a label and a value in a row
const DetailRow = ({ label, children }) => (
  <div className="dashboard-meta" style={{ marginBottom: 10, gap: 8 }}>
    <span className="text-muted" style={{ minWidth: 96 }}>{label}:</span>
    <span style={{ fontWeight: 600, fontSize: 14 }}>{children}</span>
  </div>
);

// details page where the assignee can update the status
const AssigneeIssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [status, setStatus] = useState('');
  const [initialStatus, setInitialStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // load the issue and remember what status it started on
  useEffect(() => {
    setLoading(true);
    issueService
      .getIssue(id)
      .then((data) => {
        setIssue(data);
        const s = String(getIssueStatus(data));
        setStatus(s);
        setInitialStatus(s);
      })
      .catch(() => setIssue(null))
      .finally(() => setLoading(false));
  }, [id]);

  // true only when the user picked a different status
  const statusChanged = status !== initialStatus;

  // save the new status back to the server
  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await issueService.updateIssue(id, { ...issue, status });
      setInitialStatus(status);
      setMessage({ type: 'success', text: 'Status updated successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Could not update status.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout sidebar={<AssigneeSidebar />} title="Issue Details">
      {loading ? (
        <div className="loading-center">Loading…</div>
      ) : !issue ? (
        <p className="text-muted">Issue not found.</p>
      ) : (
        <div className="panel" style={{ maxWidth: 940, margin: '0 auto', padding: 0, overflow: 'hidden' }}>
          {/* Breadcrumb */}
          <div style={{ padding: '20px 32px 0' }}>
            <nav style={{ fontSize: 13 }}>
              <span
                className="link"
                onClick={() => navigate('/assignee')}
              >
                Issue Dashboard
              </span>
              <span className="text-muted"> / Issue Details</span>
            </nav>
          </div>

          <div
            style={{
              background: '#f7f8fa',
              padding: '16px 32px',
              marginTop: 12,
              borderTop: '1px solid #eceef3',
              borderBottom: '1px solid #eceef3',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: GOLD }}>
              {getIssueSummary(issue)}
            </h2>
          </div>

          <div style={{ padding: 32 }}>
            {message && (
              <div className={`alert alert-${message.type === 'success' ? 'success' : 'error'}`}>
                {message.text}
              </div>
            )}

            {/* Description + status dropdown */}
            <div className="form-row" style={{ alignItems: 'flex-start' }}>
              <div style={{ flex: 2 }}>
                <div style={{ color: GOLD, fontWeight: 700, marginBottom: 4 }}>Description :</div>
                <p className="text-muted" style={{ margin: 0 }}>
                  {getIssueDescription(issue) || '—'}
                </p>
              </div>
              <div className="form-field" style={{ flex: 1 }}>
                <label className="form-label" htmlFor="aid-status">Status</label>
                <select
                  id="aid-status"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={String(s.value)}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Details */}
            <h3 style={{ fontSize: 18, fontWeight: 700, margin: '32px 0 16px' }}>Details</h3>
            <div className="form-row" style={{ alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <DetailRow label="Type">{TYPE_LABELS[getIssueType(issue)]}</DetailRow>
                <DetailRow label="Tags">
                  {getIssueTags(issue).length ? (
                    <span className="detail-chips" style={{ margin: 0 }}>
                      {getIssueTags(issue).map((t) => (
                        <span key={t} className="chip chip-tag">{t}</span>
                      ))}
                    </span>
                  ) : (
                    '—'
                  )}
                </DetailRow>
                <DetailRow label="Story Points">{getIssueStoryPoint(issue) || '—'}</DetailRow>
              </div>
              <div style={{ flex: 1 }}>
                <DetailRow label="Sprint">{getIssueSprint(issue) || '—'}</DetailRow>
                <DetailRow label="Priority">{PRIORITY_LABELS[getIssuePriority(issue)]}</DetailRow>
              </div>
            </div>

            {/* Save Updates */}
            <div className="form-actions center" style={{ marginTop: 32 }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!statusChanged || saving}
                onClick={handleSave}
              >
                {saving ? 'Saving…' : 'Save Updates'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default AssigneeIssueDetail;
