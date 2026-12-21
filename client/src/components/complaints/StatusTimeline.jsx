import { Box, Card, CardContent, Stack, Typography, alpha, useTheme } from '@mui/material';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { formatDateTime, formatStatus } from '../../utils/formatters';

export default function StatusTimeline({ history = [] }) {
  const theme = useTheme();

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2.5 }}>
          <HistoryRoundedIcon color="primary" fontSize="small" />
          <Typography variant="h6">Status History</Typography>
        </Stack>

        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No history entries yet.
          </Typography>
        ) : (
          <Stack>
            {history.map((entry, index) => {
              const isLatest = index === history.length - 1;
              const isLast = index === history.length - 1;
              const statusColor =
                theme.palette.semantic?.status?.[entry.new_status]?.main ||
                theme.palette.primary.main;

              return (
                <Box
                  key={`${entry.changed_at}-${index}`}
                  sx={{ display: 'flex', position: 'relative', pb: isLast ? 0 : 2.5 }}
                >
                  {/* Vertical connecting line */}
                  {!isLast && (
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 9,
                        top: 20,
                        bottom: 0,
                        width: 2,
                        bgcolor: theme.palette.divider,
                      }}
                    />
                  )}

                  {/* Timeline dot */}
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      flexShrink: 0,
                      mt: 0.25,
                      mr: 1.75,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: isLatest ? statusColor : alpha(statusColor, 0.22),
                      border: `2px solid ${isLatest ? alpha(statusColor, 0.35) : statusColor}`,
                      boxShadow: isLatest
                        ? `0 0 0 4px ${alpha(statusColor, 0.16)}`
                        : 'none',
                    }}
                  />

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
                      {entry.old_status ? (
                        <>
                          <Typography variant="body2" color="text.secondary" fontWeight={500}>
                            {formatStatus(entry.old_status)}
                          </Typography>
                          <ArrowForwardRoundedIcon
                            sx={{ fontSize: 14, color: 'text.secondary' }}
                          />
                        </>
                      ) : null}
                      <Typography
                        variant="body2"
                        fontWeight={isLatest ? 700 : 600}
                        color={isLatest ? 'text.primary' : 'text.primary'}
                      >
                        {formatStatus(entry.new_status)}
                      </Typography>
                    </Stack>

                    {entry.note && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                        {entry.note}
                      </Typography>
                    )}

                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {entry.changed_by} &middot; {formatDateTime(entry.changed_at)}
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
