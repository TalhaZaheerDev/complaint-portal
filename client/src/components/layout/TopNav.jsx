import { useState } from 'react';
import {
  Avatar,
  Box,
  ButtonBase,
  Divider,
  Menu,
  MenuItem,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLES, ROLE_HOME_ROUTES } from '../../utils/constants';
import { formatRole, getInitials } from '../../utils/formatters';

const NAV_BY_ROLE = {
  [ROLES.RESIDENT]: [
    { label: 'My Complaints', path: '/my-complaints' },
    { label: 'New Complaint', path: '/complaints/new' },
  ],
  [ROLES.STAFF]: [
    { label: 'My Assignments', path: '/assignments' },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Complaints', path: '/complaints' },
    { label: 'Staff', path: '/staff' },
    { label: 'Settings', path: '/settings' },
  ],
};

export default function TopNav() {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const items = NAV_BY_ROLE[user?.role] || [];
  const { tokens } = theme.palette;

  // Match active tab cleanly; exact match preferred so /complaints/new highlights New Complaint
  const activeTab = (() => {
    const exact = items.find((item) => location.pathname === item.path);
    if (exact) return exact.path;
    const prefix = items.find((item) => location.pathname.startsWith(`${item.path}/`));
    if (prefix) return prefix.path;
    return false;
  })();

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (t) => t.zIndex.appBar,
        backgroundColor: 'rgba(10, 10, 12, 0.86)',
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <Box sx={{ maxWidth: 1280, mx: 'auto', px: { xs: 2, sm: 3 } }}>
        {/* Main row: Wordmark | Desktop Tabs | User Pill */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 58,
            gap: 2,
          }}
        >
          <ButtonBase
            onClick={() => navigate(ROLE_HOME_ROUTES[user?.role] || '/')}
            sx={{
              borderRadius: 1,
              py: 0.5,
              flexShrink: 0,
            }}
          >
            <Typography
              component="span"
              sx={{
                fontFamily: theme.typography.h4.fontFamily,
                fontSize: '1.05rem',
                fontWeight: 500,
                letterSpacing: '-0.02em',
                color: tokens.textPrimary,
              }}
            >
              MaintainHub
            </Typography>
          </ButtonBase>

          {/* Desktop centered tabs */}
          <Box
            component="nav"
            aria-label="Primary navigation"
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              flex: 1,
              justifyContent: 'center',
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_e, nextPath) => navigate(nextPath)}
              sx={{ minHeight: 58 }}
            >
              {items.map((item) => (
                <Tab
                  key={item.path}
                  value={item.path}
                  label={item.label}
                  disableRipple
                />
              ))}
            </Tabs>
          </Box>

          {/* User pill */}
          <ButtonBase
            onClick={(e) => setAnchorEl(e.currentTarget)}
            aria-label="Open account menu"
            aria-controls={anchorEl ? 'user-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={anchorEl ? 'true' : undefined}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              pl: 0.5,
              pr: 1.25,
              py: 0.5,
              borderRadius: 999,
              backgroundColor: tokens.pillBg,
              border: `1px solid ${tokens.border}`,
              transition: 'border-color 150ms ease',
              flexShrink: 0,
              '&:hover': {
                borderColor: tokens.borderHover,
              },
            }}
          >
            <Avatar
              sx={{
                width: 26,
                height: 26,
                fontSize: '0.7rem',
                fontWeight: 600,
                bgcolor: tokens.inner,
                color: tokens.textPrimary,
                border: `1px solid ${tokens.borderHover}`,
              }}
            >
              {getInitials(user?.full_name)}
            </Avatar>
            <Typography
              variant="body2"
              noWrap
              sx={{
                maxWidth: { xs: 110, sm: 160 },
                fontSize: '0.8125rem',
                fontWeight: 500,
                color: tokens.textPrimary,
              }}
            >
              {user?.full_name}
            </Typography>
            <KeyboardArrowDownRoundedIcon
              sx={{ fontSize: 16, color: tokens.textMuted }}
            />
          </ButtonBase>

          <Menu
            id="user-menu"
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{
              paper: { sx: { minWidth: 190, mt: 1 } },
            }}
          >
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography variant="body2" fontWeight={500} noWrap>
                {user?.full_name}
              </Typography>
              <Typography variant="caption" sx={{ color: tokens.textMuted }} display="block">
                {formatRole(user?.role)}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ fontSize: '0.875rem', py: 1 }}>
              Log out
            </MenuItem>
          </Menu>
        </Box>

        {/* Mobile scrollable tab row */}
        <Box
          component="nav"
          aria-label="Mobile navigation"
          sx={{
            display: { xs: 'block', md: 'none' },
            borderTop: `1px solid ${tokens.border}`,
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(_e, nextPath) => navigate(nextPath)}
            variant="scrollable"
            scrollButtons={false}
            sx={{ minHeight: 44 }}
          >
            {items.map((item) => (
              <Tab
                key={item.path}
                value={item.path}
                label={item.label}
                disableRipple
                sx={{ minHeight: 44, py: 1 }}
              />
            ))}
          </Tabs>
        </Box>
      </Box>
    </Box>
  );
}
