import { ROLES } from '../constants/enums';

// tiny getters so the ui doesn't break if the backend renames a field

export const getUserId = (u) => u?.id ?? u?.userId ?? u?._id;
export const getUserName = (u) => u?.name ?? u?.fullName ?? u?.username ?? '';
export const getUsername = (u) => u?.username ?? u?.userName ?? u?.email ?? '';
export const getUserEmail = (u) => u?.email ?? '';
export const getProfileImage = (u) =>
  u?.profileImage ?? u?.profileImageUrl ?? u?.profile ?? u?.image ?? u?.avatar ?? '';

export const getUserRole = (u) => String(u?.role ?? u?.userRole ?? '').toUpperCase();

export const isOwner = (u) => {
  const role = getUserRole(u);
  return role === ROLES.OWNER || role.includes('OWNER');
};

export const isAssignee = (u) => {
  const role = getUserRole(u);
  return role === ROLES.ASSIGNEE || role.includes('ASSIGNEE');
};

// issue getters
export const getIssueId = (i) => i?.id ?? i?.issueId ?? i?._id;
export const getIssueSummary = (i) => i?.summary ?? i?.title ?? '';
export const getIssueDescription = (i) => i?.description ?? '';
export const getIssueStatus = (i) => i?.status ?? 'TODO';
export const getIssuePriority = (i) => i?.priority ?? 'LOW';
export const getIssueType = (i) => i?.type ?? 'TASK';
export const getIssueAssigneeId = (i) => i?.assignee ?? i?.assigneeId ?? i?.userId;
export const getIssueProjectId = (i) => i?.project ?? i?.projectId;
export const getIssueCreatedBy = (i) => i?.createdBy ?? i?.ownerId ?? i?.createdById;
export const getIssueCreatedDate = (i) =>
  i?.createdOn ?? i?.createdDate ?? i?.creationDate ?? i?.createdAt ?? i?.created ?? '';
export const getIssueUpdatedDate = (i) =>
  i?.lastUpdated ?? i?.updatedOn ?? i?.updatedDate ?? i?.updatedAt ?? '';
export const getIssueStoryPoint = (i) => i?.storyPoint ?? i?.storyPoints ?? '';
export const getIssueSprint = (i) => i?.sprint ?? '';
export const getIssueTags = (i) => {
  const t = i?.tags;
  if (Array.isArray(t)) return t;
  if (typeof t === 'string') return t.split(',').map((x) => x.trim()).filter(Boolean);
  return [];
};

// project getters
export const getProjectId = (p) => p?.id ?? p?.projectId ?? p?._id;
export const getProjectName = (p) => p?.name ?? p?.projectName ?? '';
export const getProjectOwnerId = (p) =>
  p?.projectOwner ?? p?.ownerId ?? p?.projectOwnerId ?? p?.owner?.id;
export const getProjectStartDate = (p) => p?.startDate ?? p?.start ?? '';
export const getProjectEndDate = (p) => p?.endDate ?? p?.end ?? '';

export const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString();
};
