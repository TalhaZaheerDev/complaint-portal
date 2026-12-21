import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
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

  const hasAnyAction = canAssign || canStartWork || canResolve || canReopen;

  if (!hasAnyAction) {
    return null;
  }

  const handleStartWork = async () => {
    setStarting(true);
    try {
      await updateComplaintStatus(complaint.id, { status: 'in_progress' });
      notify.success(`Work started on complaint #${complaint.id}.`);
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
        <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
            <TuneRoundedIcon color="primary" fontSize="small" />
            <Typography variant="h6">Actions</Typography>
          </Stack>

          <Stack spacing={1.5}>
            {canAssign && (
              <Button
                variant={complaint.assigned_to ? 'outlined' : 'contained'}
                fullWidth
                startIcon={<PersonAddAlt1RoundedIcon />}
                onClick={() => setAssignOpen(true)}
                disabled={starting}
              >
                {complaint.assigned_to ? 'Reassign' : 'Assign to staff'}
              </Button>
            )}

            {canStartWork && (
              <Button
                variant="contained"
                color="primary"
                fullWidth
                startIcon={
                  starting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <PlayArrowRoundedIcon />
                  )
                }
                onClick={handleStartWork}
                disabled={starting}
              >
                {starting ? 'Starting...' : 'Start work'}
              </Button>
            )}

            {canResolve && (
              <Button
                variant="contained"
                color="success"
                fullWidth
                startIcon={<CheckCircleOutlineRoundedIcon />}
                onClick={() => setStatusDialog({ open: true, targetStatus: 'resolved' })}
              >
                Mark as resolved
              </Button>
            )}

            {canReopen && (
              <Button
                variant="outlined"
                color="warning"
                fullWidth
                startIcon={<ReplayRoundedIcon />}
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
