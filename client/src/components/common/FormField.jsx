import { Box, Typography, useTheme } from '@mui/material';

/**
 * Shared label-above-input wrapper so every form field has identical
 * 13px secondary label, muted amber required marker, and 6px vertical gap.
 */
export default function FormField({ label, htmlFor, required = false, children, sx }) {
  const theme = useTheme();
  const { tokens } = theme.palette;

  return (
    <Box sx={{ width: '100%', ...sx }}>
      {label && (
        <Typography
          component="label"
          htmlFor={htmlFor}
          sx={{
            display: 'block',
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: tokens.textSecondary,
            mb: '6px',
            lineHeight: 1.3,
          }}
        >
          {label}
          {required && (
            <Box
              component="span"
              aria-hidden="true"
              sx={{ color: tokens.amberMuted, ml: 0.5 }}
            >
              *
            </Box>
          )}
        </Typography>
      )}
      {children}
    </Box>
  );
}
