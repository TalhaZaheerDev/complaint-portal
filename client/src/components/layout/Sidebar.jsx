import {
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import HomeWorkRoundedIcon from '@mui/icons-material/HomeWorkRounded';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import { formatRole } from '../../utils/formatters';

export const DRAWER_WIDTH = 256;

const NAV_ITEMS_BY_ROLE = {
  [ROLES.RESIDENT]: [
    { label: 'My Complaints', path: '/my-complaints', icon: AssignmentOutlinedIcon },
    { label: 'New Complaint', path: '/complaints/new', icon: AddCircleOutlineRoundedIcon },
  ],
  [ROLES.STAFF]: [
    { label: 'My Assignments', path: '/assignments', icon: EngineeringOutlinedIcon },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', path: '/dashboard', icon: DashboardOutlinedIcon },
    { label: 'All Complaints', path: '/complaints', icon: FormatListBulletedRoundedIcon },
  ],
};

function SidebarContent({ onNavigate }) {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const items = NAV_ITEMS_BY_ROLE[user?.role] || [];

  const handleClick = (path) => {
    navigate(path);
    if (onNavigate) onNavigate();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2.5, py: 2.25 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.palette.surfaces.activeNavBg,
            color: theme.palette.surfaces.activeNavIcon,
            flexShrink: 0,
          }}
        >
          <HomeWorkRoundedIcon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }} noWrap>
            MaintainHub
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {formatRole(user?.role)} Portal
          </Typography>
        </Box>
      </Stack>

      <Divider />

      <Box sx={{ flex: 1, px: 1.5, py: 2 }} component="nav" aria-label="Main navigation">
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ px: 1.5, fontWeight: 600, letterSpacing: '0.08em' }}
        >
          Menu
        </Typography>
        <List sx={{ mt: 0.5 }}>
          {items.map(({ label, path, icon: Icon }) => {
            const isActive =
              location.pathname === path || location.pathname.startsWith(`${path}/`);

            return (
              <ListItem key={path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  selected={isActive}
                  onClick={() => handleClick(path)}
                  aria-current={isActive ? 'page' : undefined}
                  sx={{
                    borderRadius: 9999,
                    py: 1.05,
                    px: 1.75,
                    transition: 'background-color 160ms ease, color 160ms ease',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    },
                    '&.Mui-selected': {
                      backgroundColor: theme.palette.surfaces.activeNavBg,
                      color: theme.palette.surfaces.activeNavText,
                      '&:hover': {
                        backgroundColor: theme.palette.mode === 'dark'
                          ? alpha(theme.palette.surfaces.activeNavBg, 0.85)
                          : theme.palette.brand.navySheen,
                      },
                      '& .MuiListItemIcon-root': {
                        color: theme.palette.surfaces.activeNavIcon,
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 38, color: 'text.secondary' }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: isActive ? 600 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />
      <Box sx={{ px: 2.5, py: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Residential Complaint &amp; Maintenance Portal
        </Typography>
      </Box>
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onMobileClose }) {
  return (
    <Box
      component="aside"
      sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
    >
      {/* Mobile temporary drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            backgroundColor: (theme) => theme.palette.surfaces.overlayPaper,
          },
        }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>

      {/* Desktop permanent drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark'
                ? theme.palette.background.paper
                : 'rgba(255, 255, 255, 0.72)',
            backdropFilter: (theme) =>
              theme.palette.mode === 'dark' ? 'none' : 'blur(12px)',
            borderRight: (theme) => `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        <SidebarContent />
      </Drawer>
    </Box>
  );
}
