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
import { createCategory, updateCategory } from '../../api/settings';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField } from '../common';

export default function CategoryDialog({ open, category, onClose, onSaved }) {
  const notify = useNotify();
  const isEdit = Boolean(category);

  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(category?.name || '');
      setError('');
      setApiError('');
    }
  }, [open, category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateCategory(category.id, { name: trimmed });
        notify.success('Category updated.');
      } else {
        await createCategory({ name: trimmed });
        notify.success('Category added.');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setApiError(getErrorMessage(err, 'Failed to save category.'));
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
      aria-labelledby="category-dialog-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="category-dialog-title" sx={{ fontWeight: 500, pb: 1 }}>
          {isEdit ? 'Rename category' : 'Add category'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <FormField label="Category name" htmlFor="cat-name" required>
              <TextField
                id="cat-name"
                placeholder="e.g. Plumbing"
                fullWidth
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                  if (apiError) setApiError('');
                }}
                error={Boolean(error)}
                helperText={error}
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
