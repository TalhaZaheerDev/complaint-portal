import {
  Card,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { OverdueBadge, PriorityChip, StatusChip } from '../common';
import { formatDate } from '../../utils/formatters';

export default function ComplaintsTable({
  complaints,
  showAssignee = true,
  renderActions,
  footer,
}) {
  const navigate = useNavigate();
  const theme = useTheme();
  const hasActions = Boolean(renderActions);

  return (
    <Card>
      <TableContainer>
        <Table size="medium" aria-label="Complaints table">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, width: 68 }}>ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Priority</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Due</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
              {showAssignee && <TableCell sx={{ fontWeight: 600 }}>Assignee</TableCell>}
              {hasActions && (
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {complaints.map((complaint) => {
              const isOverdue = Boolean(complaint.is_overdue);
              return (
                <TableRow
                  key={complaint.id}
                  hover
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
                    cursor: 'pointer',
                    backgroundColor: isOverdue
                      ? alpha(
                          theme.palette.semantic.overdue.main,
                          theme.palette.mode === 'dark' ? 0.08 : 0.03
                        )
                      : 'inherit',
                  }}
                >
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      #{complaint.id}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 240 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {complaint.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {complaint.category}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {complaint.building} &ndash; {complaint.area}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <PriorityChip priority={complaint.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusChip status={complaint.status} />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography
                        variant="body2"
                        color={isOverdue ? 'error.main' : 'text.secondary'}
                        fontWeight={isOverdue ? 600 : 400}
                        noWrap
                      >
                        {formatDate(complaint.due_at)}
                      </Typography>
                      {isOverdue && <OverdueBadge />}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {formatDate(complaint.created_at)}
                    </Typography>
                  </TableCell>
                  {showAssignee && (
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {complaint.assigned_name || 'Unassigned'}
                      </Typography>
                    </TableCell>
                  )}
                  {hasActions && (
                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      sx={{ whiteSpace: 'nowrap' }}
                    >
                      {renderActions(complaint)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      {footer}
    </Card>
  );
}
