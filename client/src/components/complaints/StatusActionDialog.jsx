import { useEffect, useState } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { updateComplaintStatus } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField } from '../common';

const MIN_RESOLUTION_NOTE = 10;

const DIALOG_COPY = {
  resolved: {
    title: 'Mark complaint as resolved',
    description:
      'Add a clear resolution note explaining what was fixed. It appears highlighted in the comments thread.',
    noteLabel: 'Resolution note',
    notePlaceholder: 'Replaced the damaged valve and tested for leaks',
    confirmLabel: 'Mark as resolved',
    required: true,
    successMsg: (id) => `Complaint #${id} marked as resolved.`,
  },
  in_progress: {
    title: 'Reopen complaint',
    description:
      'Reopening moves this complaint back to In Progress. Optionally explain why it is being reopened.',
    noteLabel: 'Note (optional)',
    notePlaceholder: 'Issue reappeared after 24 hours',
    confirmLabel: 'Reopen',
    required: false,
    successMsg: (id) => `Complaint #${id} reopened.`,
  },
};

export default function StatusActionDialog({
  open,
  complaint,
  targetStatus,
  onClose,
  onUpdated,
}) {
  const notify = useNotify();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setNote('');
      setError('');
    }
  }, [open]);

  const copy = DIALOG_COPY[targetStatus] || DIALOG_COPY.resolved;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!complaint || !targetStatus) return;

    const trimmed = note.trim();
    if (copy.required && trimmed.length < MIN_RESOLUTION_NOTE) {
      setError(`Resolution note must be at least ${MIN_RESOLUTION_NOTE} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const data = await updateComplaintStatus(complaint.id, {
        status: targetStatus,
        note: trimmed || undefined,
      });
      notify.success(copy.successMsg(complaint.id));
      onUpdated?.(data?.complaint);
      onClose();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to update complaint status.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="status-action-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="status-action-dialog-title" sx={{ fontWeight: 500, pb: 1 }}>
          {copy.title}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {copy.description}
          </Typography>
          <FormField
            label={copy.noteLabel}
            htmlFor="status-action-note"
            required={copy.required}
          >
            <TextField
              id="status-action-note"
              placeholder={copy.notePlaceholder}
              multiline
              minRows={3}
              maxRows={6}
              fullWidth
              autoFocus
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError('');
              }}
              error={Boolean(error)}
              helperText={
                error ||
                (copy.required
                  ? `Minimum ${MIN_RESOLUTION_NOTE} characters (${note.trim().length}/${MIN_RESOLUTION_NOTE})`
                  : 'Optional')
              }
              disabled={submitting}
            />
          </FormField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={onClose} variant="outlined" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
          >
            {submitting ? 'Saving...' : copy.confirmLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
