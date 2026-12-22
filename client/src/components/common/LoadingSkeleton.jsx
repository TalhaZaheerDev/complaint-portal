import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material';

export default function LoadingSkeleton({ variant = 'table', rows = 5, cards = 4 }) {
  if (variant === 'card') {
    return (
      <Box
        aria-label="Loading content"
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: `repeat(${Math.min(cards, 4)}, minmax(0, 1fr))`,
          },
          gap: '16px',
        }}
      >
        {Array.from({ length: cards }).map((_, index) => (
          <Card key={index} sx={{ minHeight: 100 }}>
            <CardContent sx={{ p: '16px 20px !important' }}>
              <Skeleton variant="text" width="48%" height={18} />
              <Skeleton variant="text" width="32%" height={36} sx={{ mt: 0.5 }} />
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  }

  return (
    <Card aria-label="Loading table">
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={2}>
            <Skeleton variant="text" width="24%" height={20} />
            <Skeleton variant="text" width="16%" height={20} />
            <Skeleton variant="text" width="16%" height={20} />
            <Skeleton variant="text" width="20%" height={20} />
          </Stack>
          {Array.from({ length: rows }).map((_, index) => (
            <Skeleton key={index} variant="rounded" width="100%" height={36} />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
