import { useState } from 'react';
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { authLabelSx, getAuthInputSx } from './AuthLayout';

export default function PasswordField({
  id,
  label,
  name,
  value,
  onChange,
  error,
  helperText,
  autoComplete = 'current-password',
  placeholder,
  required = true,
  disabled = false,
}) {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const checkCapsLock = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  return (
    <Box>
      <Typography component="label" htmlFor={id} sx={authLabelSx}>
        {label}
      </Typography>
      <TextField
        id={id}
        name={name}
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        onKeyUp={checkCapsLock}
        onKeyDown={checkCapsLock}
        onBlur={() => setCapsLockOn(false)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        fullWidth
        error={Boolean(error)}
        helperText={error || helperText}
        sx={getAuthInputSx(theme)}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                edge="end"
                size="small"
                sx={{
                  color: 'text.secondary',
                  transition: 'color 150ms ease',
                  '&:hover': { color: 'text.primary' },
                }}
              >
                {showPassword ? (
                  <VisibilityOffOutlinedIcon fontSize="small" />
                ) : (
                  <VisibilityOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      {capsLockOn && (
        <Typography
          variant="caption"
          color="warning.main"
          sx={{ display: 'block', mt: 0.5, fontWeight: 500 }}
          role="status"
          aria-live="polite"
        >
          Caps Lock is on
        </Typography>
      )}
    </Box>
  );
}
