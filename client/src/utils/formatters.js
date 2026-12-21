import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { PRIORITY_LABELS, ROLE_LABELS, STATUS_LABELS } from './constants';

dayjs.extend(relativeTime);

export function formatDate(value, format = 'MMM D, YYYY') {
  if (!value) return '—';
  return dayjs(value).format(format);
}

export function formatDateTime(value) {
  if (!value) return '—';
  return dayjs(value).format('MMM D, YYYY · h:mm A');
}

export function formatRelativeTime(value) {
  if (!value) return '—';
  return dayjs(value).fromNow();
}

export function formatDueLabel(dueAt, isOverdue, status) {
  if (!dueAt) return '—';
  if (status === 'resolved') return 'Completed';
  const rel = dayjs(dueAt).fromNow(true);
  return isOverdue ? `overdue by ${rel}` : `due in ${rel}`;
}

export function formatStatus(status) {
  return STATUS_LABELS[status] || status || 'Unknown';
}

export function formatPriority(priority) {
  return PRIORITY_LABELS[priority] || priority || 'Unknown';
}

export function formatRole(role) {
  return ROLE_LABELS[role] || role || 'User';
}

export function getInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
