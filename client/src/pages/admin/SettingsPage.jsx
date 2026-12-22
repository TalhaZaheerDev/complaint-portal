import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import {
  deactivateCategory,
  deactivateLocation,
  getCategories,
  getLocations,
  reactivateCategory,
  reactivateLocation,
} from '../../api/settings';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import {
  ConfirmDialog,
  LoadingSkeleton,
  PageHeader,
} from '../../components/common';
import LocationDialog from '../../components/admin/LocationDialog';
import CategoryDialog from '../../components/admin/CategoryDialog';

function ActiveBadge({ active }) {
  const theme = useTheme();
  const colorSet = active
    ? theme.palette.semantic.status.resolved
    : theme.palette.semantic.status.pending;

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 24,
        px: '10px',
        borderRadius: '8px',
        fontSize: '0.75rem',
        fontWeight: 500,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        backgroundColor: colorSet.bg,
        border: `1px solid ${colorSet.border}`,
        color: colorSet.text,
      }}
    >
      {active ? 'Active' : 'Removed'}
    </Box>
  );
}

export default function SettingsPage() {
  const theme = useTheme();
  const notify = useNotify();
  const { tokens } = theme.palette;

  const [locations, setLocations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [locDialog, setLocDialog] = useState({ open: false, item: null });
  const [catDialog, setCatDialog] = useState({ open: false, item: null });
  const [confirmRemove, setConfirmRemove] = useState(null); // { type: 'location'|'category', item }
  const [acting, setActing] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [locRes, catRes] = await Promise.all([getLocations(), getCategories()]);
      setLocations(locRes.locations || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load settings.');
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const groupedLocations = useMemo(() => {
    const groups = new Map();
    locations.forEach((loc) => {
      if (!groups.has(loc.building)) groups.set(loc.building, []);
      groups.get(loc.building).push(loc);
    });
    return Array.from(groups.entries());
  }, [locations]);

  const handleConfirmRemove = async () => {
    if (!confirmRemove) return;
    setActing(true);
    try {
      if (confirmRemove.type === 'location') {
        await deactivateLocation(confirmRemove.item.id);
        notify.success('Location removed.');
      } else {
        await deactivateCategory(confirmRemove.item.id);
        notify.success('Category removed.');
      }
      setConfirmRemove(null);
      loadAll();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to remove item.'));
    } finally {
      setActing(false);
    }
  };

  const handleRestore = async (type, item) => {
    setActing(true);
    try {
      if (type === 'location') {
        await reactivateLocation(item.id);
        notify.success('Location restored.');
      } else {
        await reactivateCategory(item.id);
        notify.success('Category restored.');
      }
      loadAll();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to restore item.'));
    } finally {
      setActing(false);
    }
  };

  return (
    <>
      <PageHeader
        overline="Admin"
        title="Settings"
        subtitle="Manage active buildings, areas, and complaint categories."
      />

      {loading ? (
        <LoadingSkeleton variant="table" rows={6} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={loadAll}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
            gap: '16px',
            alignItems: 'start',
          }}
        >
          {/* Locations card */}
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="overline" display="block">
                    Reference data
                  </Typography>
                  <Typography variant="h6">Locations ({locations.length})</Typography>
                </Box>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => setLocDialog({ open: true, item: null })}
                >
                  Add location
                </Button>
              </Stack>

              {groupedLocations.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No locations configured.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {groupedLocations.map(([building, items], groupIdx) => (
                    <Box key={building}>
                      {groupIdx > 0 && <Divider sx={{ mb: 2 }} />}
                      <Typography
                        variant="caption"
                        display="block"
                        sx={{
                          color: tokens.textMuted,
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          mb: 1,
                        }}
                      >
                        {building}
                      </Typography>
                      <Stack spacing={1}>
                        {items.map((loc) => (
                          <Box
                            key={loc.id}
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 1,
                              px: 1.5,
                              py: 1,
                              minHeight: 46,
                              borderRadius: '12px',
                              backgroundColor: tokens.inner,
                              border: `1px solid ${tokens.border}`,
                              opacity: loc.is_active ? 1 : 0.55,
                            }}
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={500} noWrap>
                                {loc.area}
                              </Typography>
                              <Typography variant="caption" sx={{ color: tokens.textMuted }}>
                                {loc.complaint_count}{' '}
                                {loc.complaint_count === 1 ? 'complaint' : 'complaints'}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <ActiveBadge active={Boolean(loc.is_active)} />
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setLocDialog({ open: true, item: loc })}
                              >
                                Rename
                              </Button>
                              {loc.is_active ? (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  disabled={acting}
                                  onClick={() => setConfirmRemove({ type: 'location', item: loc })}
                                >
                                  Remove
                                </Button>
                              ) : (
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="secondary"
                                  disabled={acting}
                                  onClick={() => handleRestore('location', loc)}
                                >
                                  Restore
                                </Button>
                              )}
                            </Stack>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>

          {/* Categories card */}
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="overline" display="block">
                    Reference data
                  </Typography>
                  <Typography variant="h6">Categories ({categories.length})</Typography>
                </Box>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => setCatDialog({ open: true, item: null })}
                >
                  Add category
                </Button>
              </Stack>

              {categories.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No categories configured.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {categories.map((cat) => (
                    <Box
                      key={cat.id}
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        px: 1.5,
                        py: 1,
                        minHeight: 46,
                        borderRadius: '12px',
                        backgroundColor: tokens.inner,
                        border: `1px solid ${tokens.border}`,
                        opacity: cat.is_active ? 1 : 0.55,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={500} noWrap>
                          {cat.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: tokens.textMuted }}>
                          {cat.complaint_count}{' '}
                          {cat.complaint_count === 1 ? 'complaint' : 'complaints'}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <ActiveBadge active={Boolean(cat.is_active)} />
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setCatDialog({ open: true, item: cat })}
                        >
                          Rename
                        </Button>
                        {cat.is_active ? (
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={acting}
                            onClick={() => setConfirmRemove({ type: 'category', item: cat })}
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            variant="contained"
                            color="secondary"
                            disabled={acting}
                            onClick={() => handleRestore('category', cat)}
                          >
                            Restore
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>
      )}

      <LocationDialog
        open={locDialog.open}
        location={locDialog.item}
        onClose={() => setLocDialog({ open: false, item: null })}
        onSaved={loadAll}
      />

      <CategoryDialog
        open={catDialog.open}
        category={catDialog.item}
        onClose={() => setCatDialog({ open: false, item: null })}
        onSaved={loadAll}
      />

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        title={
          confirmRemove?.type === 'location' ? 'Remove location' : 'Remove category'
        }
        message={
          confirmRemove
            ? `Remove "${
                confirmRemove.type === 'location'
                  ? `${confirmRemove.item.building} – ${confirmRemove.item.area}`
                  : confirmRemove.item.name
              }"? New complaints will no longer be able to select it. Existing complaints (${
                confirmRemove.item.complaint_count
              }) will keep it for history.`
            : ''
        }
        confirmText="Remove"
        loading={acting}
        onConfirm={handleConfirmRemove}
        onClose={() => setConfirmRemove(null)}
      />
    </>
  );
}
