import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const homePath = ROLE_HOME_ROUTES[user?.role] || '/login';

  return (
    <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <CardContent sx={{ p: 3.5 }}>
          <Typography variant="overline" display="block" sx={{ color: 'error.main', mb: 0.5 }}>
            Error 403
          </Typography>
          <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
            Access denied
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            You do not have permission to view this page.
          </Typography>
          <Button variant="contained" onClick={() => navigate(homePath, { replace: true })}>
            Go home
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
