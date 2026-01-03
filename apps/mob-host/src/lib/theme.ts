/**
 * Theme Configuration
 * Exports CSS variables as TypeScript objects for programmatic use
 * Synced with global.css variables
 *
 * IMPORTANT: Dark mode is the DEFAULT theme
 */

export const COLORS = {
  // DARK MODE - DEFAULT THEME
  dark: {
    background: 'hsl(222.2 84% 4.9%)',    // #0F172A - Slate 900
    foreground: 'hsl(210 40% 98%)',       // #F8FAFC - Slate 50
    card: 'hsl(217.2 32.6% 17.5%)',       // #1E293B - Slate 800
    cardForeground: 'hsl(210 40% 98%)',   // #F8FAFC
    popover: 'hsl(217.2 32.6% 17.5%)',    // #1E293B
    popoverForeground: 'hsl(210 40% 98%)',// #F8FAFC
    primary: 'hsl(217.9 91.2% 59.8%)',    // #3B82F6 - Blue 500
    primaryForeground: 'hsl(210 40% 98%)',// #F8FAFC
    secondary: 'hsl(217.2 32.6% 17.5%)',  // #1E293B
    secondaryForeground: 'hsl(210 40% 98%)',// #F8FAFC
    muted: 'hsl(215.4 16.3% 46.9%)',      // #64748B - Slate 500
    mutedForeground: 'hsl(215 20.2% 65.1%)',// #94A3B8 - Slate 400
    accent: 'hsl(217.2 32.6% 17.5%)',     // #1E293B
    accentForeground: 'hsl(210 40% 98%)', // #F8FAFC
    destructive: 'hsl(0 84.2% 60.2%)',    // #EF4444 - Red 500
    destructiveForeground: 'hsl(210 40% 98%)',// #F8FAFC
    border: 'hsl(217.2 32.6% 17.5%)',     // #1E293B
    input: 'hsl(217.2 32.6% 17.5%)',      // #1E293B
    ring: 'hsl(217.9 91.2% 59.8%)',       // #3B82F6
  },

  // LIGHT MODE - OPTIONAL THEME
  light: {
    background: 'hsl(0 0% 100%)',         // #FFFFFF - White
    foreground: 'hsl(222.2 84% 4.9%)',    // #0F172A - Slate 900
    card: 'hsl(0 0% 100%)',               // #FFFFFF
    cardForeground: 'hsl(222.2 84% 4.9%)',// #0F172A
    popover: 'hsl(0 0% 100%)',            // #FFFFFF
    popoverForeground: 'hsl(222.2 84% 4.9%)',// #0F172A
    primary: 'hsl(217.9 91.2% 59.8%)',    // #3B82F6 - Blue 500
    primaryForeground: 'hsl(210 40% 98%)',// #F8FAFC
    secondary: 'hsl(210 40% 96.1%)',      // #F1F5F9 - Slate 100
    secondaryForeground: 'hsl(222.2 47.4% 11.2%)',// #0F172A
    muted: 'hsl(210 40% 96.1%)',          // #F1F5F9
    mutedForeground: 'hsl(215.4 16.3% 46.9%)',// #64748B - Slate 500
    accent: 'hsl(210 40% 96.1%)',         // #F1F5F9
    accentForeground: 'hsl(222.2 47.4% 11.2%)',// #0F172A
    destructive: 'hsl(0 84.2% 60.2%)',    // #EF4444 - Red 500
    destructiveForeground: 'hsl(210 40% 98%)',// #F8FAFC
    border: 'hsl(214.3 31.8% 91.4%)',     // #E2E8F0 - Slate 200
    input: 'hsl(214.3 31.8% 91.4%)',      // #E2E8F0
    ring: 'hsl(217.9 91.2% 59.8%)',       // #3B82F6
  },
};

/**
 * Custom color palette (Direct hex values)
 * For use in components and animations
 */
export const PALETTE = {
  primary: {
    blue: '#3B82F6',
    purple: '#8B5CF6',
    green: '#10B981',
    orange: '#F59E0B',
    red: '#EF4444',
  },
  secondary: {
    blue: '#93C5FD',
    purple: '#C4B5FD',
    green: '#6EE7B7',
    orange: '#FCD34D',
    red: '#FCA5A5',
  },
  background: {
    dark: {
      primary: '#0F172A',
      secondary: '#1E293B',
    },
    light: {
      primary: '#FFFFFF',
      secondary: '#F1F5F9',
    },
  },
  text: {
    onDark: '#F8FAFC',
    onLight: '#0F172A',
    muted: {
      onDark: '#94A3B8',
      onLight: '#64748B',
    },
  },
  gray: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
  },
};

/**
 * Navigation theme for react-navigation or other navigation libraries
 */
export const NAV_THEME = {
  light: {
    background: PALETTE.background.light.primary,
    border: PALETTE.gray[200],
    card: PALETTE.background.light.secondary,
    notification: PALETTE.primary.red,
    primary: PALETTE.primary.blue,
    text: PALETTE.text.onLight,
  },
  dark: {
    background: PALETTE.background.dark.primary,
    border: PALETTE.gray[700],
    card: PALETTE.background.dark.secondary,
    notification: PALETTE.primary.red,
    primary: PALETTE.primary.blue,
    text: PALETTE.text.onDark,
  },
};

/**
 * Helper function to get theme colors based on color scheme
 */
export function getThemeColors(isDark: boolean) {
  return isDark ? COLORS.dark : COLORS.light;
}

/**
 * Helper function to get navigation theme based on color scheme
 */
export function getNavTheme(isDark: boolean) {
  return isDark ? NAV_THEME.dark : NAV_THEME.light;
}
