import { Chip, alpha, useTheme } from '@mui/material';
import { formatStatus } from '../../utils/formatters';

export default function StatusChip({ status, size = 'small' }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const colorSet =
    theme.palette.semantic?.status?.[status] || theme.palette.semantic?.status?.pending;

  return (
    <Chip
      size={size}
      label={formatStatus(status)}
      sx={{
        fontWeight: 600,
        backgroundColor: isDark ? alpha(colorSet.main, 0.2) : colorSet.light,
        color: isDark ? alpha(colorSet.light, 0.95) : colorSet.text,
        border: `1px solid ${alpha(colorSet.main, isDark ? 0.45 : 0.25)}`,
        '& .MuiChip-label': {
          px: 1.25,
        },
      }}
    />
  );
}
