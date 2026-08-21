// backend stores these as plain strings, not the old integer codes

export const STATUS = Object.freeze({
  TODO: 'TODO',
  DEVELOPMENT: 'DEVELOPMENT',
  TESTING: 'TESTING',
  COMPLETED: 'COMPLETED',
});

export const STATUS_LABELS = Object.freeze({
  TODO: 'To-Do',
  DEVELOPMENT: 'Development',
  TESTING: 'Testing',
  COMPLETED: 'Completed',
});

export const STATUS_OPTIONS = [
  { value: 'TODO', label: 'To-Do' },
  { value: 'DEVELOPMENT', label: 'Development' },
  { value: 'TESTING', label: 'Testing' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const PRIORITY = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
});

export const PRIORITY_LABELS = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
});

export const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'LOW' },
  { value: 'MEDIUM', label: 'MEDIUM' },
  { value: 'HIGH', label: 'HIGH' },
];

export const PRIORITY_COLORS = Object.freeze({
  LOW: '#2e7d32',
  MEDIUM: '#ed6c02',
  HIGH: '#d32f2f',
});

export const TYPE = Object.freeze({
  BUG: 'BUG',
  FEATURE: 'FEATURE',
  ENHANCEMENT: 'ENHANCEMENT',
  REFACTOR: 'REFACTOR',
  HOTFIX: 'HOTFIX',
  DOCUMENTATION: 'DOCUMENTATION',
  TECH_DEBT: 'TECH_DEBT',
  TASK: 'TASK',
  STORY: 'STORY',
  EPIC: 'EPIC',
  SUBTASK: 'SUBTASK',
  SPIKE: 'SPIKE',
});

export const TYPE_OPTIONS = Object.values(TYPE).map((v) => ({ value: v, label: v }));

export const TYPE_LABELS = Object.fromEntries(
  Object.values(TYPE).map((v) => [v, v]),
);

// user roles
export const ROLES = Object.freeze({
  OWNER: 'PROJECT_OWNER',
  ASSIGNEE: 'ASSIGNEE',
});

export const ROLE_OPTIONS = [
  { value: ROLES.OWNER, label: 'Project Owner' },
  { value: ROLES.ASSIGNEE, label: 'Assignee' },
];

// the four columns we show on the board
export const STATUS_COLUMNS = [
  { status: 'TODO', label: 'To-Do', color: '#ef4444' },
  { status: 'DEVELOPMENT', label: 'Development', color: '#f59e0b' },
  { status: 'TESTING', label: 'Testing', color: '#3b82f6' },
  { status: 'COMPLETED', label: 'Completed', color: '#22c55e' },
];
