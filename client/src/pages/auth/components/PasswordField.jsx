import { useState } from 'react';
import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import { FormField } from '../../../components/common';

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
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const checkCapsLock = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  return (
    <Box>
      <FormField label={label} htmlFor={id} required={required}>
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
          disabled={disabled}
          fullWidth
          error={Boolean(error)}
          helperText={error || helperText}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Button
                  type="button"
                  size="small"
                  variant="text"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  sx={{
                    minWidth: 'auto',
                    px: 1,
                    height: 26,
                    fontSize: '0.75rem',
                    color: 'text.secondary',
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </Button>
              </InputAdornment>
            ),
          }}
        />
      </FormField>
      {capsLockOn && (
        <Typography
          variant="caption"
          sx={{ display: 'block', mt: 0.5, color: 'warning.main' }}
          role="status"
          aria-live="polite"
        >
          Caps Lock is on
        </Typography>
      )}
    </Box>
  );
}
