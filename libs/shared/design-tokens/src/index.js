/**
 * Shared Design Tokens (JavaScript export for build tools)
 * Platform-agnostic design values that are synchronized across web and mobile
 */

/**
 * Colors - Primary palette
 */
const PrimaryColors = {
  blue: '#3B82F6',
  purple: '#8B5CF6',
  green: '#10B981',
  orange: '#F59E0B',
  red: '#EF4444',
};

/**
 * Colors - Secondary palette
 */
const SecondaryColors = {
  blue: '#93C5FD',
  purple: '#C4B5FD',
  green: '#6EE7B7',
  orange: '#FCD34D',
  red: '#FCA5A5',
};

/**
 * Corner Radii in px
 */
const CornerRadii = {
  sharp: 0,
  subtle: 4,
  subtle6: 6,
  rounded: 16,
};

/**
 * Border widths in px
 */
const BorderWidths = {
  hairline: 0.5,
  thin: 1,
  medium: 2,
  thick: 3,
};

/**
 * Border colors
 */
const BorderColors = {
  light: '#E5E7EB', // Light grey (default)
  medium: '#9CA3AF', // Medium grey
  dark: '#4B5563', // Dark grey
  black: '#000000', // Black
};

/**
 * Typography sizes in px (source of truth)
 */
const TypographySizes = {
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
};

/**
 * Background colors
 */
const BackgroundColors = {
  dark: {
    primary: '#0F172A',
    secondary: '#1E293B',
  },
  light: {
    primary: '#FEFCF8', // Warm off-white with subtle beige/paper tinge
    secondary: '#F5F3EE',
  },
};

/**
 * Semantic colors
 */
const SemanticColors = {
  link: '#3B82F6', // Always blue for hyperlinks (consistent across platforms)
};

module.exports = {
  PrimaryColors,
  SecondaryColors,
  CornerRadii,
  BorderWidths,
  BorderColors,
  TypographySizes,
  BackgroundColors,
  SemanticColors,
};
