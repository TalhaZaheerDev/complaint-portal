import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Link,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { getErrorMessage } from '../../api/axios';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import AuthLayout, { authLabelSx, getAuthInputSx } from './components/AuthLayout';
import PasswordField from './components/PasswordField';

export default function RegisterPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { register } = useAuth();
  const notify = useNotify();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordLongEnough = form.password.length >= 8;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) {
      next.full_name = 'Full name is required.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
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
      const user = await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      notify.success('Account created! Welcome to Residential Portal.');
      navigate(ROLE_HOME_ROUTES[user.role] || '/my-complaints', { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Could not create your account.');
      setApiError(message);
      notify.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputSx = getAuthInputSx(theme);

  return (
    <AuthLayout maxWidth={460}>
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
          Create account
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Register as a resident to submit and track maintenance requests.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.25}>
          <Box>
            <Typography component="label" htmlFor="register-name" sx={authLabelSx}>
              Full name
            </Typography>
            <TextField
              id="register-name"
              name="full_name"
              autoComplete="name"
              autoFocus
              fullWidth
              required
              placeholder="Your full name"
              value={form.full_name}
              onChange={handleChange('full_name')}
              error={Boolean(errors.full_name)}
              helperText={errors.full_name}
              disabled={submitting}
              sx={inputSx}
            />
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography component="label" htmlFor="register-email" sx={authLabelSx}>
                Email address
              </Typography>
              <TextField
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                fullWidth
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange('email')}
                error={Boolean(errors.email)}
                helperText={errors.email}
                disabled={submitting}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography component="label" htmlFor="register-phone" sx={authLabelSx}>
                Phone (optional)
              </Typography>
              <TextField
                id="register-phone"
                name="phone"
                autoComplete="tel"
                fullWidth
                placeholder="03XX-XXXXXXX"
                value={form.phone}
                onChange={handleChange('phone')}
                disabled={submitting}
                sx={inputSx}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <PasswordField
                id="register-password"
                label="Password"
                name="password"
                autoComplete="new-password"
                placeholder="8+ characters"
                value={form.password}
                onChange={handleChange('password')}
                error={errors.password}
                disabled={submitting}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <PasswordField
                id="register-confirm"
                label="Confirm password"
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                error={errors.confirmPassword}
                disabled={submitting}
              />
            </Grid>
          </Grid>

          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: -0.75 }}>
            <CheckCircleOutlineRoundedIcon
              sx={{
                fontSize: 15,
                color: passwordLongEnough ? 'success.main' : 'text.disabled',
                transition: 'color 150ms ease',
              }}
            />
            <Typography
              variant="caption"
              sx={{
                color: passwordLongEnough ? 'success.main' : 'text.secondary',
                fontWeight: passwordLongEnough ? 500 : 400,
                transition: 'color 150ms ease',
              }}
            >
              At least 8 characters
            </Typography>
          </Stack>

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
            {submitting ? 'Creating account...' : 'Create account'}
          </Button>
        </Stack>
      </Box>

      <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3 }}>
        Already have an account?{' '}
        <Link
          component={RouterLink}
          to="/login"
          underline="hover"
          sx={{ fontWeight: 500, color: 'primary.main' }}
        >
          Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
