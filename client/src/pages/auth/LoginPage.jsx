import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import HomeWorkRoundedIcon from '@mui/icons-material/HomeWorkRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { getErrorMessage } from '../../api/axios';
import { DEMO_ACCOUNTS, ROLE_HOME_ROUTES } from '../../utils/constants';

export default function LoginPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const notify = useNotify();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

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
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      notify.success(`Welcome back, ${user.full_name}!`);
      const destination =
        location.state?.from?.pathname || ROLE_HOME_ROUTES[user.role] || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      notify.error(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
  };

  return (
    <Grid container sx={{ minHeight: '100vh' }}>
      {/* Brand Panel */}
      <Grid
        item
        xs={12}
        md={6}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          p: { xs: 4, sm: 6, md: 8 },
          color: '#ffffff',
          background:
            'linear-gradient(140deg, #312e81 0%, #4f46e5 50%, #0284c7 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle decorative circles */}
        <Box
          sx={{
            position: 'absolute',
            width: 360,
            height: 360,
            borderRadius: '50%',
            background: alpha('#ffffff', 0.06),
            top: -100,
            right: -100,
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: alpha('#38bdf8', 0.14),
            bottom: -60,
            left: -60,
            pointerEvents: 'none',
          }}
        />

        <Box sx={{ position: 'relative', maxWidth: 460 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: alpha('#ffffff', 0.18),
              }}
            >
              <HomeWorkRoundedIcon />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              MaintainHub
            </Typography>
          </Stack>

          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.025em',
              fontSize: { xs: '1.9rem', sm: '2.5rem' },
              lineHeight: 1.15,
              mb: 2,
            }}
          >
            Residential care, tracked from report to resolution.
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: alpha('#ffffff', 0.86), mb: 4, lineHeight: 1.65 }}
          >
            Submit maintenance requests, monitor live SLA status, collaborate with
            facility staff, and resolve issues faster across every building.
          </Typography>

          <Stack spacing={1.5}>
            {[
              'Role-based dashboards for residents, staff, and admins',
              'Real-time status tracking with resolution notes',
              'Clear priority levels and overdue SLA alerts',
            ].map((item) => (
              <Stack direction="row" spacing={1.25} alignItems="center" key={item}>
                <CheckCircleOutlineRoundedIcon
                  fontSize="small"
                  sx={{ color: '#a5f3fc' }}
                />
                <Typography variant="body2" sx={{ color: alpha('#ffffff', 0.92) }}>
                  {item}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Grid>

      {/* Form Panel */}
      <Grid
        item
        xs={12}
        md={6}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, sm: 5 },
          backgroundColor: 'background.default',
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 440 }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography variant="h5" component="h1" gutterBottom>
              Sign in
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter your portal credentials to access your account.
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.25}>
                <TextField
                  label="Email address"
                  type="email"
                  name="email"
                  autoComplete="email"
                  fullWidth
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  fullWidth
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  error={Boolean(errors.password)}
                  helperText={errors.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon />
                          ) : (
                            <VisibilityOutlinedIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  startIcon={
                    submitting ? <CircularProgress size={18} color="inherit" /> : null
                  }
                >
                  {submitting ? 'Signing in...' : 'Sign in'}
                </Button>
              </Stack>
            </Box>

            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3 }}>
              New resident?{' '}
              <Link component={RouterLink} to="/register" fontWeight={600} underline="hover">
                Create an account
              </Link>
            </Typography>

            <Divider sx={{ my: 2.5 }} />

            {/* Collapsible Demo Accounts */}
            <Box>
              <Button
                fullWidth
                size="small"
                color="inherit"
                onClick={() => setShowDemo((prev) => !prev)}
                endIcon={showDemo ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
                sx={{ justifyContent: 'space-between', color: 'text.secondary' }}
                aria-expanded={showDemo}
              >
                Demo accounts
              </Button>
              <Collapse in={showDemo}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 1, mb: 1.25 }}
                >
                  Click an account below to autofill (password:{' '}
                  <strong>Password123!</strong>).
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {DEMO_ACCOUNTS.map((account) => (
                    <Chip
                      key={account.email}
                      label={`${account.role}`}
                      onClick={() => fillDemoAccount(account)}
                      variant="outlined"
                      clickable
                      sx={{
                        borderColor: alpha(theme.palette.primary.main, 0.35),
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        },
                      }}
                    />
                  ))}
                </Stack>
              </Collapse>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
