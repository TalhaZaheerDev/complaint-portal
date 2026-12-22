import { Box, Card, Typography, useTheme } from '@mui/material';

export default function EmptyState({
  title = 'Nothing here yet',
  description,
  action,
}) {
  const theme = useTheme();
  const { tokens } = theme.palette;

  return (
    <Card
      sx={{
        py: 5,
        px: 3,
        textAlign: 'left',
        borderStyle: 'dashed',
        borderColor: tokens.borderHover,
        backgroundImage: 'none',
        backgroundColor: tokens.inner,
      }}
    >
      <Typography variant="h6" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 480, mb: action ? 2.5 : 0 }}
        >
          {description}
        </Typography>
      )}
      {action && <Box>{action}</Box>}
    </Card>
  );
}
