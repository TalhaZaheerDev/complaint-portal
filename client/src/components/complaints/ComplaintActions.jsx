import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

/**
 * Placeholder actions panel for staff/admin status transitions & assignment.
 * Renders nothing for residents.
 * TODO (Part 3): Implement assign staff dropdown (admin) and status transitions
 * (assigned -> in_progress -> resolved with required note, reopen) for staff/admin.
 */
export default function ComplaintActions({ complaint: _complaint, onUpdated: _onUpdated }) {
  const { user } = useAuth();

  if (!user || user.role === ROLES.RESIDENT) {
    return null;
  }

  return null;
}
