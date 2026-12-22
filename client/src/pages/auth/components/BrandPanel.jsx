import { Box, Stack, Typography, alpha, useTheme } from '@mui/material';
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
  const theme = useTheme();
  const { surfaces } = theme.palette;
  const panelBg = surfaces.heroBg;
  const accent = surfaces.heroAccent;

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
          bgcolor: panelBg,
          color: '#FFFFFF',
          borderBottom: `1px solid ${alpha('#FFFFFF', 0.1)}`,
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
            bgcolor: alpha(accent, 0.16),
            border: `1px solid ${alpha(accent, 0.28)}`,
            flexShrink: 0,
          }}
        >
          <HomeWorkOutlinedIcon sx={{ fontSize: 18, color: accent }} />
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.95rem', color: '#FFFFFF' }}>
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
          color: '#FFFFFF',
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: panelBg,
          backgroundImage: `linear-gradient(145deg, ${surfaces.heroSheen} 0%, ${panelBg} 58%), radial-gradient(${surfaces.heroDot} 1.25px, transparent 1.25px)`,
          backgroundSize: '100% 100%, 24px 24px',
        }}
      >
        {/* Top brand mark */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ position: 'relative' }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(accent, 0.16),
              border: `1px solid ${alpha(accent, 0.28)}`,
            }}
          >
            <HomeWorkOutlinedIcon sx={{ fontSize: 20, color: accent }} />
          </Box>
          <Typography
            sx={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.01em', color: '#FFFFFF' }}
          >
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
              color: '#FFFFFF',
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
              color: alpha('#FFFFFF', 0.76),
              mb: 5,
            }}
          >
            A structured workspace for residents, facility staff, and administrators to
            coordinate repairs and keep every building on schedule.
          </Typography>

          <Stack spacing={2}>
            {FEATURES.map(({ icon: Icon, label }) => (
              <Stack direction="row" spacing={1.5} alignItems="center" key={label}>
                <Icon sx={{ fontSize: 20, color: accent }} />
                <Typography
                  sx={{
                    fontWeight: 400,
                    fontSize: '0.9rem',
                    color: alpha('#FFFFFF', 0.88),
                  }}
                >
                  {label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Bottom quiet caption */}
        <Box sx={{ position: 'relative' }}>
          <Typography sx={{ fontSize: '0.78rem', color: alpha('#FFFFFF', 0.56) }}>
            Internal Operations &amp; Resident Support
          </Typography>
        </Box>
      </Box>
    </>
  );
}
