import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { deactivateUser, getUsers, reactivateUser } from '../../api/users';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
} from '../../components/common';
import AddStaffDialog from '../../components/admin/AddStaffDialog';

export default function StaffPage() {
  const theme = useTheme();
  const notify = useNotify();
  const { semantic } = theme.palette;

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getUsers('staff');
      setStaff(data.users || []);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load staff members.');
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setActionLoading(true);
    try {
      const data = await deactivateUser(removeTarget.id);
      const count = data?.unassigned_count ?? 0;
      notify.success(
        count > 0
          ? `${removeTarget.full_name} removed. ${count} open complaint${count === 1 ? '' : 's'} returned to Pending.`
          : `${removeTarget.full_name} removed.`
      );
      setRemoveTarget(null);
      loadStaff();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to remove staff member.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async (member) => {
    setActionLoading(true);
    try {
      await reactivateUser(member.id);
      notify.success(`${member.full_name} restored.`);
      loadStaff();
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to restore staff member.'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        overline="Admin"
        title="Staff"
        subtitle="Manage maintenance staff accounts and active workloads."
        action={
          <Button variant="contained" onClick={() => setAddOpen(true)} fullWidth>
            Add staff
          </Button>
        }
      />

      {loading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={loadStaff}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : staff.length === 0 ? (
        <EmptyState
          title="No staff members"
          description="Add a staff account so complaints can be assigned."
          action={
            <Button variant="contained" onClick={() => setAddOpen(true)}>
              Add staff
            </Button>
          }
        />
      ) : (
        <Card>
          <TableContainer>
            <Table aria-label="Staff directory table">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell align="right">Open</TableCell>
                  <TableCell align="right">Resolved</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staff.map((member) => {
                  const active = Boolean(member.is_active);
                  return (
                    <TableRow
                      key={member.id}
                      sx={{
                        opacity: active ? 1 : 0.55,
                        transition: 'opacity 150ms ease',
                      }}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {member.full_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {member.email}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">
                          {member.open_assignments ?? 0}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="text.secondary">
                          {member.resolved_count ?? 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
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
                            backgroundColor: active
                              ? semantic.status.resolved.bg
                              : semantic.status.pending.bg,
                            border: `1px solid ${
                              active
                                ? semantic.status.resolved.border
                                : semantic.status.pending.border
                            }`,
                            color: active
                              ? semantic.status.resolved.text
                              : semantic.status.pending.text,
                          }}
                        >
                          {active ? 'Active' : 'Removed'}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        {active ? (
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={actionLoading}
                            onClick={() => setRemoveTarget(member)}
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            variant="contained"
                            color="secondary"
                            disabled={actionLoading}
                            onClick={() => handleRestore(member)}
                          >
                            Restore
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <AddStaffDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={loadStaff}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove staff member"
        message={
          removeTarget
            ? `Deactivate ${removeTarget.full_name}? Their login and active session will be blocked immediately. ${
                removeTarget.open_assignments > 0
                  ? `${removeTarget.open_assignments} open complaint${
                      removeTarget.open_assignments === 1 ? '' : 's'
                    } will return to Pending.`
                  : 'They currently have no open complaints.'
              }`
            : ''
        }
        confirmText="Remove"
        loading={actionLoading}
        onConfirm={handleConfirmRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </>
  );
}
