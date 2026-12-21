import { Box, Button, Paper, Typography, alpha, useTheme } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

export default function ForbiddenPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();

  const homePath = ROLE_HOME_ROUTES[user?.role] || '/login';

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
            bgcolor: alpha(theme.palette.error.main, 0.12),
            color: 'error.main',
          }}
        >
          <LockOutlinedIcon sx={{ fontSize: 32 }} />
        </Box>
        <Typography variant="overline" color="error" fontWeight={700}>
          Error 403
        </Typography>
        <Typography variant="h5" component="h1" sx={{ mt: 0.5, mb: 1 }}>
          Access denied
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          You don&apos;t have permission to view this page. If you believe this is a
          mistake, contact your portal administrator.
        </Typography>
        <Button variant="contained" onClick={() => navigate(homePath, { replace: true })}>
          Go to my home page
        </Button>
      </Paper>
    </Box>
  );
}
