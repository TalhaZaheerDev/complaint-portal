import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, CircularProgress, Grid, Stack } from '@mui/material';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useSearchParams } from 'react-router-dom';
import { getComplaints, updateComplaintStatus } from '../../api/complaints';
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
import {
  ComplaintFilters,
  ComplaintsList,
  StatusActionDialog,
} from '../../components/complaints';

const PRIORITY_RANK = { urgent: 0, high: 1, medium: 2, low: 3 };

function sortAssignments(list) {
  return [...list].sort((a, b) => {
    // 1. Overdue items always first
    if (Boolean(a.is_overdue) !== Boolean(b.is_overdue)) {
      return a.is_overdue ? -1 : 1;
    }
    // 2. Urgent / higher priority next
    const rankDiff = (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    // 3. Soonest due date first
    return new Date(a.due_at).getTime() - new Date(b.due_at).getTime();
  });
}

export default function AssignmentsPage() {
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
  const [stats, setStats] = useState({ total: 0, inProgress: 0, overdue: 0, resolved: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const [startingId, setStartingId] = useState(null);
  const [resolveTarget, setResolveTarget] = useState(null);

  const { complaints, loading, error, refetch } = useComplaints(filters);

  const loadSummary = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [metaData, dashData, allMine] = await Promise.all([
        getMeta(),
        getDashboard(),
        getComplaints({}),
      ]);
      setCategories(metaData.categories || []);
      const inProgressCount = (allMine.complaints || []).filter(
        (c) => c.status === 'in_progress'
      ).length;
      setStats({
        total: dashData.stats?.total ?? 0,
        inProgress: inProgressCount,
        overdue: dashData.stats?.overdue ?? 0,
        resolved: dashData.stats?.resolved ?? 0,
      });
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to load assignment stats.'));
    } finally {
      setStatsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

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

  const refreshAll = () => {
    refetch();
    loadSummary();
  };

  const handleStartWork = async (complaint) => {
    setStartingId(complaint.id);
    try {
      await updateComplaintStatus(complaint.id, { status: 'in_progress' });
      notify.success(`Work started on complaint #${complaint.id}.`);
      refreshAll();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to start work.'));
    } finally {
      setStartingId(null);
    }
  };

  const visibleComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? complaints.filter((c) => c.title.toLowerCase().includes(q))
      : complaints;
    return sortAssignments(filtered);
  }, [complaints, searchQuery]);

  const hasFilters = Boolean(
    filters.status || filters.priority || filters.category_id || filters.overdue || searchQuery.trim()
  );

  const renderQuickAction = (complaint) => {
    if (complaint.status === 'assigned') {
      const isStarting = startingId === complaint.id;
      return (
        <Button
          size="small"
          variant="contained"
          disabled={isStarting}
          startIcon={
            isStarting ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <PlayArrowRoundedIcon />
            )
          }
          onClick={() => handleStartWork(complaint)}
        >
          Start work
        </Button>
      );
    }

    if (complaint.status === 'in_progress') {
      return (
        <Button
          size="small"
          variant="contained"
          color="success"
          startIcon={<CheckCircleOutlineRoundedIcon />}
          onClick={() => setResolveTarget(complaint)}
        >
          Resolve
        </Button>
      );
    }

    return null;
  };

  return (
    <>
      <PageHeader
        title="My Assignments"
        subtitle="Overdue and urgent maintenance tasks are sorted to the top."
      />

      {statsLoading ? (
        <Stack sx={{ mb: 3 }}>
          <LoadingSkeleton variant="card" cards={4} />
        </Stack>
      ) : (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={AssignmentIndOutlinedIcon}
              label="Assigned to me"
              value={stats.total}
              color="primary"
              variant="hero"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={BuildOutlinedIcon}
              label="In progress"
              value={stats.inProgress}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={WarningAmberRoundedIcon}
              label="Overdue"
              value={stats.overdue}
              color="error"
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <StatCard
              icon={TaskAltRoundedIcon}
              label="Resolved"
              value={stats.resolved}
              color="success"
            />
          </Grid>
        </Grid>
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
              startIcon={<RefreshRoundedIcon />}
              onClick={refreshAll}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : visibleComplaints.length === 0 ? (
        <EmptyState
          icon={InboxOutlinedIcon}
          title={hasFilters ? 'No matching assignments' : 'No tasks assigned yet'}
          description={
            hasFilters
              ? 'Try clearing your filters to view other assigned complaints.'
              : 'When an admin assigns a complaint to you, it will appear here.'
          }
          action={
            hasFilters ? (
              <Button variant="outlined" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : null
          }
        />
      ) : (
        <ComplaintsList
          complaints={visibleComplaints}
          showAssignee={false}
          renderActions={renderQuickAction}
        />
      )}

      <StatusActionDialog
        open={Boolean(resolveTarget)}
        complaint={resolveTarget}
        targetStatus="resolved"
        onClose={() => setResolveTarget(null)}
        onUpdated={refreshAll}
      />
    </>
  );
}
