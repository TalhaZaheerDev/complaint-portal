import { createContext, useContext } from 'react';
import { createTheme, alpha } from '@mui/material/styles';

export const ColorModeContext = createContext({
  mode: 'light',
  toggleColorMode: () => {},
});

export function useColorMode() {
  return useContext(ColorModeContext);
}

// Semantic tokens shared across chips, badges, charts, and stat cards
export const SEMANTIC_COLORS = {
  status: {
    pending: { main: '#64748b', light: '#f1f5f9', dark: '#334155', text: '#475569' },
    assigned: { main: '#2563eb', light: '#eff6ff', dark: '#1e3a8a', text: '#1d4ed8' },
    in_progress: { main: '#d97706', light: '#fffbeb', dark: '#78350f', text: '#b45309' },
    resolved: { main: '#16a34a', light: '#f0fdf4', dark: '#14532d', text: '#15803d' },
  },
  priority: {
    low: { main: '#64748b', light: '#f1f5f9', dark: '#334155', text: '#475569' },
    medium: { main: '#2563eb', light: '#eff6ff', dark: '#1e3a8a', text: '#1d4ed8' },
    high: { main: '#ea580c', light: '#fff7ed', dark: '#7c2d12', text: '#c2410c' },
    urgent: { main: '#dc2626', light: '#fef2f2', dark: '#7f1d1d', text: '#b91c1c' },
  },
  overdue: {
    main: '#dc2626',
    light: '#fef2f2',
    dark: '#7f1d1d',
    text: '#b91c1c',
  },
};

export function createAppTheme(mode = 'light') {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#818cf8' : '#4f46e5',
        light: isDark ? '#a5b4fc' : '#6366f1',
        dark: isDark ? '#6366f1' : '#3730a3',
        contrastText: '#ffffff',
      },
      secondary: {
        main: isDark ? '#38bdf8' : '#0284c7',
      },
      error: {
        main: isDark ? '#f87171' : '#dc2626',
      },
      warning: {
        main: isDark ? '#fbbf24' : '#d97706',
      },
      success: {
        main: isDark ? '#4ade80' : '#16a34a',
      },
      info: {
        main: isDark ? '#60a5fa' : '#2563eb',
      },
      background: {
        default: isDark ? '#0f172a' : '#f4f6f9',
        paper: isDark ? '#1e293b' : '#ffffff',
      },
      text: {
        primary: isDark ? '#f1f5f9' : '#0f172a',
        secondary: isDark ? '#94a3b8' : '#475569',
      },
      divider: isDark ? alpha('#94a3b8', 0.16) : alpha('#0f172a', 0.08),
      semantic: SEMANTIC_COLORS,
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
        lineHeight: 1.25,
      },
      h5: {
        fontWeight: 700,
        letterSpacing: '-0.015em',
        lineHeight: 1.3,
      },
      h6: {
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      subtitle1: {
        fontWeight: 500,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#0f172a' : '#f4f6f9',
            WebkitFontSmoothing: 'antialiased',
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 12,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: isDark
              ? '0 1px 3px rgba(0, 0, 0, 0.35)'
              : '0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)',
          }),
        },
      },
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: 12,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingLeft: 16,
            paddingRight: 16,
          },
          sizeLarge: {
            paddingTop: 11,
            paddingBottom: 11,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
      },
    },
  });
}
