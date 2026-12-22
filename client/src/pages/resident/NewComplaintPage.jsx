import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { useNavigate } from 'react-router-dom';
import { getMeta } from '../../api/meta';
import { createComplaint } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { LoadingSkeleton, PageHeader } from '../../components/common';
import { PRIORITY_SLA_LABELS } from '../../utils/constants';

const MAX_TITLE_LENGTH = 150;

const PRIORITY_CHOICES = [
  { value: 'low', label: 'Low', sla: PRIORITY_SLA_LABELS.low },
  { value: 'medium', label: 'Medium', sla: PRIORITY_SLA_LABELS.medium },
  { value: 'high', label: 'High', sla: PRIORITY_SLA_LABELS.high },
  { value: 'urgent', label: 'Urgent', sla: PRIORITY_SLA_LABELS.urgent },
];

export default function NewComplaintPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const notify = useNotify();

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

  // Group locations by building for the grouped dropdown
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
    if (!form.category_id) next.category_id = 'Please select a category.';
    if (!form.location_id) next.location_id = 'Please select a location.';
    if (!form.priority) next.priority = 'Please choose a priority.';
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
      notify.success('Complaint submitted successfully!');
      navigate(`/complaints/${data.complaint.id}`, { replace: true });
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="New Complaint"
        subtitle="Describe the maintenance issue so our team can respond quickly."
        action={
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate('/my-complaints')}
            fullWidth
          >
            Back to list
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
        <Card sx={{ maxWidth: 760 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.75}>
                <TextField
                  label="Title"
                  name="title"
                  placeholder="e.g. Leaking faucet in kitchen sink"
                  fullWidth
                  required
                  value={form.title}
                  onChange={handleFieldChange('title')}
                  error={Boolean(errors.title)}
                  helperText={
                    errors.title || `${form.title.length}/${MAX_TITLE_LENGTH} characters`
                  }
                  inputProps={{ maxLength: MAX_TITLE_LENGTH }}
                />

                <TextField
                  label="Description"
                  name="description"
                  placeholder="Include helpful details such as when the issue started and exact spot..."
                  multiline
                  minRows={4}
                  maxRows={10}
                  fullWidth
                  required
                  value={form.description}
                  onChange={handleFieldChange('description')}
                  error={Boolean(errors.description)}
                  helperText={errors.description}
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.25}>
                  <FormControl fullWidth required error={Boolean(errors.category_id)}>
                    <InputLabel id="new-category-label" htmlFor="new-category-select">
                      Category
                    </InputLabel>
                    <Select
                      id="new-category-select"
                      labelId="new-category-label"
                      label="Category"
                      value={form.category_id}
                      onChange={handleFieldChange('category_id')}
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.category_id && (
                      <FormHelperText>{errors.category_id}</FormHelperText>
                    )}
                  </FormControl>

                  <FormControl fullWidth required error={Boolean(errors.location_id)}>
                    <InputLabel id="new-location-label" htmlFor="new-location-select">
                      Location
                    </InputLabel>
                    <Select
                      id="new-location-select"
                      labelId="new-location-label"
                      label="Location"
                      value={form.location_id}
                      onChange={handleFieldChange('location_id')}
                    >
                      {groupedLocations.flatMap(([building, items]) => [
                        <ListSubheader key={`header-${building}`} sx={{ fontWeight: 700 }}>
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
                      <FormHelperText>{errors.location_id}</FormHelperText>
                    )}
                  </FormControl>
                </Stack>

                <FormControl error={Boolean(errors.priority)}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Priority &amp; expected resolution time *
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    fullWidth
                    value={form.priority}
                    onChange={(_e, nextPriority) => {
                      if (!nextPriority) return;
                      setForm((prev) => ({ ...prev, priority: nextPriority }));
                      if (errors.priority) setErrors((prev) => ({ ...prev, priority: '' }));
                    }}
                    aria-label="Complaint priority"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                      gap: 1.25,
                      '& .MuiToggleButtonGroup-grouped': {
                        border: `1px solid ${theme.palette.divider} !important`,
                        borderRadius: '10px !important',
                        m: 0,
                      },
                    }}
                  >
                    {PRIORITY_CHOICES.map((opt) => {
                      const pColor = theme.palette.semantic.priority[opt.value].main;
                      const selected = form.priority === opt.value;

                      return (
                        <ToggleButton
                          key={opt.value}
                          value={opt.value}
                          sx={{
                            py: 1.35,
                            px: 1.5,
                            flexDirection: 'column',
                            alignItems: 'center',
                            borderColor: selected
                              ? `${pColor} !important`
                              : undefined,
                            backgroundColor: selected
                              ? `${alpha(pColor, theme.palette.mode === 'dark' ? 0.22 : 0.1)} !important`
                              : undefined,
                            color: selected ? pColor : 'text.primary',
                          }}
                        >
                          <Typography variant="body2" fontWeight={700}>
                            {opt.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {opt.sla}
                          </Typography>
                        </ToggleButton>
                      );
                    })}
                  </ToggleButtonGroup>
                  {errors.priority && <FormHelperText>{errors.priority}</FormHelperText>}
                </FormControl>

                <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
                  <Button
                    color="inherit"
                    onClick={() => navigate('/my-complaints')}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={submitting}
                    startIcon={
                      submitting ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SendRoundedIcon />
                      )
                    }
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
