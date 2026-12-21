import { useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { useComplaint } from '../../hooks/useComplaints';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { formatDateTime, formatDueLabel } from '../../utils/formatters';
import {
  EmptyState,
  LoadingSkeleton,
  OverdueBadge,
  PriorityChip,
  StatusChip,
} from '../../components/common';
import {
  CommentThread,
  ComplaintActions,
  StatusTimeline,
} from '../../components/complaints';

function InfoItem({ label, value, highlight = false }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={highlight ? 600 : 500}
        color={highlight ? 'error.main' : 'text.primary'}
        sx={{ mt: 0.25 }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const notify = useNotify();

  const {
    complaint,
    comments,
    setComments,
    history,
    loading,
    error,
    notFound,
    refetch,
  } = useComplaint(id);

  useEffect(() => {
    if (error) notify.error(error);
  }, [error, notify]);

  const backPath = ROLE_HOME_ROUTES[user?.role] || '/';

  if (loading) {
    return (
      <Stack spacing={2.5}>
        <LoadingSkeleton variant="card" cards={2} />
        <LoadingSkeleton variant="table" rows={6} />
      </Stack>
    );
  }

  if (notFound) {
    return (
      <Box sx={{ mt: 4 }}>
        <EmptyState
          icon={SearchOffRoundedIcon}
          title="Complaint not found"
          description="Complaint not found or you do not have access to view it."
          action={
            <Button
              variant="contained"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => navigate(backPath, { replace: true })}
            >
              Back to my list
            </Button>
          }
        />
      </Box>
    );
  }

  if (error || !complaint) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            startIcon={<RefreshRoundedIcon />}
            onClick={refetch}
          >
            Retry
          </Button>
        }
      >
        {error || 'Unable to load complaint.'}
      </Alert>
    );
  }

  const isOverdue = Boolean(complaint.is_overdue);
  const dueText = `${formatDateTime(complaint.due_at)} (${formatDueLabel(
    complaint.due_at,
    isOverdue,
    complaint.status
  )})`;

  return (
    <>
      <Button
        color="inherit"
        size="small"
        startIcon={<ArrowBackRoundedIcon />}
        onClick={() => navigate(backPath)}
        sx={{ mb: 2, color: 'text.secondary' }}
      >
        Back
      </Button>

      <Grid container spacing={3} alignItems="flex-start">
        {/* Left column: details + comments */}
        <Grid item xs={12} lg={8}>
          <Stack spacing={2.5}>
            {/* Header & description card */}
            <Card>
              <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  flexWrap="wrap"
                  useFlexGap
                  sx={{ mb: 1.25 }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    COMPLAINT #{complaint.id}
                  </Typography>
                  <StatusChip status={complaint.status} />
                  <PriorityChip priority={complaint.priority} showIcon />
                  {isOverdue && <OverdueBadge />}
                </Stack>

                <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' }, mb: 2 }}>
                  {complaint.title}
                </Typography>

                {isOverdue && (
                  <Alert
                    severity="error"
                    icon={<WarningAmberRoundedIcon />}
                    sx={{ mb: 2.25, borderRadius: 2 }}
                  >
                    This complaint is{' '}
                    <strong>{formatDueLabel(complaint.due_at, true, complaint.status)}</strong>.
                  </Alert>
                )}

                <Paper
                  elevation={0}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default', mb: 2.5 }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" sx={{ mb: 0.5 }}>
                    Description
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
                    {complaint.description}
                  </Typography>
                </Paper>

                <Divider sx={{ mb: 2.25 }} />

                <Grid container spacing={2.25}>
                  <Grid item xs={6} sm={4}>
                    <InfoItem label="Category" value={complaint.category} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <InfoItem
                      label="Location"
                      value={`${complaint.building} – ${complaint.area}`}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <InfoItem label="Reported by" value={complaint.resident_name} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <InfoItem
                      label="Assigned to"
                      value={complaint.assigned_name || 'Unassigned'}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <InfoItem label="Created" value={formatDateTime(complaint.created_at)} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <InfoItem label="Due date" value={dueText} highlight={isOverdue} />
                  </Grid>
                  {complaint.resolved_at && (
                    <Grid item xs={6} sm={4}>
                      <InfoItem
                        label="Resolved"
                        value={formatDateTime(complaint.resolved_at)}
                      />
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            {/* Comments thread */}
            <CommentThread
              complaintId={complaint.id}
              comments={comments}
              onCommentAdded={(newComment) =>
                setComments((prev) => [...prev, newComment])
              }
            />
          </Stack>
        </Grid>

        {/* Right column: actions (staff/admin in Part 3) + status timeline */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={2.5}>
            <ComplaintActions complaint={complaint} onUpdated={refetch} />
            <StatusTimeline history={history} />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
