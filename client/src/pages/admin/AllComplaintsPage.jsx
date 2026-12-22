import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Chip,
  Menu,
  MenuItem,
  Stack,
  TablePagination,
} from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getMeta } from '../../api/meta';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import { useComplaints } from '../../hooks/useComplaints';
import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
} from '../../components/common';
import {
  AssignDialog,
  ComplaintFilters,
  ComplaintsTable,
} from '../../components/complaints';

export default function AllComplaintsPage() {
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
  const [unassignedOnly, setUnassignedOnly] = useState(
    () => searchParams.get('unassigned') === 'true'
  );
  const [categories, setCategories] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuComplaint, setMenuComplaint] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);

  const { complaints, loading, error, refetch } = useComplaints(filters);

  const loadMeta = useCallback(async () => {
    try {
      const data = await getMeta();
      setCategories(data.categories || []);
      setStaffList(data.staff || []);
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to load categories and staff.'));
    }
  }, [notify]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    if (error) notify.error(error);
  }, [error, notify]);

  useEffect(() => {
    setPage(0);
  }, [filters, searchQuery, unassignedOnly]);

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const toggleUnassigned = () => {
    setUnassignedOnly((prev) => {
      const nextVal = !prev;
      const next = new URLSearchParams(searchParams);
      if (nextVal) next.set('unassigned', 'true');
      else next.delete('unassigned');
      setSearchParams(next, { replace: true });
      return nextVal;
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setUnassignedOnly(false);
    setSearchParams({}, { replace: true });
  };

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (unassignedOnly && c.assigned_to) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [complaints, searchQuery, unassignedOnly]);

  const paginatedComplaints = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredComplaints.slice(start, start + rowsPerPage);
  }, [filteredComplaints, page, rowsPerPage]);

  const hasFilters = Boolean(
    filters.status ||
      filters.priority ||
      filters.category_id ||
      filters.overdue ||
      unassignedOnly ||
      searchQuery.trim()
  );

  const openMenu = (event, complaint) => {
    setMenuAnchor(event.currentTarget);
    setMenuComplaint(complaint);
  };

  const closeMenu = () => {
    setMenuAnchor(null);
    setMenuComplaint(null);
  };

  return (
    <>
      <PageHeader
        overline="Admin"
        title="Complaints"
        subtitle="Filter, review, and assign complaints across all buildings."
      />

      <ComplaintFilters
        filters={filters}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <Chip
          label="Unassigned only"
          clickable
          variant={unassignedOnly ? 'filled' : 'outlined'}
          color={unassignedOnly ? 'primary' : 'default'}
          onClick={toggleUnassigned}
        />
      </Stack>

      {loading ? (
        <LoadingSkeleton variant="table" rows={8} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No matching complaints' : 'No complaints found'}
          description={
            hasFilters
              ? 'Clear or adjust filters to see more results.'
              : 'Submitted complaints will appear here.'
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
        <ComplaintsTable
          complaints={paginatedComplaints}
          showAssignee
          renderActions={(complaint) => (
            <Button
              size="small"
              variant="outlined"
              onClick={(e) => openMenu(e, complaint)}
            >
              Actions
            </Button>
          )}
          footer={
            <TablePagination
              component="div"
              count={filteredComplaints.length}
              page={page}
              onPageChange={(_e, nextPage) => setPage(nextPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          }
        />
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            const targetId = menuComplaint?.id;
            closeMenu();
            if (targetId) navigate(`/complaints/${targetId}`);
          }}
        >
          View details
        </MenuItem>
        {menuComplaint && menuComplaint.status !== 'resolved' && (
          <MenuItem
            onClick={() => {
              const target = menuComplaint;
              closeMenu();
              setAssignTarget(target);
            }}
          >
            {menuComplaint.assigned_to ? 'Reassign' : 'Assign'}
          </MenuItem>
        )}
      </Menu>

      <AssignDialog
        open={Boolean(assignTarget)}
        complaint={assignTarget}
        staffList={staffList}
        onClose={() => setAssignTarget(null)}
        onAssigned={refetch}
      />
    </>
  );
}
