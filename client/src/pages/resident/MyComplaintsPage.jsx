import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Grid, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getDashboard } from '../../api/dashboard';
import { getMeta } from '../../api/meta';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { useComplaints } from '../../hooks/useComplaints';
import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatCard,
} from '../../components/common';
import { ComplaintFilters, ComplaintsList } from '../../components/complaints';

export default function MyComplaintsPage() {
  const navigate = useNavigate();
  const notify = useNotify();
  const [searchParams, setSearchParams] = useSearchParams();

  // Keep server-side filter state in URL query string so refresh/back restores it
  const filters = useMemo(
    () => ({
      status: searchParams.get('status') || '',
      priority: searchParams.get('priority') || '',
      category_id: searchParams.get('category_id') || '',
      overdue: searchParams.get('overdue') || '',
    }),
    [searchParams]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const { complaints, loading, error, refetch } = useComplaints(filters);

  const loadMetaAndStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [metaData, dashboardData] = await Promise.all([getMeta(), getDashboard()]);
      setCategories(metaData.categories || []);
      setStats(dashboardData.stats || { total: 0, pending: 0, overdue: 0, resolved: 0 });
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to load summary stats.'));
    } finally {
      setStatsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadMetaAndStats();
  }, [loadMetaAndStats]);

  useEffect(() => {
    if (error) notify.error(error);
  }, [error, notify]);

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const visibleComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return complaints;
    return complaints.filter((c) => c.title.toLowerCase().includes(q));
  }, [complaints, searchQuery]);

  const hasFilters = Boolean(
    filters.status || filters.priority || filters.category_id || filters.overdue || searchQuery.trim()
  );

  return (
    <>
      <PageHeader
        title="My Complaints"
        subtitle="Track the status and resolution progress of your submitted complaints."
        action={
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => navigate('/complaints/new')}
            fullWidth
          >
            New Complaint
          </Button>
        }
      />

      {/* Summary stat cards */}
      {statsLoading ? (
        <Stack sx={{ mb: 3 }}>
          <LoadingSkeleton variant="card" cards={4} />
        </Stack>
      ) : (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={AssignmentOutlinedIcon}
              label="Total"
              value={stats?.total ?? 0}
              color="primary"
              variant="hero"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={PendingActionsRoundedIcon}
              label="Open"
              value={stats?.pending ?? 0}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={WarningAmberRoundedIcon}
              label="Overdue"
              value={stats?.overdue ?? 0}
              color="error"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={TaskAltRoundedIcon}
              label="Resolved"
              value={stats?.resolved ?? 0}
              color="success"
            />
          </Grid>
        </Grid>
      )}

      {/* Filter bar */}
      <ComplaintFilters
        filters={filters}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {/* List states: loading, error, empty, data */}
      {loading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => {
                refetch();
                loadMetaAndStats();
              }}
            >
              Retry
            </Button>
          }
          sx={{ borderRadius: 2 }}
        >
          {error}
        </Alert>
      ) : visibleComplaints.length === 0 ? (
        <EmptyState
          icon={InboxOutlinedIcon}
          title={hasFilters ? 'No matching complaints' : 'No complaints submitted yet'}
          description={
            hasFilters
              ? 'Try adjusting or clearing your filters to see more results.'
              : 'Report a maintenance issue in your building and track it until it is resolved.'
          }
          action={
            hasFilters ? (
              <Button variant="outlined" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate('/complaints/new')}
              >
                Submit your first complaint
              </Button>
            )
          }
        />
      ) : (
        <ComplaintsList complaints={visibleComplaints} showAssignee />
      )}
    </>
  );
}
