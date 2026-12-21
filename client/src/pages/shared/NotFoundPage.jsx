import { Box, Button, Paper, Typography, alpha, useTheme } from '@mui/material';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

export default function NotFoundPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const homePath = isAuthenticated ? ROLE_HOME_ROUTES[user?.role] || '/' : '/login';

  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Paper sx={{ p: { xs: 4, sm: 5 }, maxWidth: 460, textAlign: 'center' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            mx: 'auto',
            mb: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            color: 'primary.main',
          }}
        >
          <SearchOffRoundedIcon sx={{ fontSize: 32 }} />
        </Box>
        <Typography variant="overline" color="primary" fontWeight={700}>
          Error 404
        </Typography>
        <Typography variant="h5" component="h1" sx={{ mt: 0.5, mb: 1 }}>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </Typography>
        <Button variant="contained" onClick={() => navigate(homePath, { replace: true })}>
          {isAuthenticated ? 'Back to home' : 'Back to sign in'}
        </Button>
      </Paper>
    </Box>
  );
}
