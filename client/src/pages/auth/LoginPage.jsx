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
} from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { getErrorMessage } from '../../api/axios';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { FormField } from '../../components/common';
import AuthLayout from './components/AuthLayout';
import PasswordField from './components/PasswordField';
import DemoAccounts from './components/DemoAccounts';

export default function LoginPage() {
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
      notify.success(`Signed in as ${user.full_name}.`);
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
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 300, mb: 0.5 }}>
          Sign in
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Enter your credentials to continue.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2}>
          <FormField label="Email address" htmlFor="login-email" required>
            <TextField
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              fullWidth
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
            />
          </FormField>

          <PasswordField
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              if (apiError) setApiError('');
            }}
            error={errors.password}
            disabled={submitting}
          />

          {apiError && <Alert severity="error">{apiError}</Alert>}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
            sx={{ height: 44, mt: 0.5 }}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </Stack>
      </Box>

      <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2.5 }}>
        No account?{' '}
        <Link component={RouterLink} to="/register" underline="hover" color="primary.main">
          Create one
        </Link>
      </Typography>

      <DemoAccounts onSelect={handleDemoSelect} />
    </AuthLayout>
  );
}
