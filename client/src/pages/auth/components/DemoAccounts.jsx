import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import { DEMO_ACCOUNTS } from '../../../utils/constants';

// Pick one representative account per role for quick viva sign-in
const QUICK_ROLES = [
  { label: 'Resident', email: 'resident1@portal.test' },
  { label: 'Staff', email: 'staff1@portal.test' },
  { label: 'Admin', email: 'admin@portal.test' },
];

export default function DemoAccounts({ onSelect }) {
  const accounts = QUICK_ROLES.map(({ label, email }) => {
    const match = DEMO_ACCOUNTS.find((a) => a.email === email);
    return { label, email, password: match?.password || 'Password123!' };
  });

  return (
    <Box sx={{ mt: 3 }}>
      <Divider sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, px: 0.5 }}>
          Demo accounts
        </Typography>
      </Divider>

      <Stack direction="row" spacing={1} justifyContent="center">
        {accounts.map((account) => (
          <Button
            key={account.email}
            type="button"
            variant="outlined"
            color="inherit"
            size="small"
            fullWidth
            onClick={() => onSelect(account)}
            sx={{
              height: 36,
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 500,
              color: 'text.primary',
              borderColor: 'divider',
              transition: 'border-color 150ms ease, background-color 150ms ease',
              '&:hover': {
                borderColor: 'primary.main',
                backgroundColor: 'action.hover',
              },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
              },
            }}
          >
            {account.label}
          </Button>
        ))}
      </Stack>

      <Typography
        variant="caption"
        color="text.secondary"
        align="center"
        display="block"
        sx={{ mt: 1.25 }}
      >
        Password: <strong>Password123!</strong>
      </Typography>
    </Box>
  );
}
