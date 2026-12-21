import { Card, CardContent, Typography } from '@mui/material';
import { PageHeader } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

export default function AssignmentsPage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title="My Assignments"
        subtitle={`Signed in as ${user?.full_name || 'Staff'}`}
      />
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            Welcome, <strong>{user?.full_name}</strong>. Your assigned maintenance tasks
            and status updates will be built in Part 2/3.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
}
