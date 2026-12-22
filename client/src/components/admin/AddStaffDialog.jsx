import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { createStaff } from '../../api/users';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField } from '../common';

const INITIAL_FORM = {
  full_name: '',
  email: '',
  phone: '',
  password: '',
};

export default function AddStaffDialog({ open, onClose, onCreated }) {
  const notify = useNotify();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(INITIAL_FORM);
      setErrors({});
      setApiError('');
    }
  }, [open]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = 'Full name is required.';
    if (!form.email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await createStaff({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      notify.success(`Added staff member ${data?.user?.full_name || ''}.`);
      onCreated?.(data?.user);
      onClose();
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to add staff member.');
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="add-staff-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="add-staff-dialog-title" sx={{ fontWeight: 500, pb: 1 }}>
          Add staff
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <FormField label="Full name" htmlFor="staff-full-name" required>
              <TextField
                id="staff-full-name"
                name="full_name"
                fullWidth
                autoFocus
                placeholder="Enter full name"
                value={form.full_name}
                onChange={handleChange('full_name')}
                error={Boolean(errors.full_name)}
                helperText={errors.full_name}
                disabled={submitting}
              />
            </FormField>

            <FormField label="Email address" htmlFor="staff-email" required>
              <TextField
                id="staff-email"
                name="email"
                type="email"
                fullWidth
                placeholder="name@portal.test"
                value={form.email}
                onChange={handleChange('email')}
                error={Boolean(errors.email)}
                helperText={errors.email}
                disabled={submitting}
              />
            </FormField>

            <FormField label="Phone (optional)" htmlFor="staff-phone">
              <TextField
                id="staff-phone"
                name="phone"
                fullWidth
                placeholder="03XX-XXXXXXX"
                value={form.phone}
                onChange={handleChange('phone')}
                disabled={submitting}
              />
            </FormField>

            <FormField label="Password" htmlFor="staff-password" required>
              <TextField
                id="staff-password"
                name="password"
                type="password"
                fullWidth
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange('password')}
                error={Boolean(errors.password)}
                helperText={errors.password || 'Minimum 8 characters'}
                disabled={submitting}
              />
            </FormField>

            {apiError && <Alert severity="error">{apiError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
          >
            {submitting ? 'Adding...' : 'Add staff'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
