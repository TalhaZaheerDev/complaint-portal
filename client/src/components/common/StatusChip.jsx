import { Box, Chip, alpha, useTheme } from '@mui/material';
import { formatStatus } from '../../utils/formatters';

export default function StatusChip({ status, size = 'small' }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const colorSet =
    theme.palette.semantic?.status?.[status] || theme.palette.semantic?.status?.pending;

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
            bgcolor: colorSet.main,
            ml: '10px !important',
            mr: '-4px !important',
            flexShrink: 0,
          }}
        />
      }
      label={formatStatus(status)}
      sx={{
        fontWeight: 600,
        borderRadius: 9999,
        backgroundColor: isDark ? colorSet.dark : colorSet.light,
        color: isDark ? colorSet.darkText : colorSet.text,
        border: `1px solid ${alpha(colorSet.main, isDark ? 0.42 : 0.26)}`,
        '& .MuiChip-label': {
          px: 1.25,
        },
      }}
    />
  );
}
