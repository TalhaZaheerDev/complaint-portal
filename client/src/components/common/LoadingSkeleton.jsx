import { Box, Card, CardContent, Grid, Skeleton, Stack } from '@mui/material';

export default function LoadingSkeleton({ variant = 'table', rows = 5, cards = 4 }) {
  if (variant === 'card') {
    return (
      <Grid container spacing={2.5} aria-label="Loading content">
        {Array.from({ length: cards }).map((_, index) => (
          <Grid item xs={12} sm={6} lg={3} key={index}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Skeleton variant="rounded" width={44} height={44} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="55%" height={20} />
                    <Skeleton variant="text" width="35%" height={32} />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Card aria-label="Loading table">
      <CardContent>
        <Stack spacing={1.75}>
          <Stack direction="row" spacing={2}>
            <Skeleton variant="text" width="28%" height={28} />
            <Skeleton variant="text" width="16%" height={28} />
            <Skeleton variant="text" width="16%" height={28} />
            <Skeleton variant="text" width="18%" height={28} />
            <Skeleton variant="text" width="14%" height={28} />
          </Stack>
          {Array.from({ length: rows }).map((_, index) => (
            <Stack direction="row" spacing={2} key={index} alignItems="center">
              <Skeleton variant="rounded" width="30%" height={24} />
              <Skeleton variant="rounded" width="14%" height={24} />
              <Skeleton variant="rounded" width="14%" height={24} />
              <Skeleton variant="rounded" width="18%" height={24} />
              <Skeleton variant="rounded" width="14%" height={24} />
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
