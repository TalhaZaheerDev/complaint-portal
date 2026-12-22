import { Box, useTheme } from '@mui/material';

export default function OverdueBadge({ label = 'Overdue' }) {
  const theme = useTheme();
  const overdue = theme.palette.semantic.overdue;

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
        backgroundColor: overdue.bg,
        border: `1px solid ${overdue.border}`,
        color: overdue.text,
      }}
    >
      {label}
    </Box>
  );
}
