import { Chip, alpha, useTheme } from '@mui/material';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import { formatPriority } from '../../utils/formatters';

export default function PriorityChip({ priority, size = 'small', showIcon = false }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const colorSet =
    theme.palette.semantic?.priority?.[priority] || theme.palette.semantic?.priority?.low;

  return (
    <Chip
      size={size}
      icon={showIcon ? <FlagOutlinedIcon sx={{ fontSize: 15, color: 'inherit !important' }} /> : undefined}
      label={formatPriority(priority)}
      sx={{
        fontWeight: 600,
        backgroundColor: isDark ? alpha(colorSet.main, 0.2) : colorSet.light,
        color: isDark ? alpha(colorSet.light, 0.95) : colorSet.text,
        border: `1px solid ${alpha(colorSet.main, isDark ? 0.45 : 0.25)}`,
      }}
    />
  );
}
