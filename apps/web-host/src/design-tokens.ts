/**
 * Design Tokens for EKO Web Application
 * Synchronized with mobile design system via shared design tokens library
 * All colors meet WCAG AA accessibility standards
 *
 * NOTE: This file now imports from @eko/web/design-tokens and @eko/shared/design-tokens
 * To modify design tokens, edit the files in libs/shared/design-tokens or libs/web/design-tokens
 */

import {
  PrimaryColors as SharedPrimaryColors,
  SecondaryColors as SharedSecondaryColors,
  BackgroundColors as SharedBackgroundColors,
} from '@eko/shared/design-tokens';

import {
  CornerStyles as WebCornerStyles,
  Typography as WebTypography,
  BorderWidths,
  BorderColors,
  SemanticColors,
} from '@eko/web/design-tokens';

/**
 * Re-export shared colors
 */
export const PrimaryColors = SharedPrimaryColors;
export const SecondaryColors = SharedSecondaryColors;
export const BackgroundColors = SharedBackgroundColors;

/**
 * Re-export typography with rem units
 */
export const Typography = WebTypography;

/**
 * Re-export border tokens
 */
export { BorderWidths, BorderColors, SemanticColors };

/**
 * Corner styles - simplified for backward compatibility
 */
export const CornerStyles = {
  sharp: WebCornerStyles.sharp.px,
  subtle: WebCornerStyles.subtle.px,
  subtle6: WebCornerStyles.subtle6.px,
  rounded: WebCornerStyles.rounded.px,
} as const;

/**
 * Type definitions for design tokens
 */
export type CornerStyle = keyof typeof CornerStyles;
export type PrimaryColor = keyof typeof PrimaryColors;
export type SecondaryColor = keyof typeof SecondaryColors;
export type TypographyStyle = keyof typeof Typography;

/**
 * Helper function to get corner style value
 */
export const getCornerStyle = (style: CornerStyle): string => {
  return CornerStyles[style];
};

/**
 * Helper function to get primary color
 */
export const getPrimaryColor = (color: PrimaryColor): string => {
  return PrimaryColors[color];
};

/**
 * Helper function to get secondary color
 */
export const getSecondaryColor = (color: SecondaryColor): string => {
  return SecondaryColors[color];
};

/**
 * Helper function to get typography style
 */
export const getTypographyStyle = (style: TypographyStyle) => {
  return Typography[style];
};

/**
 * Design tokens object for easy import
 */
export const DesignTokens = {
  corners: CornerStyles,
  colors: {
    primary: PrimaryColors,
    secondary: SecondaryColors,
    background: BackgroundColors,
  },
  typography: Typography,
} as const;

export default DesignTokens;
