import IssueCard from './IssueCard';
import { STATUS_COLUMNS } from '../constants/enums';
import { getIssueStatus, getIssueId } from '../utils/models';

// splits the issues into the four status columns
const StatusColumns = ({ issues = [], usersById = {}, projectsById = {}, onCardClick }) => {
  return (
    <div className="issue-board">
      {STATUS_COLUMNS.map((col) => {
        // keep only the issues that match this column status
        const columnIssues = issues.filter((i) => getIssueStatus(i) === col.status);
        return (
          <section key={col.status} className={`board-column column-${col.status}`}>
            <header className="board-column-header">
              <div className="board-column-heading">
                <span className="board-dot" />
                <span className="board-column-title">{col.label}</span>
              </div>
              <span className="board-column-count">{columnIssues.length}</span>
            </header>
            <div className="board-column-body">
              {columnIssues.length === 0 ? (
                <span className="board-empty">No issues</span>
              ) : (
                columnIssues.map((issue) => (
                  <IssueCard
                    key={getIssueId(issue)}
                    issue={issue}
                    usersById={usersById}
                    projectsById={projectsById}
                    accent={col.color}
                    onClick={onCardClick}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default StatusColumns;
