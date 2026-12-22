import { Box, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
import { formatDateTime, formatStatus } from '../../utils/formatters';

export default function StatusTimeline({ history = [] }) {
  const theme = useTheme();
  const { tokens, semantic } = theme.palette;

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Status History
        </Typography>

        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No history entries.
          </Typography>
        ) : (
          <Stack>
            {history.map((entry, index) => {
              const isLatest = index === history.length - 1;
              const isLast = index === history.length - 1;
              const dotColor = isLatest
                ? tokens.amberStart
                : semantic.status[entry.new_status]?.dot || tokens.textMuted;

              return (
                <Box
                  key={`${entry.changed_at}-${index}`}
                  sx={{ display: 'flex', position: 'relative', pb: isLast ? 0 : 2 }}
                >
                  {!isLast && (
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 5,
                        top: 14,
                        bottom: 0,
                        width: 1,
                        bgcolor: tokens.borderHover,
                      }}
                    />
                  )}

                  <Box
                    sx={{
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      flexShrink: 0,
                      mt: 0.5,
                      mr: 1.5,
                      bgcolor: dotColor,
                    }}
                  />

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={isLatest ? 600 : 500}>
                      {entry.old_status
                        ? `${formatStatus(entry.old_status)} → ${formatStatus(entry.new_status)}`
                        : formatStatus(entry.new_status)}
                    </Typography>

                    {entry.note && (
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                        {entry.note}
                      </Typography>
                    )}

                    <Typography
                      variant="caption"
                      display="block"
                      sx={{ color: tokens.textMuted, mt: 0.25, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {entry.changed_by} · {formatDateTime(entry.changed_at)}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
