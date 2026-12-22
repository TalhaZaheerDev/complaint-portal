import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  Typography,
  useTheme,
} from '@mui/material';
import { assignComplaint } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField } from '../common';

export default function AssignDialog({ open, complaint, staffList = [], onClose, onAssigned }) {
  const theme = useTheme();
  const notify = useNotify();
  const { tokens } = theme.palette;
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
        <DialogTitle id="assign-dialog-title" sx={{ fontWeight: 500, pb: 1 }}>
          {isReassign ? 'Reassign complaint' : 'Assign to staff'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Select an active staff member for{' '}
            <strong>#{complaint?.id} {complaint?.title}</strong>.
          </Typography>
          <FormField label="Staff member" htmlFor="assign-staff-select" required>
            <Select
              id="assign-staff-select"
              displayEmpty
              fullWidth
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              disabled={submitting || staffList.length === 0}
              renderValue={(selected) => {
                if (!selected) {
                  return <Box component="span" sx={{ color: tokens.textMuted }}>Select staff member</Box>;
                }
                return staffList.find((m) => m.id === selected)?.full_name || '';
              }}
            >
              {staffList.map((member) => (
                <MenuItem key={member.id} value={member.id}>
                  {member.full_name}
                </MenuItem>
              ))}
            </Select>
          </FormField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={onClose} variant="outlined" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!staffId || submitting}
            startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
          >
            {submitting ? 'Saving...' : isReassign ? 'Reassign' : 'Assign'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
