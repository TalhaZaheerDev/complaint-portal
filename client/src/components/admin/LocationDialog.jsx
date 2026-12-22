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
import { createLocation, updateLocation } from '../../api/settings';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField } from '../common';

export default function LocationDialog({ open, location, onClose, onSaved }) {
  const notify = useNotify();
  const isEdit = Boolean(location);

  const [building, setBuilding] = useState('');
  const [area, setArea] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setBuilding(location?.building || '');
      setArea(location?.area || '');
      setErrors({});
      setApiError('');
    }
  }, [open, location]);

  const validate = () => {
    const next = {};
    if (!building.trim()) next.building = 'Building is required.';
    if (!area.trim()) next.area = 'Area is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = { building: building.trim(), area: area.trim() };
      if (isEdit) {
        await updateLocation(location.id, payload);
        notify.success('Location updated.');
      } else {
        await createLocation(payload);
        notify.success('Location added.');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setApiError(getErrorMessage(err, 'Failed to save location.'));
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
      aria-labelledby="location-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="location-dialog-title" sx={{ fontWeight: 500, pb: 1 }}>
          {isEdit ? 'Rename location' : 'Add location'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <FormField label="Building" htmlFor="loc-building" required>
              <TextField
                id="loc-building"
                placeholder="e.g. Block A"
                fullWidth
                autoFocus
                value={building}
                onChange={(e) => {
                  setBuilding(e.target.value);
                  if (errors.building) setErrors((prev) => ({ ...prev, building: '' }));
                  if (apiError) setApiError('');
                }}
                error={Boolean(errors.building)}
                helperText={errors.building}
                disabled={submitting}
              />
            </FormField>

            <FormField label="Area" htmlFor="loc-area" required>
              <TextField
                id="loc-area"
                placeholder="e.g. Lobby, Floor 2"
                fullWidth
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  if (errors.area) setErrors((prev) => ({ ...prev, area: '' }));
                  if (apiError) setApiError('');
                }}
                error={Boolean(errors.area)}
                helperText={errors.area}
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
            {submitting ? 'Saving...' : isEdit ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
