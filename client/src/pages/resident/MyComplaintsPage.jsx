import { Card, CardContent, Typography } from '@mui/material';
import { PageHeader } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

export default function MyComplaintsPage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title="My Complaints"
        subtitle={`Signed in as ${user?.full_name || 'Resident'}`}
      />
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            Welcome, <strong>{user?.full_name}</strong>. Your complaint list and status
            tracking will be built in Part 2.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
}
