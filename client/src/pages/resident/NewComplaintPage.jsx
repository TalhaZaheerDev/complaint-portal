import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  CircularProgress,
  FormHelperText,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { getMeta } from '../../api/meta';
import { createComplaint } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { FormField, LoadingSkeleton, PageHeader } from '../../components/common';

const MAX_TITLE_LENGTH = 150;

const PRIORITY_CHOICES = [
  {
    value: 'low',
    label: 'Low',
    helper: 'Cosmetic issue, no impact on daily use.',
  },
  {
    value: 'medium',
    label: 'Medium',
    helper: 'Something is faulty but still usable.',
  },
  {
    value: 'high',
    label: 'High',
    helper: 'A service is significantly affected.',
  },
  {
    value: 'urgent',
    label: 'Urgent',
    helper: 'Safety risk or loss of an essential service (water, power, lift).',
  },
];

export default function NewComplaintPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const notify = useNotify();
  const { tokens, semantic } = theme.palette;

  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    location_id: '',
    priority: 'medium',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadMeta = async () => {
    setMetaLoading(true);
    setMetaError('');
    try {
      const data = await getMeta();
      setCategories(data.categories || []);
      setLocations(data.locations || []);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load form options.');
      setMetaError(msg);
      notify.error(msg);
    } finally {
      setMetaLoading(false);
    }
  };

  useEffect(() => {
    loadMeta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groupedLocations = useMemo(() => {
    const groups = new Map();
    locations.forEach((loc) => {
      if (!groups.has(loc.building)) groups.set(loc.building, []);
      groups.get(loc.building).push(loc);
    });
    return Array.from(groups.entries());
  }, [locations]);

  const handleFieldChange = (field) => (e) => {
    const value = e.target.value;
    if (field === 'title' && value.length > MAX_TITLE_LENGTH) return;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.category_id) next.category_id = 'Category is required.';
    if (!form.location_id) next.location_id = 'Location is required.';
    if (!form.priority) next.priority = 'Priority is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await createComplaint({
        title: form.title.trim(),
        description: form.description.trim(),
        category_id: Number(form.category_id),
        location_id: Number(form.location_id),
        priority: form.priority,
      });
      notify.success('Complaint submitted.');
      navigate(`/complaints/${data.complaint.id}`, { replace: true });
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPriorityMeta =
    PRIORITY_CHOICES.find((c) => c.value === form.priority) || PRIORITY_CHOICES[1];

  return (
    <>
      <PageHeader
        overline="Resident"
        title="New complaint"
        subtitle="Provide the details below so maintenance staff can respond."
        action={
          <Button variant="outlined" onClick={() => navigate('/my-complaints')}>
            Back
          </Button>
        }
      />

      {metaLoading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : metaError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={loadMeta}>
              Retry
            </Button>
          }
        >
          {metaError}
        </Alert>
      ) : (
        <Card sx={{ maxWidth: 640 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2}>
                <FormField label="Title" htmlFor="new-title" required>
                  <TextField
                    id="new-title"
                    name="title"
                    placeholder="Brief summary of the issue"
                    fullWidth
                    value={form.title}
                    onChange={handleFieldChange('title')}
                    error={Boolean(errors.title)}
                    helperText={
                      errors.title || `${form.title.length}/${MAX_TITLE_LENGTH}`
                    }
                    inputProps={{ maxLength: MAX_TITLE_LENGTH }}
                  />
                </FormField>

                <FormField label="Description" htmlFor="new-description" required>
                  <TextField
                    id="new-description"
                    name="description"
                    placeholder="Location details, when it started, and any relevant context"
                    multiline
                    minRows={4}
                    maxRows={10}
                    fullWidth
                    value={form.description}
                    onChange={handleFieldChange('description')}
                    error={Boolean(errors.description)}
                    helperText={errors.description}
                  />
                </FormField>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
                    gap: '16px',
                  }}
                >
                  <FormField label="Category" htmlFor="new-category-select" required>
                    <Select
                      id="new-category-select"
                      displayEmpty
                      fullWidth
                      value={form.category_id}
                      onChange={handleFieldChange('category_id')}
                      error={Boolean(errors.category_id)}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Box component="span" sx={{ color: tokens.textMuted }}>Select category</Box>;
                        }
                        return categories.find((c) => c.id === selected)?.name || '';
                      }}
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.category_id && (
                      <FormHelperText error>{errors.category_id}</FormHelperText>
                    )}
                  </FormField>

                  <FormField label="Location" htmlFor="new-location-select" required>
                    <Select
                      id="new-location-select"
                      displayEmpty
                      fullWidth
                      value={form.location_id}
                      onChange={handleFieldChange('location_id')}
                      error={Boolean(errors.location_id)}
                      renderValue={(selected) => {
                        if (!selected) {
                          return <Box component="span" sx={{ color: tokens.textMuted }}>Select location</Box>;
                        }
                        const loc = locations.find((l) => l.id === selected);
                        return loc ? `${loc.building} – ${loc.area}` : '';
                      }}
                    >
                      {groupedLocations.flatMap(([building, items]) => [
                        <ListSubheader key={`header-${building}`} sx={{ fontWeight: 600 }}>
                          {building}
                        </ListSubheader>,
                        ...items.map((loc) => (
                          <MenuItem key={loc.id} value={loc.id} sx={{ pl: 3 }}>
                            {loc.area}
                          </MenuItem>
                        )),
                      ])}
                    </Select>
                    {errors.location_id && (
                      <FormHelperText error>{errors.location_id}</FormHelperText>
                    )}
                  </FormField>
                </Box>

                <FormField label="Priority" required>
                  <Box
                    role="radiogroup"
                    aria-label="Complaint priority"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                      gap: '12px',
                    }}
                  >
                    {PRIORITY_CHOICES.map((opt) => {
                      const pColors = semantic.priority[opt.value];
                      const selected = form.priority === opt.value;

                      return (
                        <ButtonBase
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            setForm((prev) => ({ ...prev, priority: opt.value }));
                            if (errors.priority) setErrors((prev) => ({ ...prev, priority: '' }));
                          }}
                          sx={{
                            height: 44,
                            borderRadius: '10px',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            justifyContent: 'center',
                            backgroundColor: selected ? pColors.bg : tokens.inner,
                            border: selected
                              ? `1px solid ${pColors.borderSelected}`
                              : `1px solid ${tokens.border}`,
                            borderLeft: selected
                              ? `1px solid ${pColors.borderSelected}`
                              : `3px solid ${pColors.base}`,
                            color: selected ? pColors.text : tokens.textSecondary,
                            transition:
                              'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
                            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                            '&:hover': {
                              borderColor: selected ? pColors.borderSelected : tokens.borderHover,
                              color: selected ? pColors.text : tokens.textPrimary,
                            },
                          }}
                        >
                          {opt.label}
                        </ButtonBase>
                      );
                    })}
                  </Box>
                  <FormHelperText sx={{ color: tokens.textSecondary }}>
                    {selectedPriorityMeta.label}: {selectedPriorityMeta.helper}
                  </FormHelperText>
                  {errors.priority && <FormHelperText error>{errors.priority}</FormHelperText>}
                </FormField>

                <Stack
                  direction={{ xs: 'column-reverse', sm: 'row' }}
                  spacing={1.25}
                  justifyContent="flex-end"
                  sx={{ pt: 1 }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/my-complaints')}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={submitting}
                    startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
                  >
                    {submitting ? 'Submitting...' : 'Submit complaint'}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      )}
    </>
  );
}
