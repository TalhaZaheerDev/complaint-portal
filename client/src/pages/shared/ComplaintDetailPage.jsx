import { useEffect } from 'react';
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
  PageHeader,
  PriorityChip,
  StatusChip,
} from '../../components/common';
import {
  CommentThread,
  ComplaintActions,
  StatusTimeline,
} from '../../components/complaints';

function MetaPair({ label, value, highlight = false }) {
  const theme = useTheme();
  const { tokens, semantic } = theme.palette;

  return (
    <Box>
      <Typography variant="caption" display="block" sx={{ color: tokens.textMuted }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={500}
        sx={{
          color: highlight ? semantic.overdue.dot : tokens.textPrimary,
          mt: 0.25,
          fontVariantNumeric: 'tabular-nums',
        }}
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
      <Stack spacing={2}>
        <LoadingSkeleton variant="card" cards={2} />
        <LoadingSkeleton variant="table" rows={6} />
      </Stack>
    );
  }

  if (notFound) {
    return (
      <EmptyState
        title="Complaint not found"
        description="Complaint not found or you do not have access."
        action={
          <Button variant="outlined" onClick={() => navigate(backPath, { replace: true })}>
            Back
          </Button>
        }
      />
    );
  }

  if (error || !complaint) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={refetch}>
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
      <PageHeader
        overline={`Complaint #${complaint.id}`}
        title={complaint.title}
        action={
          <Button variant="outlined" onClick={() => navigate(backPath)}>
            Back
          </Button>
        }
      />

      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2.5, mt: -1.5 }}
      >
        <StatusChip status={complaint.status} />
        <PriorityChip priority={complaint.priority} />
        {isOverdue && <OverdueBadge />}
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
          gap: '16px',
          alignItems: 'start',
        }}
      >
        {/* Left column */}
        <Stack spacing={2}>
            {isOverdue && (
              <Alert severity="error">
                Overdue: {formatDueLabel(complaint.due_at, true, complaint.status)}.
              </Alert>
            )}

            {/* Meta strip + Description */}
            <Card>
              <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' },
                    gap: '16px',
                    mb: 2,
                  }}
                >
                  <MetaPair label="Category" value={complaint.category} />
                  <MetaPair label="Location" value={`${complaint.building} – ${complaint.area}`} />
                  <MetaPair label="Reported by" value={complaint.resident_name} />
                  <MetaPair label="Assigned to" value={complaint.assigned_name || 'Unassigned'} />
                  <MetaPair label="Created" value={formatDateTime(complaint.created_at)} />
                  <MetaPair label="Due" value={dueText} highlight={isOverdue} />
                  {complaint.resolved_at && (
                    <MetaPair label="Resolved" value={formatDateTime(complaint.resolved_at)} />
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Typography variant="overline" display="block" sx={{ mb: 0.75 }}>
                  Description
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
                >
                  {complaint.description}
                </Typography>
              </CardContent>
            </Card>

            <CommentThread
              complaintId={complaint.id}
              comments={comments}
              onCommentAdded={(newComment) => setComments((prev) => [...prev, newComment])}
            />
        </Stack>

        {/* Right column */}
        <Stack spacing={2}>
          <ComplaintActions complaint={complaint} onUpdated={refetch} />
          <StatusTimeline history={history} />
        </Stack>
      </Box>
    </>
  );
}
