import { Box, Button, Divider, Stack, Typography, useTheme } from '@mui/material';
import { DEMO_ACCOUNTS } from '../../../utils/constants';

const QUICK_ROLES = [
  { label: 'Resident', email: 'resident1@portal.test' },
  { label: 'Staff', email: 'staff1@portal.test' },
  { label: 'Admin', email: 'admin@portal.test' },
];

export default function DemoAccounts({ onSelect }) {
  const theme = useTheme();
  const { tokens } = theme.palette;

  const accounts = QUICK_ROLES.map(({ label, email }) => {
    const match = DEMO_ACCOUNTS.find((a) => a.email === email);
    return { label, email, password: match?.password || 'Password123!' };
  });

  return (
    <Box sx={{ mt: 2.5 }}>
      <Divider sx={{ mb: 2 }}>
        <Typography variant="caption" sx={{ color: tokens.textMuted, px: 0.5 }}>
          Demo accounts
        </Typography>
      </Divider>

      <Stack direction="row" spacing={1}>
        {accounts.map((account) => (
          <Button
            key={account.email}
            type="button"
            variant="outlined"
            size="small"
            fullWidth
            onClick={() => onSelect(account)}
            sx={{ height: 32, fontSize: '0.75rem' }}
          >
            {account.label}
          </Button>
        ))}
      </Stack>

      <Typography
        variant="caption"
        display="block"
        align="center"
        sx={{ color: tokens.textMuted, mt: 1.25 }}
      >
        Password: {accounts[0].password}
      </Typography>
    </Box>
  );
}
