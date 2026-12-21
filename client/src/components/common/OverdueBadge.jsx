import { Chip, alpha, useTheme } from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

export default function OverdueBadge({ size = 'small', label = 'Overdue' }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const overdue = theme.palette.semantic.overdue;

  return (
    <Chip
      size={size}
      icon={<WarningAmberRoundedIcon sx={{ fontSize: 15, color: 'inherit !important' }} />}
      label={label}
      sx={{
        fontWeight: 700,
        backgroundColor: isDark ? alpha(overdue.main, 0.22) : overdue.light,
        color: isDark ? '#fca5a5' : overdue.text,
        border: `1px solid ${alpha(overdue.main, isDark ? 0.5 : 0.3)}`,
      }}
    />
  );
}
