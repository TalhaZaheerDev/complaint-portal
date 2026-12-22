import { Box, Card, CardActionArea, CardContent, Divider, Stack, Typography, alpha, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { OverdueBadge, PriorityChip, StatusChip } from '../common';
import { formatDate } from '../../utils/formatters';

export default function ComplaintCard({ complaint, showAssignee = true, renderActions }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const { tokens, semantic } = theme.palette;
  const isOverdue = Boolean(complaint.is_overdue);
  const actions = renderActions ? renderActions(complaint) : null;

  return (
    <Card
      sx={{
        borderColor: isOverdue
          ? alpha(semantic.overdue.dot, 0.4)
          : tokens.border,
      }}
    >
      <CardActionArea onClick={() => navigate(`/complaints/${complaint.id}`)}>
        <CardContent sx={{ p: 2 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
            sx={{ mb: 1 }}
          >
            <Typography variant="caption" sx={{ color: tokens.textMuted, fontWeight: 500 }}>
              #{complaint.id}
            </Typography>
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
              {isOverdue && <OverdueBadge />}
              <PriorityChip priority={complaint.priority} />
              <StatusChip status={complaint.status} />
            </Stack>
          </Stack>

          <Typography variant="subtitle2" fontWeight={500} sx={{ mb: 1 }}>
            {complaint.title}
          </Typography>

          <Typography variant="caption" sx={{ color: tokens.textMuted }} display="block">
            {complaint.category} · {complaint.building} – {complaint.area}
          </Typography>

          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 0.75 }}>
            <Typography
              variant="caption"
              sx={{ color: isOverdue ? semantic.overdue.dot : tokens.textSecondary }}
            >
              Due {formatDate(complaint.due_at)}
            </Typography>
            {showAssignee && (
              <Typography variant="caption" sx={{ color: tokens.textMuted }}>
                {complaint.assigned_name || 'Unassigned'}
              </Typography>
            )}
          </Stack>
        </CardContent>
      </CardActionArea>

      {actions && (
        <>
          <Divider />
          <Box
            sx={{ px: 2, py: 1.25, display: 'flex', justifyContent: 'flex-end', gap: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            {actions}
          </Box>
        </>
      )}
    </Card>
  );
}
