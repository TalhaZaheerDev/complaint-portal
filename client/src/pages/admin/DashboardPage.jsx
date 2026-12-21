import { Card, CardContent, Typography } from '@mui/material';
import { PageHeader } from '../../components/common';
import { useAuth } from '../../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Signed in as ${user?.full_name || 'Admin'}`}
      />
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            Welcome, <strong>{user?.full_name}</strong>. Summary KPIs and Recharts
            analytics will be built in Part 3.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
}
