import { Card, Stack, useMediaQuery, useTheme } from '@mui/material';
import ComplaintCard from './ComplaintCard';
import ComplaintsTable from './ComplaintsTable';

export default function ComplaintsList({
  complaints,
  showAssignee = true,
  renderActions,
  footer,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (isMobile) {
    return (
      <Stack spacing={1.75}>
        {complaints.map((complaint) => (
          <ComplaintCard
            key={complaint.id}
            complaint={complaint}
            showAssignee={showAssignee}
            renderActions={renderActions}
          />
        ))}
        {footer && <Card>{footer}</Card>}
      </Stack>
    );
  }

  return (
    <ComplaintsTable
      complaints={complaints}
      showAssignee={showAssignee}
      renderActions={renderActions}
      footer={footer}
    />
  );
}
