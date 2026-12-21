import { Card, CardContent, Typography } from '@mui/material';
import { PageHeader } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

export default function AllComplaintsPage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title="All Complaints"
        subtitle={`Signed in as ${user?.full_name || 'Admin'}`}
      />
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            The admin complaint management table and staff assignment controls will be
            built in Part 3.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
}
