import { Box, useTheme } from '@mui/material';
import { formatPriority } from '../../utils/formatters';

export default function PriorityChip({ priority }) {
  const theme = useTheme();
  const colorSet =
    theme.palette.semantic?.priority?.[priority] || theme.palette.semantic?.priority?.low;

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 24,
        px: '10px',
        borderRadius: '8px',
        fontSize: '0.75rem',
        fontWeight: 500,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        backgroundColor: colorSet.bg,
        border: `1px solid ${colorSet.border}`,
        color: colorSet.text,
      }}
    >
      {formatPriority(priority)}
    </Box>
  );
}
