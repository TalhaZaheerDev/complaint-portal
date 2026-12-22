import { Card, CardContent, Typography, useTheme } from '@mui/material';

export default function StatCard({ label, value, subtitle, helper, highlight = false }) {
  const theme = useTheme();
  const { tokens } = theme.palette;
  const meta = helper || subtitle;

  return (
    <Card
      sx={{
        height: '100%',
        minHeight: 100,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        borderColor: highlight ? 'rgba(247, 192, 74, 0.28)' : tokens.border,
      }}
    >
      <CardContent sx={{ p: '16px 20px !important' }}>
        <Typography
          variant="caption"
          display="block"
          noWrap
          sx={{
            color: tokens.textMuted,
            fontSize: '0.75rem',
            fontWeight: 500,
            mb: 0.75,
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontFamily: theme.typography.h4.fontFamily,
            fontSize: { xs: '1.65rem', sm: '1.85rem' },
            fontWeight: 500,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: tokens.textPrimary,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value ?? 0}
        </Typography>
        {meta && (
          <Typography
            variant="caption"
            display="block"
            sx={{ color: tokens.textSecondary, mt: 0.5 }}
          >
            {meta}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
