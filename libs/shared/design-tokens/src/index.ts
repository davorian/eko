/**
 * Shared Design Tokens
 * Platform-agnostic design values that are synchronized across web and mobile
 * All values in px for source of truth
 */

/**
 * Colors - Primary palette
 */export const PrimaryColors = {
  blue: '#3B82F6',
  purple: '#8B5CF6',
  green: '#059669',
  orange: '#F59E0B',
  pink: '#A30E48',
} as const;

/**
 * Colors - Secondary palette
 */
export const SecondaryColors = {
  blue: '#93C5FD',
  purple: '#C4B5FD',
  green: '#6EE7B7',
  orange: '#FCD34D',
  pink: '#F272A4',
} as const;

/**
 * Corner Radii in px
 */
export const CornerRadii = {
  sharp: 0,
  subtle: 4,
  subtle6: 6,
  rounded: 16,
} as const;

/**
 * Border widths in px
 */
export const BorderWidths = {
  none: 0,
  hairline: 0.5,
  thin: 1,
  medium: 2,
  thick: 3,
} as const;

/**
 * Border colors
 */
export const BorderColors = {
  light: '#E5E7EB', // Light grey (default)
  medium: '#9CA3AF', // Medium grey
  dark: '#4B5563', // Dark grey
  black: '#000000', // Black
} as const;

/**
 * Typography sizes in px (source of truth)
 */
export const TypographySizes = {
  headingLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
  },
  headingMedium: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
  },
  headingSmall: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  bodyLarge: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
  },
  bodyRegular: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
  },
} as const;

/**
 * Background colors
 */
export const BackgroundColors = {
  dark: {
    primary: '#0F172A',
    secondary: '#1E293B',
  },
  light: {
    primary: '#FEFCF8', // Warm off-white with subtle beige/paper tinge
    secondary: '#F5F3EE',
  },
} as const;

/**
 * Semantic colors
 */
export const SemanticColors = {
  link: '#3B82F6', // Always blue for hyperlinks (consistent across platforms)
} as const;

/**
 * Type definitions
 */
export type PrimaryColor = keyof typeof PrimaryColors;
export type SecondaryColor = keyof typeof SecondaryColors;
export type CornerStyle = keyof typeof CornerRadii;
export type TypographyStyle = keyof typeof TypographySizes;
