import { Box, Stack, Typography, alpha } from '@mui/material';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';

const FEATURES = [
  { icon: EditNoteOutlinedIcon, label: 'Report issues in seconds' },
  { icon: TimelineOutlinedIcon, label: 'Track every status change' },
  { icon: ScheduleOutlinedIcon, label: 'Never miss a deadline' },
];

export default function BrandPanel() {
  return (
    <>
      {/* Slim header for mobile and tablet */}
      <Box
        component="header"
        sx={{
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          gap: 1.5,
          px: { xs: 2.5, sm: 4 },
          py: 2,
          bgcolor: '#1e2652',
          color: '#ffffff',
          borderBottom: `1px solid ${alpha('#ffffff', 0.1)}`,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha('#ffffff', 0.14),
            border: `1px solid ${alpha('#ffffff', 0.2)}`,
            flexShrink: 0,
          }}
        >
          <HomeWorkOutlinedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
          Residential Portal
        </Typography>
      </Box>

      {/* Full brand panel for desktop */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          minHeight: '100vh',
          px: { md: 5, lg: 7 },
          py: { md: 5, lg: 6 },
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(160deg, #1b224a 0%, #273168 100%)',
          // Faint geometric grid texture for calm B2B structure
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            pointerEvents: 'none',
          },
        }}
      >
        {/* Top brand mark */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ position: 'relative' }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha('#ffffff', 0.12),
              border: `1px solid ${alpha('#ffffff', 0.18)}`,
            }}
          >
            <HomeWorkOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Typography sx={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.01em' }}>
            Residential Portal
          </Typography>
        </Stack>

        {/* Middle headline + supporting sentence */}
        <Box sx={{ position: 'relative', maxWidth: 400 }}>
          <Typography
            component="h2"
            sx={{
              fontWeight: 600,
              fontSize: { md: '1.85rem', lg: '2.15rem' },
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              mb: 2,
            }}
          >
            Maintenance requests, handled.
          </Typography>
          <Typography
            sx={{
              fontWeight: 400,
              fontSize: '0.975rem',
              lineHeight: 1.65,
              color: alpha('#ffffff', 0.78),
              mb: 5,
            }}
          >
            A structured workspace for residents, facility staff, and administrators to
            coordinate repairs and keep every building on schedule.
          </Typography>

          <Stack spacing={2}>
            {FEATURES.map(({ icon: Icon, label }) => (
              <Stack direction="row" spacing={1.5} alignItems="center" key={label}>
                <Icon sx={{ fontSize: 20, color: alpha('#ffffff', 0.85) }} />
                <Typography
                  sx={{
                    fontWeight: 400,
                    fontSize: '0.9rem',
                    color: alpha('#ffffff', 0.88),
                  }}
                >
                  {label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Spacer for balanced vertical alignment */}
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontSize: '0.78rem', color: alpha('#ffffff', 0.5) }}>
            Internal Operations &amp; Resident Support
          </Typography>
        </Box>
      </Box>
    </>
  );
}
