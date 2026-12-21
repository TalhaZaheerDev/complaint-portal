import { Box, Card, CardContent, Stack, Typography, alpha, useTheme } from '@mui/material';

export default function StatCard({ icon: Icon, label, value, color = 'primary', subtitle }) {
  const theme = useTheme();
  const resolvedColor = theme.palette[color]?.main || color || theme.palette.primary.main;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: alpha(resolvedColor, 0.12),
              color: resolvedColor,
            }}
          >
            {Icon && <Icon sx={{ fontSize: 24 }} />}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" noWrap>
              {label}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.2, mt: 0.25 }}>
              {value ?? 0}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
