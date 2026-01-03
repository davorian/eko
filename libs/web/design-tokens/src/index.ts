/**
 * Web-specific Design Tokens
 * Converts shared tokens to web-friendly formats (rem units, CSS variables)
 */

import {
  PrimaryColors,
  SecondaryColors,
  CornerRadii,
  TypographySizes,
  BackgroundColors,
  BorderWidths,
  BorderColors,
  SemanticColors,
} from '@eko/shared/design-tokens';

/**
 * Convert px to rem (assuming 1rem = 16px)
 */
const pxToRem = (px: number): string => `${px / 16}rem`;

/**
 * Corner Styles in px and rem
 */
export const CornerStyles = {
  sharp: {
    px: `${CornerRadii.sharp}px`,
    rem: pxToRem(CornerRadii.sharp),
  },
  subtle: {
    px: `${CornerRadii.subtle}px`,
    rem: pxToRem(CornerRadii.subtle),
  },
  subtle6: {
    px: `${CornerRadii.subtle6}px`,
    rem: pxToRem(CornerRadii.subtle6),
  },
  rounded: {
    px: `${CornerRadii.rounded}px`,
    rem: pxToRem(CornerRadii.rounded),
  },
} as const;

/**
 * Typography with rem units for web
 */
export const Typography = {
  headingLarge: {
    fontSize: pxToRem(TypographySizes.headingLarge.fontSize),
    lineHeight: pxToRem(TypographySizes.headingLarge.lineHeight),
    fontWeight: TypographySizes.headingLarge.fontWeight,
  },
  headingMedium: {
    fontSize: pxToRem(TypographySizes.headingMedium.fontSize),
    lineHeight: pxToRem(TypographySizes.headingMedium.lineHeight),
    fontWeight: TypographySizes.headingMedium.fontWeight,
  },
  headingSmall: {
    fontSize: pxToRem(TypographySizes.headingSmall.fontSize),
    lineHeight: pxToRem(TypographySizes.headingSmall.lineHeight),
    fontWeight: TypographySizes.headingSmall.fontWeight,
  },
  bodyLarge: {
    fontSize: pxToRem(TypographySizes.bodyLarge.fontSize),
    lineHeight: pxToRem(TypographySizes.bodyLarge.lineHeight),
    fontWeight: TypographySizes.bodyLarge.fontWeight,
  },
  bodyRegular: {
    fontSize: pxToRem(TypographySizes.bodyRegular.fontSize),
    lineHeight: pxToRem(TypographySizes.bodyRegular.lineHeight),
    fontWeight: TypographySizes.bodyRegular.fontWeight,
  },
  caption: {
    fontSize: pxToRem(TypographySizes.caption.fontSize),
    lineHeight: pxToRem(TypographySizes.caption.lineHeight),
    fontWeight: TypographySizes.caption.fontWeight,
  },
} as const;

/**
 * Re-export shared tokens for convenience
 */
export {
  PrimaryColors,
  SecondaryColors,
  BackgroundColors,
  CornerRadii,
  BorderWidths,
  BorderColors,
  SemanticColors,
} from '@eko/shared/design-tokens';

export type {
  PrimaryColor,
  SecondaryColor,
  CornerStyle,
  TypographyStyle,
} from '@eko/shared/design-tokens';
