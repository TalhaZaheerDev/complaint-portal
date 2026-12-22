import { Box, Chip, alpha, useTheme } from '@mui/material';

export default function OverdueBadge({ size = 'small', label = 'Overdue' }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const overdue = theme.palette.semantic.overdue;

  return (
    <Chip
      size={size}
      icon={
        <Box
          component="span"
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: overdue.main,
            ml: '10px !important',
            mr: '-4px !important',
            flexShrink: 0,
          }}
        />
      }
      label={label}
      sx={{
        fontWeight: 700,
        borderRadius: 9999,
        backgroundColor: isDark ? overdue.dark : overdue.light,
        color: isDark ? overdue.darkText : overdue.text,
        border: `1px solid ${alpha(overdue.main, isDark ? 0.5 : 0.3)}`,
        '& .MuiChip-label': {
          px: 1.25,
        },
      }}
    />
  );
}
