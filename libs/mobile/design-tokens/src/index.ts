/**
 * Mobile-specific Design Tokens
 * Converts shared tokens to React Native formats (numeric px values)
 */

import {
  PrimaryColors,
  SecondaryColors,
  CornerRadii,
  TypographySizes,
  BackgroundColors,
} from '@eko/shared/design-tokens';

/**
 * Corner Styles as numeric values for React Native borderRadius
 */
export const CornerStyles = {
  sharp: CornerRadii.sharp,
  subtle: CornerRadii.subtle,
  rounded: CornerRadii.rounded,
} as const;

/**
 * Typography styles formatted for React Native
 */
export const Typography = {
  headingLarge: {
    fontSize: TypographySizes.headingLarge.fontSize,
    lineHeight: TypographySizes.headingLarge.lineHeight,
    fontWeight: TypographySizes.headingLarge.fontWeight as '700',
  },
  headingMedium: {
    fontSize: TypographySizes.headingMedium.fontSize,
    lineHeight: TypographySizes.headingMedium.lineHeight,
    fontWeight: TypographySizes.headingMedium.fontWeight as '600',
  },
  headingSmall: {
    fontSize: TypographySizes.headingSmall.fontSize,
    lineHeight: TypographySizes.headingSmall.lineHeight,
    fontWeight: TypographySizes.headingSmall.fontWeight as '600',
  },
  bodyLarge: {
    fontSize: TypographySizes.bodyLarge.fontSize,
    lineHeight: TypographySizes.bodyLarge.lineHeight,
    fontWeight: TypographySizes.bodyLarge.fontWeight as '400',
  },
  bodyRegular: {
    fontSize: TypographySizes.bodyRegular.fontSize,
    lineHeight: TypographySizes.bodyRegular.lineHeight,
    fontWeight: TypographySizes.bodyRegular.fontWeight as '400',
  },
  caption: {
    fontSize: TypographySizes.caption.fontSize,
    lineHeight: TypographySizes.caption.lineHeight,
    fontWeight: TypographySizes.caption.fontWeight as '300',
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
} from '@eko/shared/design-tokens';

export type {
  PrimaryColor,
  SecondaryColor,
  CornerStyle,
  TypographyStyle,
} from '@eko/shared/design-tokens';
