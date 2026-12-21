import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const notify = useCallback((message, severity = 'info') => {
    setState({
      open: true,
      message,
      severity,
    });
  }, []);

  const success = useCallback((message) => notify(message, 'success'), [notify]);
  const error = useCallback((message) => notify(message, 'error'), [notify]);
  const info = useCallback((message) => notify(message, 'info'), [notify]);
  const warning = useCallback((message) => notify(message, 'warning'), [notify]);

  const handleClose = (_event, reason) => {
    if (reason === 'clickaway') return;
    setState((prev) => ({ ...prev, open: false }));
  };

  const value = useMemo(
    () => ({ notify, success, error, info, warning }),
    [notify, success, error, info, warning]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={4500}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleClose}
          severity={state.severity}
          variant="filled"
          elevation={6}
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}

export function useNotify() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotify must be used within a NotificationProvider');
  }
  return context;
}
