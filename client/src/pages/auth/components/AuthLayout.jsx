import { Box, Card, CardContent, Typography, useTheme } from '@mui/material';

export const getAuthInputSx = (theme) => ({
  '& .MuiOutlinedInput-root': {
    height: 42,
    borderRadius: '12px',
    fontSize: '0.875rem',
    backgroundColor: theme.palette.tokens.inner,
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.tokens.border,
      borderWidth: '1px',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.tokens.borderHover,
      borderWidth: '1px',
    },
    '&.Mui-focused': {
      boxShadow: 'none',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.tokens.amberStart,
      borderWidth: '1px',
    },
  },
  '& .MuiOutlinedInput-input': {
    py: 1,
    px: 1.5,
  },
  '& .MuiFormHelperText-root': {
    mx: 0,
    mt: 0.5,
    fontSize: '0.75rem',
  },
});

export const authLabelSx = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 500,
  color: 'text.secondary',
  mb: 0.75,
};

export default function AuthLayout({ children, maxWidth = 400 }) {
  const theme = useTheme();
  const { tokens } = theme.palette;

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2.5,
        py: 5,
      }}
    >
      <Typography
        component="div"
        sx={{
          fontFamily: theme.typography.h4.fontFamily,
          fontSize: '1.15rem',
          fontWeight: 500,
          letterSpacing: '-0.02em',
          color: tokens.textPrimary,
          mb: 3,
        }}
      >
        MaintainHub
      </Typography>

      <Card sx={{ width: '100%', maxWidth }}>
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          {children}
        </CardContent>
      </Card>

      <Typography
        variant="caption"
        sx={{ color: tokens.textMuted, mt: 3 }}
      >
        Web Engineering Project · Group 3
      </Typography>
    </Box>
  );
}
