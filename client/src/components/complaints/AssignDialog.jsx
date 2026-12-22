import { useEffect, useState } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import { assignComplaint } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';

export default function AssignDialog({ open, complaint, staffList = [], onClose, onAssigned }) {
  const notify = useNotify();
  const [staffId, setStaffId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setStaffId(complaint?.assigned_to || '');
    }
  }, [open, complaint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!complaint || !staffId) return;

    setSubmitting(true);
    try {
      const data = await assignComplaint(complaint.id, Number(staffId));
      const assigneeName = data?.complaint?.assigned_name || 'staff member';
      notify.success(`Complaint #${complaint.id} assigned to ${assigneeName}.`);
      onAssigned?.(data?.complaint);
      onClose();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to assign complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  const isReassign = Boolean(complaint?.assigned_to);

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="assign-dialog-title"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle id="assign-dialog-title" sx={{ fontWeight: 700 }}>
          {isReassign ? 'Reassign complaint' : 'Assign to staff'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select a staff member to handle{' '}
            <strong>#{complaint?.id} {complaint?.title}</strong>.
          </Typography>
          <FormControl fullWidth required>
            <InputLabel id="assign-staff-label" htmlFor="assign-staff-select">
              Staff member
            </InputLabel>
            <Select
              id="assign-staff-select"
              labelId="assign-staff-label"
              label="Staff member"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              disabled={submitting || staffList.length === 0}
            >
              {staffList.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  {member.full_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!staffId || submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {submitting ? 'Saving...' : isReassign ? 'Reassign' : 'Assign'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
