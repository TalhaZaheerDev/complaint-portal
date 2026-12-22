import { createTheme, alpha } from '@mui/material/styles';

// Dark-only editorial design tokens — single source of truth
export const TOKENS = {
  canvas: '#0A0A0C',
  cardTop: '#16181D',
  cardBottom: '#0F1115',
  inner: '#14161B',
  pillBg: '#1A1C22',
  border: 'rgba(255, 255, 255, 0.07)',
  borderHover: 'rgba(255, 255, 255, 0.14)',
  innerHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
  textPrimary: '#F2F3F5',
  textSecondary: '#A0A4AE',
  textMuted: '#6B6F7A',
  amberStart: '#F7C04A',
  amberEnd: '#D98A0B',
  amberMuted: 'rgba(247, 192, 74, 0.72)',
  amberText: '#1A1203',
  steelStart: '#A9B8D6',
  steelEnd: '#7F92B8',
  steelText: '#111622',
  error: '#EF5B5B',
};

export const GRADIENTS = {
  card: `linear-gradient(180deg, ${TOKENS.cardTop} 0%, ${TOKENS.cardBottom} 100%)`,
  amber: `linear-gradient(180deg, ${TOKENS.amberStart} 0%, ${TOKENS.amberEnd} 100%)`,
  steel: `linear-gradient(180deg, ${TOKENS.steelStart} 0%, ${TOKENS.steelEnd} 100%)`,
  canvasGlow: 'radial-gradient(650px circle at 10% -5%, rgba(247, 192, 74, 0.035), transparent 60%)',
};

// Tinted rectangular badge colours (14% bg, 30% border, lighter text tint)
export const SEMANTIC_COLORS = {
  status: {
    pending: {
      base: '#B4B4BC',
      bg: 'rgba(180, 180, 188, 0.14)',
      border: 'rgba(180, 180, 188, 0.30)',
      text: '#B4B4BC',
      dot: '#B4B4BC',
    },
    assigned: {
      base: '#8B9CF4',
      bg: 'rgba(139, 156, 244, 0.14)',
      border: 'rgba(139, 156, 244, 0.30)',
      text: '#A5B0F5',
      dot: '#8B9CF4',
    },
    in_progress: {
      base: '#F5B83D',
      bg: 'rgba(245, 184, 61, 0.14)',
      border: 'rgba(245, 184, 61, 0.30)',
      text: '#F5C45A',
      dot: '#F5B83D',
    },
    resolved: {
      base: '#4FC48A',
      bg: 'rgba(79, 196, 138, 0.14)',
      border: 'rgba(79, 196, 138, 0.30)',
      text: '#6FD6A0',
      dot: '#4FC48A',
    },
  },
  priority: {
    low: {
      base: '#94A3B8',
      bg: 'rgba(148, 163, 184, 0.14)',
      border: 'rgba(148, 163, 184, 0.30)',
      borderSelected: 'rgba(148, 163, 184, 0.60)',
      text: '#A8B0BE',
      dot: '#94A3B8',
    },
    medium: {
      base: '#60A5FA',
      bg: 'rgba(96, 165, 250, 0.14)',
      border: 'rgba(96, 165, 250, 0.30)',
      borderSelected: 'rgba(96, 165, 250, 0.60)',
      text: '#7DB4F5',
      dot: '#60A5FA',
    },
    high: {
      base: '#FB923C',
      bg: 'rgba(251, 146, 60, 0.14)',
      border: 'rgba(251, 146, 60, 0.30)',
      borderSelected: 'rgba(251, 146, 60, 0.60)',
      text: '#FFA95C',
      dot: '#FB923C',
    },
    urgent: {
      base: '#F87171',
      bg: 'rgba(248, 113, 113, 0.14)',
      border: 'rgba(248, 113, 113, 0.30)',
      borderSelected: 'rgba(248, 113, 113, 0.60)',
      text: '#FF8F8F',
      dot: '#F87171',
    },
  },
  overdue: {
    base: '#F87171',
    bg: 'rgba(248, 113, 113, 0.14)',
    border: 'rgba(248, 113, 113, 0.30)',
    text: '#FF8F8F',
    dot: '#F87171',
  },
};

const HEADING_FONT = '"Manrope", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const BODY_FONT = '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const appTheme = createTheme({
  palette: {
    mode: 'dark',
    tokens: TOKENS,
    gradients: GRADIENTS,
    semantic: SEMANTIC_COLORS,
    primary: {
      main: TOKENS.amberStart,
      dark: TOKENS.amberEnd,
      contrastText: TOKENS.amberText,
    },
    secondary: {
      main: TOKENS.steelStart,
      dark: TOKENS.steelEnd,
      contrastText: TOKENS.steelText,
    },
    error: {
      main: TOKENS.error,
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#F5B83D',
      contrastText: TOKENS.amberText,
    },
    success: {
      main: '#4FC48A',
      contrastText: '#0A1A12',
    },
    info: {
      main: '#7FA2E6',
      contrastText: '#0E1524',
    },
    background: {
      default: TOKENS.canvas,
      paper: TOKENS.cardBottom,
    },
    text: {
      primary: TOKENS.textPrimary,
      secondary: TOKENS.textSecondary,
      disabled: TOKENS.textMuted,
    },
    divider: TOKENS.border,
  },
  typography: {
    fontFamily: BODY_FONT,
    fontSize: 14,
    h1: { fontFamily: HEADING_FONT, fontWeight: 300, letterSpacing: '-0.02em' },
    h2: { fontFamily: HEADING_FONT, fontWeight: 300, letterSpacing: '-0.02em' },
    h3: { fontFamily: HEADING_FONT, fontWeight: 300, letterSpacing: '-0.02em' },
    h4: {
      fontFamily: HEADING_FONT,
      fontWeight: 300,
      fontSize: '2rem',
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
    },
    h5: {
      fontFamily: HEADING_FONT,
      fontWeight: 400,
      fontSize: '1.5rem',
      letterSpacing: '-0.015em',
      lineHeight: 1.25,
    },
    h6: {
      fontFamily: HEADING_FONT,
      fontWeight: 500,
      fontSize: '0.9375rem',
      letterSpacing: '-0.01em',
    },
    subtitle1: { fontWeight: 500, fontSize: '0.9375rem' },
    subtitle2: { fontWeight: 500, fontSize: '0.875rem' },
    body1: { fontSize: '0.875rem', lineHeight: 1.55 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem', color: TOKENS.textSecondary },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 500,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      color: TOKENS.textMuted,
      lineHeight: 1.4,
    },
    button: {
      fontFamily: BODY_FONT,
      textTransform: 'none',
      fontWeight: 500,
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          colorScheme: 'dark',
          backgroundColor: TOKENS.canvas,
        },
        body: {
          backgroundColor: TOKENS.canvas,
          backgroundImage: GRADIENTS.canvasGlow,
          backgroundAttachment: 'fixed',
          color: TOKENS.textPrimary,
          WebkitFontSmoothing: 'antialiased',
          fontVariantNumeric: 'tabular-nums',
        },
        // Amber focus outline strictly for interactive controls, never inputs/selects/textareas
        'button:focus-visible, a:focus-visible, .MuiChip-root:focus-visible, .MuiTab-root:focus-visible':
          {
            outline: `1px solid ${TOKENS.amberStart}`,
            outlineOffset: '2px',
          },
        // Prevent blue browser autofill background on dark inputs
        'input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus, textarea:-webkit-autofill, select:-webkit-autofill':
          {
            WebkitBoxShadow: `0 0 0 1000px ${TOKENS.inner} inset`,
            WebkitTextFillColor: TOKENS.textPrimary,
            caretColor: TOKENS.textPrimary,
            borderRadius: 'inherit',
            transition: 'background-color 9999s ease-in-out 0s',
          },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundImage: GRADIENTS.card,
          backgroundColor: TOKENS.cardBottom,
          border: `1px solid ${TOKENS.border}`,
          boxShadow: TOKENS.innerHighlight,
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        rounded: {
          borderRadius: 20,
        },
        outlined: {
          borderColor: TOKENS.border,
          backgroundColor: TOKENS.inner,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingLeft: 18,
          paddingRight: 18,
          transition: 'opacity 160ms ease, background-color 160ms ease, border-color 160ms ease',
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
        containedPrimary: {
          backgroundImage: GRADIENTS.amber,
          color: TOKENS.amberText,
          fontWeight: 600,
          '&:hover': {
            backgroundImage: GRADIENTS.amber,
            opacity: 0.92,
          },
          '&.Mui-disabled': {
            backgroundImage: 'none',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: TOKENS.textMuted,
          },
        },
        containedSecondary: {
          backgroundImage: GRADIENTS.steel,
          color: TOKENS.steelText,
          fontWeight: 600,
          '&:hover': {
            backgroundImage: GRADIENTS.steel,
            opacity: 0.92,
          },
        },
        outlined: {
          borderColor: TOKENS.borderHover,
          color: TOKENS.textPrimary,
          backgroundColor: 'transparent',
          '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.24)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
          },
        },
        text: {
          color: TOKENS.textSecondary,
          '&:hover': {
            color: TOKENS.textPrimary,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
          },
        },
        sizeSmall: {
          paddingLeft: 14,
          paddingRight: 14,
          height: 32,
          fontSize: '0.8125rem',
        },
        sizeLarge: {
          paddingTop: 10,
          paddingBottom: 10,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: TOKENS.inner,
          minHeight: 44,
          transition: 'border-color 150ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            top: 0,
            borderColor: TOKENS.border,
            borderWidth: '1px',
          },
          '& .MuiOutlinedInput-notchedOutline legend': {
            display: 'none',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: TOKENS.borderHover,
            borderWidth: '1px',
          },
          '&.Mui-focused': {
            outline: 'none',
            boxShadow: 'none',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: TOKENS.amberStart,
            borderWidth: '1px',
          },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: TOKENS.error,
            borderWidth: '1px',
          },
          '&.MuiInputBase-multiline': {
            height: 'auto',
            padding: '12px 14px',
          },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        },
        input: {
          padding: '10px 14px',
          '&:focus, &:focus-visible': {
            outline: 'none',
            boxShadow: 'none',
          },
        },
        inputMultiline: {
          padding: 0,
        },
        sizeSmall: {
          minHeight: 38,
          '& .MuiOutlinedInput-input': {
            padding: '8px 12px',
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginRight: 0,
          marginTop: 6,
          fontSize: '0.75rem',
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          '&:focus, &:focus-visible': {
            outline: 'none',
            boxShadow: 'none',
            backgroundColor: 'transparent',
          },
        },
        icon: {
          color: TOKENS.textMuted,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 500,
          fontSize: '0.75rem',
        },
        outlined: {
          borderColor: TOKENS.borderHover,
          color: TOKENS.textSecondary,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontSize: '0.75rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: TOKENS.textMuted,
            borderBottom: `1px solid ${TOKENS.border}`,
            paddingTop: 12,
            paddingBottom: 12,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${TOKENS.border}`,
          paddingTop: 12,
          paddingBottom: 12,
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          height: 52,
          '&.MuiTableRow-hover:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          borderRadius: 2,
          backgroundImage: GRADIENTS.amber,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          color: TOKENS.textSecondary,
          minHeight: 56,
          paddingLeft: 12,
          paddingRight: 12,
          transition: 'color 150ms ease',
          '&.Mui-selected': {
            color: TOKENS.textPrimary,
          },
          '&:hover': {
            color: TOKENS.textPrimary,
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          backgroundImage: GRADIENTS.card,
          backgroundColor: TOKENS.cardTop,
          border: `1px solid ${TOKENS.borderHover}`,
          boxShadow: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          backgroundImage: GRADIENTS.card,
          backgroundColor: TOKENS.cardTop,
          border: `1px solid ${TOKENS.borderHover}`,
          boxShadow: TOKENS.innerHighlight,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: TOKENS.cardTop,
          border: `1px solid ${TOKENS.borderHover}`,
          color: TOKENS.textPrimary,
          fontSize: '0.75rem',
          borderRadius: 8,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${TOKENS.border}`,
        },
        standardError: {
          backgroundColor: alpha(TOKENS.error, 0.10),
          borderColor: alpha(TOKENS.error, 0.28),
          color: '#F7C6C6',
          '& .MuiAlert-icon': { color: TOKENS.error },
        },
        standardSuccess: {
          backgroundColor: alpha('#4FC48A', 0.10),
          borderColor: alpha('#4FC48A', 0.28),
          color: '#BFEAD4',
          '& .MuiAlert-icon': { color: '#4FC48A' },
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
        },
        rounded: {
          borderRadius: 12,
        },
      },
    },
    MuiPagination: {
      styleOverrides: {
        root: {
          '& .MuiPaginationItem-root': {
            borderRadius: 999,
            borderColor: TOKENS.border,
            color: TOKENS.textSecondary,
          },
          '& .MuiPaginationItem-root.Mui-selected': {
            backgroundColor: TOKENS.pillBg,
            color: TOKENS.textPrimary,
            borderColor: TOKENS.amberStart,
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: TOKENS.border,
        },
      },
    },
  },
});
