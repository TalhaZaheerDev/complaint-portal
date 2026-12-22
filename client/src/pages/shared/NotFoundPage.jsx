import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const homePath = isAuthenticated ? ROLE_HOME_ROUTES[user?.role] || '/' : '/login';

  return (
    <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <CardContent sx={{ p: 3.5 }}>
          <Typography variant="overline" display="block" sx={{ mb: 0.5 }}>
            Error 404
          </Typography>
          <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
            Page not found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            The requested route does not exist or has been moved.
          </Typography>
          <Button variant="contained" onClick={() => navigate(homePath, { replace: true })}>
            {isAuthenticated ? 'Go home' : 'Sign in'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
