import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { getErrorMessage } from '../../api/axios';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import AuthLayout, { authLabelSx, getAuthInputSx } from './components/AuthLayout';
import PasswordField from './components/PasswordField';
import DemoAccounts from './components/DemoAccounts';

export default function LoginPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const notify = useNotify();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      notify.success(`Welcome back, ${user.full_name}!`);
      const destination =
        location.state?.from?.pathname || ROLE_HOME_ROUTES[user.role] || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Invalid email or password.');
      setApiError(message);
      notify.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSelect = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setApiError('');
  };

  return (
    <AuthLayout maxWidth={400}>
      <Box sx={{ mb: 3.5 }}>
        <Typography
          component="h1"
          sx={{
            fontSize: '1.6rem',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'text.primary',
            mb: 0.75,
          }}
        >
          Welcome back
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Sign in with your account to view and manage requests.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.5}>
          <Box>
            <Typography component="label" htmlFor="login-email" sx={authLabelSx}>
              Email address
            </Typography>
            <TextField
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              fullWidth
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                if (apiError) setApiError('');
              }}
              error={Boolean(errors.email)}
              helperText={errors.email}
              disabled={submitting}
              sx={getAuthInputSx(theme)}
            />
          </Box>

          <PasswordField
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              if (apiError) setApiError('');
            }}
            error={errors.password}
            disabled={submitting}
          />

          {apiError && (
            <Alert
              severity="error"
              sx={{
                borderRadius: '8px',
                backgroundColor: alpha(theme.palette.error.main, 0.08),
                color: theme.palette.mode === 'dark' ? '#fca5a5' : '#991b1b',
                border: `1px solid ${alpha(theme.palette.error.main, 0.25)}`,
                '& .MuiAlert-icon': { color: 'error.main' },
              }}
            >
              {apiError}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            disableElevation
            startIcon={
              submitting ? <CircularProgress size={16} color="inherit" /> : null
            }
            sx={{
              height: 44,
              borderRadius: '8px',
              fontSize: '0.9375rem',
              fontWeight: 600,
              boxShadow: 'none',
              transition: 'background-color 160ms ease',
              '&:hover': { boxShadow: 'none' },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
              },
            }}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </Stack>
      </Box>

      <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3 }}>
        Don&apos;t have an account?{' '}
        <Link
          component={RouterLink}
          to="/register"
          underline="hover"
          sx={{ fontWeight: 500, color: 'primary.main' }}
        >
          Create one
        </Link>
      </Typography>

      <DemoAccounts onSelect={handleDemoSelect} />
    </AuthLayout>
  );
}
