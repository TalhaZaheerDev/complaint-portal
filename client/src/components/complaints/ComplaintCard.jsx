import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import { useNavigate } from 'react-router-dom';
import { OverdueBadge, PriorityChip, StatusChip } from '../common';
import { formatDate } from '../../utils/formatters';

export default function ComplaintCard({ complaint, showAssignee = true, renderActions }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isOverdue = Boolean(complaint.is_overdue);
  const actions = renderActions ? renderActions(complaint) : null;

  return (
    <Card
      sx={{
        borderColor: isOverdue
          ? alpha(theme.palette.semantic.overdue.main, 0.45)
          : theme.palette.divider,
      }}
    >
      <CardActionArea onClick={() => navigate(`/complaints/${complaint.id}`)}>
        <CardContent sx={{ p: 2.25 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
            sx={{ mb: 1 }}
          >
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              #{complaint.id}
            </Typography>
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
              {isOverdue && <OverdueBadge />}
              <PriorityChip priority={complaint.priority} />
              <StatusChip status={complaint.status} />
            </Stack>
          </Stack>

          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.25 }}>
            {complaint.title}
          </Typography>

          <Stack spacing={0.75} sx={{ color: 'text.secondary' }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <CategoryOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">{complaint.category}</Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">
                {complaint.building} &ndash; {complaint.area}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="center">
                <CalendarTodayOutlinedIcon sx={{ fontSize: 15 }} />
                <Typography
                  variant="caption"
                  color={isOverdue ? 'error.main' : 'text.secondary'}
                  fontWeight={isOverdue ? 600 : 400}
                >
                  Due {formatDate(complaint.due_at)}
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {formatDate(complaint.created_at)}
              </Typography>
            </Stack>

            {showAssignee && (
              <Stack direction="row" spacing={1} alignItems="center">
                <PersonOutlineRoundedIcon sx={{ fontSize: 16 }} />
                <Typography variant="caption">
                  {complaint.assigned_name ? `Assigned to ${complaint.assigned_name}` : 'Unassigned'}
                </Typography>
              </Stack>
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
