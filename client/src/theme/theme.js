import { createContext, useContext } from 'react';
import { createTheme, alpha } from '@mui/material/styles';

export const ColorModeContext = createContext({
  mode: 'light',
  toggleColorMode: () => {},
});

export function useColorMode() {
  return useContext(ColorModeContext);
}

// Fintech/SaaS brand palette — single source of truth
export const BRAND_COLORS = {
  navy: '#0B1F3A',
  navySheen: '#12305C',
  navyText: '#071022',
  blue: '#2457E6',
  blueHover: '#1B47C4',
  blueDark: '#6E96FF',
  iceBlue: '#A9C7FF', // dark surfaces accent (light mode)
  iceBlueDark: '#9DBBFF', // dark surfaces accent (dark mode)
  lightBgTop: '#F4F7FB',
  lightBgBottom: '#E8EEF7',
  lightText: '#0F172A',
  lightMuted: '#5B6B82',
  darkBg: '#070D1A',
  darkSurface: '#0F1830',
  darkSurfaceElevated: '#16213F',
  darkText: '#E8EEF9',
  darkMuted: '#8FA0BC',
};

// Semantic tokens (tinted pill + dot, AA text contrast in both modes)
export const SEMANTIC_COLORS = {
  status: {
    pending: {
      main: '#64748B',
      light: 'rgba(100, 116, 139, 0.12)',
      dark: 'rgba(100, 116, 139, 0.24)',
      text: '#334155',
      darkText: '#CBD5E1',
    },
    assigned: {
      main: '#6366F1',
      light: 'rgba(99, 102, 241, 0.11)',
      dark: 'rgba(99, 102, 241, 0.24)',
      text: '#3730A3',
      darkText: '#C7D2FE',
    },
    in_progress: {
      main: '#D97706',
      light: 'rgba(217, 119, 6, 0.12)',
      dark: 'rgba(217, 119, 6, 0.24)',
      text: '#92400E',
      darkText: '#FDE68A',
    },
    resolved: {
      main: '#16A34A',
      light: 'rgba(22, 163, 74, 0.11)',
      dark: 'rgba(22, 163, 74, 0.24)',
      text: '#166534',
      darkText: '#BBF7D0',
    },
  },
  priority: {
    low: {
      main: '#64748B',
      light: 'rgba(100, 116, 139, 0.12)',
      dark: 'rgba(100, 116, 139, 0.24)',
      text: '#334155',
      darkText: '#CBD5E1',
    },
    medium: {
      main: '#2457E6',
      light: 'rgba(36, 87, 230, 0.11)',
      dark: 'rgba(110, 150, 255, 0.22)',
      text: '#1B47C4',
      darkText: '#BFDBFE',
    },
    high: {
      main: '#EA580C',
      light: 'rgba(234, 88, 12, 0.11)',
      dark: 'rgba(234, 88, 12, 0.24)',
      text: '#9A3412',
      darkText: '#FED7AA',
    },
    urgent: {
      main: '#DC2626',
      light: 'rgba(220, 38, 38, 0.11)',
      dark: 'rgba(220, 38, 38, 0.24)',
      text: '#991B1B',
      darkText: '#FECACA',
    },
  },
  overdue: {
    main: '#DC2626',
    light: 'rgba(220, 38, 38, 0.11)',
    dark: 'rgba(220, 38, 38, 0.24)',
    text: '#991B1B',
    darkText: '#FECACA',
  },
};

export function createAppTheme(mode = 'light') {
  const isDark = mode === 'dark';

  const focusRing = isDark
    ? `0 0 0 2px ${BRAND_COLORS.iceBlueDark}, 0 0 0 5px ${alpha(BRAND_COLORS.iceBlueDark, 0.25)}`
    : `0 0 0 2px ${BRAND_COLORS.blue}, 0 0 0 5px ${alpha(BRAND_COLORS.blue, 0.25)}`;

  const iceAccent = isDark ? BRAND_COLORS.iceBlueDark : BRAND_COLORS.iceBlue;

  return createTheme({
    palette: {
      mode,
      brand: BRAND_COLORS,
      semantic: SEMANTIC_COLORS,
      surfaces: {
        cardBg: isDark ? BRAND_COLORS.darkSurface : 'rgba(255, 255, 255, 0.90)',
        cardBorder: isDark ? 'rgba(232, 238, 249, 0.10)' : 'rgba(15, 23, 42, 0.08)',
        heroBg: isDark ? BRAND_COLORS.darkSurfaceElevated : BRAND_COLORS.navy,
        heroSheen: isDark ? alpha(BRAND_COLORS.blueDark, 0.12) : BRAND_COLORS.navySheen,
        heroText: '#FFFFFF',
        heroAccent: iceAccent,
        heroDot: alpha(iceAccent, 0.28),
        navyCardBg: isDark ? BRAND_COLORS.darkSurfaceElevated : BRAND_COLORS.navy,
        navyCardText: '#FFFFFF',
        navyCardRowBg: 'rgba(255, 255, 255, 0.06)',
        tooltipBg: BRAND_COLORS.navy,
        tooltipText: '#FFFFFF',
        overlayPaper: isDark ? BRAND_COLORS.darkSurfaceElevated : '#FFFFFF',
        chartBarHighlight: isDark ? BRAND_COLORS.iceBlueDark : BRAND_COLORS.navy,
        chartBarPatternColor: alpha(BRAND_COLORS.blue, isDark ? 0.35 : 0.30),
        activeNavBg: isDark ? BRAND_COLORS.darkSurfaceElevated : BRAND_COLORS.navy,
        activeNavText: '#FFFFFF',
        activeNavIcon: iceAccent,
        focusRing,
      },
      primary: {
        main: isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue,
        light: isDark ? '#93b2ff' : '#4a75ec',
        dark: isDark ? '#4a75ec' : BRAND_COLORS.blueHover,
        contrastText: isDark ? BRAND_COLORS.navyText : '#FFFFFF',
      },
      secondary: {
        main: isDark ? BRAND_COLORS.darkSurfaceElevated : BRAND_COLORS.navy,
        light: BRAND_COLORS.navySheen,
        dark: BRAND_COLORS.navyText,
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#DC2626',
        light: '#EF4444',
        dark: '#991B1B',
        contrastText: '#FFFFFF',
      },
      warning: {
        main: '#D97706',
        light: '#F59E0B',
        dark: '#92400E',
        contrastText: '#FFFFFF',
      },
      success: {
        main: '#16A34A',
        light: '#22C55E',
        dark: '#166534',
        contrastText: '#FFFFFF',
      },
      info: {
        main: '#6366F1',
        light: '#818CF8',
        dark: '#3730A3',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isDark ? BRAND_COLORS.darkBg : BRAND_COLORS.lightBgTop,
        paper: isDark ? BRAND_COLORS.darkSurface : 'rgba(255, 255, 255, 0.90)',
      },
      text: {
        primary: isDark ? BRAND_COLORS.darkText : BRAND_COLORS.lightText,
        secondary: isDark ? BRAND_COLORS.darkMuted : BRAND_COLORS.lightMuted,
      },
      divider: isDark ? 'rgba(232, 238, 249, 0.10)' : 'rgba(15, 23, 42, 0.08)',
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
      borderRadius: 16,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? BRAND_COLORS.darkBg : BRAND_COLORS.lightBgTop,
            backgroundImage: isDark
              ? 'none'
              : `linear-gradient(180deg, ${BRAND_COLORS.lightBgTop} 0%, ${BRAND_COLORS.lightBgBottom} 100%)`,
            backgroundAttachment: 'fixed',
            color: isDark ? BRAND_COLORS.darkText : BRAND_COLORS.lightText,
            WebkitFontSmoothing: 'antialiased',
          },
          'button:focus-visible, a:focus-visible, [role="link"]:focus-visible, .MuiChip-root:focus-visible, .MuiListItemButton-root:focus-visible':
            {
              outline: 'none',
              boxShadow: focusRing,
            },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 24,
            backgroundColor: theme.palette.surfaces.cardBg,
            border: `1px solid ${theme.palette.surfaces.cardBorder}`,
            backdropFilter: isDark ? 'none' : 'blur(10px)',
            boxShadow: isDark
              ? 'inset 0 1px 0 rgba(232, 238, 249, 0.06), 0 10px 28px rgba(0, 0, 0, 0.38)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 10px 28px rgba(11, 31, 58, 0.08), 0 2px 6px rgba(11, 31, 58, 0.04)',
          }),
        },
      },
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: 20,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: ({ theme }) => ({
            borderRadius: 24,
            backgroundColor: theme.palette.surfaces.overlayPaper,
            border: `1px solid ${theme.palette.surfaces.cardBorder}`,
          }),
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: ({ theme }) => ({
            borderRadius: 16,
            backgroundColor: theme.palette.surfaces.overlayPaper,
            border: `1px solid ${theme.palette.surfaces.cardBorder}`,
            boxShadow: isDark
              ? '0 14px 34px rgba(0, 0, 0, 0.5)'
              : '0 12px 30px rgba(11, 31, 58, 0.12), 0 2px 6px rgba(11, 31, 58, 0.05)',
          }),
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 9999,
            paddingLeft: 18,
            paddingRight: 18,
            transition:
              'background-color 160ms ease, transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
            },
          },
          containedPrimary: {
            backgroundColor: isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue,
            color: isDark ? BRAND_COLORS.navyText : '#FFFFFF',
            '&:hover': {
              backgroundColor: isDark ? '#85a7ff' : BRAND_COLORS.blueHover,
              transform: 'translateY(-1px)',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          },
          outlinedPrimary: {
            borderColor: isDark ? alpha(BRAND_COLORS.blueDark, 0.45) : alpha(BRAND_COLORS.blue, 0.35),
            color: isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue,
            '&:hover': {
              borderColor: isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue,
              backgroundColor: alpha(isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue, 0.08),
            },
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
            borderRadius: 12,
            backgroundColor: isDark
              ? alpha(BRAND_COLORS.darkBg, 0.55)
              : 'rgba(255, 255, 255, 0.85)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(232, 238, 249, 0.16)' : 'rgba(15, 23, 42, 0.16)',
              borderWidth: '1px',
              paddingLeft: '8px',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? 'rgba(232, 238, 249, 0.32)' : 'rgba(15, 23, 42, 0.32)',
              borderWidth: '1px',
            },
            '&.Mui-focused': {
              boxShadow: 'none',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? BRAND_COLORS.blueDark : BRAND_COLORS.blue,
              borderWidth: '1px',
            },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': {
              borderColor: '#DC2626',
              borderWidth: '1px',
            },
          },
          notchedOutline: {
            '& legend > span': {
              paddingLeft: '6px',
              paddingRight: '6px',
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          outlined: {
            '&.MuiInputLabel-shrink': {
              paddingLeft: '2px',
              paddingRight: '2px',
            },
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
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              color: isDark ? BRAND_COLORS.darkMuted : BRAND_COLORS.lightMuted,
              borderBottomColor: isDark ? 'rgba(232, 238, 249, 0.10)' : 'rgba(15, 23, 42, 0.08)',
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottomColor: isDark ? 'rgba(232, 238, 249, 0.08)' : 'rgba(15, 23, 42, 0.06)',
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          standardError: {
            color: isDark ? '#FECACA' : '#991B1B',
            backgroundColor: isDark ? 'rgba(220, 38, 38, 0.18)' : 'rgba(220, 38, 38, 0.08)',
            border: `1px solid ${alpha('#DC2626', isDark ? 0.45 : 0.24)}`,
            '& .MuiAlert-icon': {
              color: isDark ? '#FECACA' : '#DC2626',
            },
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
