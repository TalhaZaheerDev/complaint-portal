import { Box, Typography, alpha } from '@mui/material';
import BrandPanel from './BrandPanel';

// Shared field styling for consistent 44px height, 8px radius, and blue focus ring
export const getAuthInputSx = (theme) => ({
  '& .MuiOutlinedInput-root': {
    height: 44,
    borderRadius: '8px',
    fontSize: '0.9375rem',
    transition: 'border-color 160ms ease, box-shadow 160ms ease',
    backgroundColor:
      theme.palette.mode === 'dark'
        ? alpha(theme.palette.brand.darkBg, 0.55)
        : '#FFFFFF',
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor:
        theme.palette.mode === 'dark'
          ? 'rgba(232, 238, 249, 0.16)'
          : 'rgba(15, 23, 42, 0.16)',
      borderWidth: '1px',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor:
        theme.palette.mode === 'dark'
          ? 'rgba(232, 238, 249, 0.32)'
          : 'rgba(15, 23, 42, 0.32)',
      borderWidth: '1px',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.primary.main,
      borderWidth: '1px',
    },
    '&.Mui-focused': {
      boxShadow: 'none',
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },
  '& .MuiOutlinedInput-input': {
    py: 1.25,
    px: 1.5,
  },
  '& .MuiFormHelperText-root': {
    mx: 0,
    mt: 0.75,
    fontSize: '0.78rem',
  },
});

export const authLabelSx = {
  display: 'block',
  fontSize: '0.84rem',
  fontWeight: 500,
  color: 'text.primary',
  mb: 0.75,
};

export default function AuthLayout({ children, maxWidth = 400 }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '45% 55%' },
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? theme.palette.brand.darkSurface : 'transparent',
      }}
    >
      <BrandPanel />

      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: { xs: 'calc(100vh - 65px)', md: '100vh' },
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark'
              ? theme.palette.brand.darkSurface
              : 'rgba(255, 255, 255, 0.82)',
          backdropFilter: (theme) =>
            theme.palette.mode === 'dark' ? 'none' : 'blur(10px)',
          px: { xs: 2.5, sm: 4, md: 6 },
          py: { xs: 4, md: 5 },
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth,
              animation: 'authFadeIn 190ms ease-out',
              '@keyframes authFadeIn': {
                from: { opacity: 0, transform: 'translateY(4px)' },
                to: { opacity: 1, transform: 'translateY(0)' },
              },
              '@media (prefers-reduced-motion: reduce)': {
                animation: 'none',
              },
            }}
          >
            {children}
          </Box>
        </Box>

        {/* <Box component="footer" sx={{ pt: 4, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Web Engineering Project | Group 3
          </Typography>
        </Box> */}
      </Box>
    </Box>
  );
}
