import { Box, Card, CardContent, Typography, useTheme } from '@mui/material';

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
    </Box>
  );
}
