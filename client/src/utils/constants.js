export const ROLES = {
  RESIDENT: 'resident',
  STAFF: 'staff',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  resident: 'Resident',
  staff: 'Staff',
  admin: 'Admin',
};

export const ROLE_HOME_ROUTES = {
  resident: '/my-complaints',
  staff: '/assignments',
  admin: '/dashboard',
};

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

export const STATUS_LABELS = {
  pending: 'Pending',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const PRIORITY_SLA_LABELS = {
  urgent: '24h',
  high: '48h',
  medium: '5 days',
  low: '10 days',
};

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

// Matches the backend state machine in PATCH /complaints/:id/status
export const ALLOWED_STATUS_TRANSITIONS = {
  pending: [],
  assigned: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['in_progress'],
};

export const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@portal.test', password: 'Password123!' },
  { role: 'Staff 1', email: 'staff1@portal.test', password: 'Password123!' },
  { role: 'Staff 2', email: 'staff2@portal.test', password: 'Password123!' },
  { role: 'Resident 1', email: 'resident1@portal.test', password: 'Password123!' },
  { role: 'Resident 2', email: 'resident2@portal.test', password: 'Password123!' },
];

export const THEME_MODE_KEY = 'portal_theme_mode';

export const PAGE_TITLES = {
  '/my-complaints': 'My Complaints',
  '/complaints/new': 'New Complaint',
  '/assignments': 'My Assignments',
  '/dashboard': 'Dashboard',
  '/complaints': 'All Complaints',
};
