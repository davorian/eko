/**
 * Web-specific Design Tokens (JavaScript export for build tools)
 * Converts shared tokens to web-friendly formats (rem units, CSS variables)
 */

const {
  PrimaryColors,
  SecondaryColors,
  CornerRadii,
  TypographySizes,
  BackgroundColors,
} = require('../../../shared/design-tokens/src/index.js');

/**
 * Convert px to rem (assuming 1rem = 16px)
 */
const pxToRem = (px) => `${px / 16}rem`;

/**
 * Corner Styles in px and rem
 */
const CornerStyles = {
  sharp: {
    px: `${CornerRadii.sharp}px`,
    rem: pxToRem(CornerRadii.sharp),
  },
  subtle: {
    px: `${CornerRadii.subtle}px`,
    rem: pxToRem(CornerRadii.subtle),
  },
  rounded: {
    px: `${CornerRadii.rounded}px`,
    rem: pxToRem(CornerRadii.rounded),
  },
};

/**
 * Typography with rem units for web
 */
const Typography = {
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
};

module.exports = {
  PrimaryColors,
  SecondaryColors,
  BackgroundColors,
  CornerRadii,
  CornerStyles,
  Typography,
};
