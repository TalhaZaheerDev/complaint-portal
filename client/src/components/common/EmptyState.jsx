import { Box, Paper, Typography, alpha, useTheme } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

export default function EmptyState({
  icon: Icon = InboxOutlinedIcon,
  title = 'Nothing here yet',
  description,
  action,
}) {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        py: 7,
        px: 3,
        textAlign: 'center',
        border: `1px dashed ${theme.palette.divider}`,
        backgroundColor: alpha(theme.palette.background.paper, 0.7),
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          mx: 'auto',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: alpha(theme.palette.primary.main, 0.1),
          color: theme.palette.primary.main,
        }}
      >
        <Icon sx={{ fontSize: 28 }} />
      </Box>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 420, mx: 'auto', mb: action ? 3 : 0 }}
        >
          {description}
        </Typography>
      )}
      {action}
    </Paper>
  );
}
