import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { getMeta } from '../../api/meta';
import { updateComplaintStatus } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { ALLOWED_STATUS_TRANSITIONS, ROLES } from '../../utils/constants';
import AssignDialog from './AssignDialog';
import StatusActionDialog from './StatusActionDialog';

export default function ComplaintActions({ complaint, onUpdated }) {
  const { user } = useAuth();
  const notify = useNotify();

  const [staffList, setStaffList] = useState([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusDialog, setStatusDialog] = useState({ open: false, targetStatus: null });
  const [starting, setStarting] = useState(false);

  const isAdmin = user?.role === ROLES.ADMIN;
  const isAssignedStaff =
    user?.role === ROLES.STAFF && Number(complaint?.assigned_to) === Number(user?.id);
  const canUpdateStatus = isAdmin || isAssignedStaff;
  const canAssign = isAdmin && complaint?.status !== 'resolved';

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    getMeta()
      .then((data) => {
        if (active) setStaffList(data.staff || []);
      })
      .catch((err) => {
        if (active) notify.error(getErrorMessage(err, 'Failed to load staff list.'));
      });
    return () => {
      active = false;
    };
  }, [isAdmin, notify]);

  if (!user || user.role === ROLES.RESIDENT || !complaint) {
    return null;
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[complaint.status] || [];
  const canStartWork = canUpdateStatus && complaint.status === 'assigned' && allowedNext.includes('in_progress');
  const canResolve = canUpdateStatus && complaint.status === 'in_progress' && allowedNext.includes('resolved');
  const canReopen = canUpdateStatus && complaint.status === 'resolved' && allowedNext.includes('in_progress');

  if (!canAssign && !canStartWork && !canResolve && !canReopen) {
    return null;
  }

  const handleStartWork = async () => {
    setStarting(true);
    try {
      await updateComplaintStatus(complaint.id, { status: 'in_progress' });
      notify.success(`Work started on #${complaint.id}.`);
      onUpdated?.();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to start work.'));
    } finally {
      setStarting(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="overline" display="block" sx={{ mb: 1.5 }}>
            Actions
          </Typography>

          <Stack spacing={1.25}>
            {canAssign && (
              <Button
                variant="contained"
                color={complaint.assigned_to ? 'secondary' : 'primary'}
                fullWidth
                onClick={() => setAssignOpen(true)}
                disabled={starting}
              >
                {complaint.assigned_to ? 'Reassign' : 'Assign to staff'}
              </Button>
            )}

            {canStartWork && (
              <Button
                variant="contained"
                color="secondary"
                fullWidth
                onClick={handleStartWork}
                disabled={starting}
                startIcon={starting ? <CircularProgress size={14} color="inherit" /> : null}
              >
                {starting ? 'Starting...' : 'Start work'}
              </Button>
            )}

            {canResolve && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={() => setStatusDialog({ open: true, targetStatus: 'resolved' })}
              >
                Mark as resolved
              </Button>
            )}

            {canReopen && (
              <Button
                variant="contained"
                color="secondary"
                fullWidth
                onClick={() => setStatusDialog({ open: true, targetStatus: 'in_progress' })}
              >
                Reopen complaint
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      <AssignDialog
        open={assignOpen}
        complaint={complaint}
        staffList={staffList}
        onClose={() => setAssignOpen(false)}
        onAssigned={onUpdated}
      />

      <StatusActionDialog
        open={statusDialog.open}
        complaint={complaint}
        targetStatus={statusDialog.targetStatus}
        onClose={() => setStatusDialog({ open: false, targetStatus: null })}
        onUpdated={onUpdated}
      />
    </>
  );
}
