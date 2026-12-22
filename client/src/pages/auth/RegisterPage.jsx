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
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { getErrorMessage } from '../../api/axios';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { FormField } from '../../components/common';
import AuthLayout from './components/AuthLayout';
import PasswordField from './components/PasswordField';

export default function RegisterPage() {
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
    if (!form.full_name.trim()) next.full_name = 'Full name is required.';
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    } else if (form.password.length < 8) {
      next.password = 'Minimum 8 characters.';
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
      notify.success('Account created.');
      navigate(ROLE_HOME_ROUTES[user.role] || '/my-complaints', { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Could not create your account.');
      setApiError(message);
      notify.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout maxWidth={400}>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 300, mb: 0.5 }}>
          Create account
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Resident registration.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2}>
          <FormField label="Full name" htmlFor="register-name" required>
            <TextField
              id="register-name"
              name="full_name"
              autoComplete="name"
              autoFocus
              fullWidth
              placeholder="Your full name"
              value={form.full_name}
              onChange={handleChange('full_name')}
              error={Boolean(errors.full_name)}
              helperText={errors.full_name}
              disabled={submitting}
            />
          </FormField>

          <FormField label="Email address" htmlFor="register-email" required>
            <TextField
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              fullWidth
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={Boolean(errors.email)}
              helperText={errors.email}
              disabled={submitting}
            />
          </FormField>

          <FormField label="Phone (optional)" htmlFor="register-phone">
            <TextField
              id="register-phone"
              name="phone"
              autoComplete="tel"
              fullWidth
              placeholder="03XX-XXXXXXX"
              value={form.phone}
              onChange={handleChange('phone')}
              disabled={submitting}
            />
          </FormField>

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

          <Typography
            variant="caption"
            sx={{ color: passwordLongEnough ? 'success.main' : 'text.secondary', mt: -0.5 }}
          >
            At least 8 characters
          </Typography>

          {apiError && <Alert severity="error">{apiError}</Alert>}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
            sx={{ height: 44, mt: 0.5 }}
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </Button>
        </Stack>
      </Box>

      <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2.5 }}>
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" underline="hover" color="primary.main">
          Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
