import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Stack } from '@mui/material';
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
import { ComplaintFilters, ComplaintPillRows } from '../../components/complaints';

export default function MyComplaintsPage() {
  const navigate = useNavigate();
  const notify = useNotify();
  const [searchParams, setSearchParams] = useSearchParams();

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
    if (value) next.set(key, value);
    else next.delete(key);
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
        overline="Resident"
        title="Your complaints"
        subtitle="Track submitted requests and their current status."
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/complaints/new')}
            fullWidth
          >
            New complaint
          </Button>
        }
      />

      {statsLoading ? (
        <Stack sx={{ mb: 2.5 }}>
          <LoadingSkeleton variant="card" cards={4} />
        </Stack>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
            gap: '16px',
            mb: 2.5,
          }}
        >
          <StatCard label="Total" value={stats?.total ?? 0} highlight />
          <StatCard label="Open" value={stats?.pending ?? 0} />
          <StatCard label="Overdue" value={stats?.overdue ?? 0} />
          <StatCard label="Resolved" value={stats?.resolved ?? 0} />
        </Box>
      )}

      <ComplaintFilters
        filters={filters}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {loading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                refetch();
                loadMetaAndStats();
              }}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : visibleComplaints.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No matching complaints' : 'No complaints yet'}
          description={
            hasFilters
              ? 'Clear or adjust filters to see more results.'
              : 'Submit a maintenance request to start tracking it.'
          }
          action={
            hasFilters ? (
              <Button variant="outlined" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button variant="contained" onClick={() => navigate('/complaints/new')}>
                New complaint
              </Button>
            )
          }
        />
      ) : (
        <ComplaintPillRows complaints={visibleComplaints} showAssignee />
      )}
    </>
  );
}
