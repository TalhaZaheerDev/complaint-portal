import { Box, Card, Stack, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { OverdueBadge, PriorityChip, StatusChip } from '../common';
import { formatDate } from '../../utils/formatters';

/**
 * Dense pill-row list inside a single dark card.
 * Used identically on desktop and mobile for Resident, Staff, and Dashboard overdue lists.
 */
export default function ComplaintPillRows({ complaints = [], renderAction, showAssignee = false }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { tokens, semantic } = theme.palette;

  return (
    <Card sx={{ p: { xs: 1.5, sm: 2 } }}>
      <Stack spacing={1}>
        {complaints.map((complaint) => {
          const isOverdue = Boolean(complaint.is_overdue);
          const actionNode = renderAction ? renderAction(complaint) : null;

          return (
            <Box
              key={complaint.id}
              tabIndex={0}
              role="link"
              onClick={() => navigate(`/complaints/${complaint.id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/complaints/${complaint.id}`);
                }
              }}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: { xs: 1, sm: 1.5 },
                minHeight: 52,
                px: 2,
                py: 1.25,
                borderRadius: '14px',
                cursor: 'pointer',
                backgroundColor: tokens.inner,
                border: `1px solid ${tokens.border}`,
                transition: 'border-color 150ms ease, background-color 150ms ease',
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                '&:hover': {
                  borderColor: tokens.borderHover,
                  backgroundColor: 'rgba(255, 255, 255, 0.025)',
                },
              }}
            >
              {/* Left: title + muted category & location */}
              <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={500}
                  noWrap
                  sx={{ color: tokens.textPrimary }}
                >
                  {complaint.title}
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  display="block"
                  sx={{ color: tokens.textMuted, mt: 0.25 }}
                >
                  #{complaint.id} · {complaint.category} · {complaint.building} – {complaint.area}
                  {showAssignee
                    ? ` · ${complaint.assigned_name || 'Unassigned'}`
                    : ''}
                </Typography>
              </Box>

              {/* Right: dot-pills + due label + optional action */}
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
                sx={{ flexShrink: 0 }}
              >
                <PriorityChip priority={complaint.priority} />
                <StatusChip status={complaint.status} />
                {isOverdue && <OverdueBadge />}
                <Typography
                  variant="caption"
                  sx={{
                    minWidth: 78,
                    textAlign: { xs: 'left', sm: 'right' },
                    color: isOverdue ? semantic.overdue.dot : tokens.textMuted,
                    fontWeight: isOverdue ? 500 : 400,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {complaint.status === 'resolved'
                    ? 'Resolved'
                    : `Due ${formatDate(complaint.due_at, 'MMM D')}`}
                </Typography>
                {actionNode && (
                  <Box
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    sx={{ ml: 0.5 }}
                  >
                    {actionNode}
                  </Box>
                )}
              </Stack>
            </Box>
          );
        })}
      </Stack>
    </Card>
  );
}
