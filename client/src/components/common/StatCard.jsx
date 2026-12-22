import { Box, Card, CardContent, Stack, Typography, alpha, useTheme } from '@mui/material';

export default function StatCard({
  icon: Icon,
  label,
  value,
  color = 'primary',
  subtitle,
  variant = 'default',
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isHero = variant === 'hero';
  const { surfaces } = theme.palette;

  const resolvedColor = theme.palette[color]?.main || color || theme.palette.primary.main;

  return (
    <Card
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        ...(isHero
          ? {
              backgroundColor: surfaces.heroBg,
              backgroundImage: `linear-gradient(135deg, ${surfaces.heroSheen} 0%, ${surfaces.heroBg} 60%)`,
              color: surfaces.heroText,
              border: `1px solid ${alpha('#FFFFFF', 0.10)}`,
              backdropFilter: 'none',
              boxShadow: isDark
                ? '0 12px 30px rgba(0, 0, 0, 0.45)'
                : '0 12px 30px rgba(11, 31, 58, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
            }
          : {}),
      }}
    >
      {/* Faint dotted accent in the top-right corner of the hero card */}
      {isHero && (
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 110,
            height: 90,
            backgroundImage: `radial-gradient(${surfaces.heroDot} 1.3px, transparent 1.3px)`,
            backgroundSize: '12px 12px',
            maskImage: 'radial-gradient(circle at top right, black 25%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(circle at top right, black 25%, transparent 78%)',
            pointerEvents: 'none',
          }}
        />
      )}

      <CardContent sx={{ p: 2.5, position: 'relative' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isHero
                ? alpha(surfaces.heroAccent, 0.14)
                : alpha(resolvedColor, isDark ? 0.18 : 0.10),
              color: isHero ? surfaces.heroAccent : resolvedColor,
              border: isHero ? `1px solid ${alpha(surfaces.heroAccent, 0.25)}` : 'none',
            }}
          >
            {Icon && <Icon sx={{ fontSize: 24 }} />}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{
                color: isHero ? alpha('#FFFFFF', 0.78) : 'text.secondary',
                fontWeight: 500,
              }}
            >
              {label}
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                lineHeight: 1.2,
                mt: 0.25,
                color: isHero ? surfaces.heroText : 'text.primary',
              }}
            >
              {value ?? 0}
            </Typography>
            {subtitle && (
              <Typography
                variant="caption"
                sx={{ color: isHero ? alpha('#FFFFFF', 0.68) : 'text.secondary' }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
