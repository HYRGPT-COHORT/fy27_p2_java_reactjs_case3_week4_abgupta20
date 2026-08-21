import {
  getIssueId,
  getIssueSummary,
  getIssueDescription,
  getIssuePriority,
  getIssueCreatedDate,
  getIssueAssigneeId,
  getIssueProjectId,
  getProjectName,
  getProfileImage,
  getUserName,
  formatDate,
} from '../utils/models';
import { PRIORITY_LABELS, PRIORITY_COLORS } from '../constants/enums';

// one issue card on the board
const IssueCard = ({ issue, usersById = {}, projectsById = {}, accent, onClick }) => {
  // pull out the bits we need to show on the card
  const priority = getIssuePriority(issue);
  const assignee = usersById[getIssueAssigneeId(issue)];
  const projectName = getProjectName(projectsById[getIssueProjectId(issue)]);
  const assigneeImg = assignee ? getProfileImage(assignee) : null;
  const assigneeName = assignee ? getUserName(assignee) : '';

  return (
    <div
      className="issue-card"
      onClick={() => onClick?.(issue)}
      style={accent ? { borderLeftColor: accent } : undefined}
    >
      <div className="issue-card-top">
        <span className="issue-card-id">ID: {getIssueId(issue) ?? '—'}</span>
        {projectName && (
          <span className="issue-card-project" title={projectName}>
            {projectName}
          </span>
        )}
      </div>

      <div className="issue-card-title-row">
        <span className="issue-card-title" title={getIssueSummary(issue)}>
          {getIssueSummary(issue)}
        </span>
        <span
          className={`priority-chip priority-${priority || 'LOW'}`}
          style={PRIORITY_COLORS[priority] ? { background: PRIORITY_COLORS[priority] } : undefined}
        >
          {PRIORITY_LABELS[priority] || 'LOW'}
        </span>
      </div>

      <p className="issue-card-desc">{getIssueDescription(issue) || 'No description'}</p>

      <div className="issue-card-footer">
        <span className="issue-card-date">{formatDate(getIssueCreatedDate(issue))}</span>
        {assignee && (
          <div className="issue-card-assignee">
            <span>{assigneeName}</span>
            {assigneeImg ? (
              <img className="avatar" src={assigneeImg} alt={assigneeName} />
            ) : (
              <span className="avatar">{assigneeName?.[0]}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IssueCard;
