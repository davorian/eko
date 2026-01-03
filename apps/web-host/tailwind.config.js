/** @type {import('tailwindcss').Config} */
const path = require('path');
const { PrimaryColors, SecondaryColors, BackgroundColors } = require('../../libs/shared/design-tokens/src/index.js');
const { CornerStyles, Typography } = require('../../libs/web/design-tokens/src/index.js');

module.exports = {
  darkMode: ['class'],
  content: [
    path.join(__dirname, 'src/**/*.{js,jsx,ts,tsx}'),
  ],
  theme: {
    extend: {
      borderRadius: {
        sharp: CornerStyles.sharp.px,
        subtle: CornerStyles.subtle.px,
        rounded: CornerStyles.rounded.px,
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
          blue: PrimaryColors.blue,
          purple: PrimaryColors.purple,
          green: PrimaryColors.green,
          orange: PrimaryColors.orange,
          red: PrimaryColors.red,
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
          blue: SecondaryColors.blue,
          purple: SecondaryColors.purple,
          green: SecondaryColors.green,
          orange: SecondaryColors.orange,
          red: SecondaryColors.red,
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        'bg-dark': BackgroundColors.dark.primary,
        'bg-dark-secondary': BackgroundColors.dark.secondary,
        'bg-light': BackgroundColors.light.primary,
        'bg-light-secondary': BackgroundColors.light.secondary,
      },
      fontSize: {
        'heading-lg': [Typography.headingLarge.fontSize, { lineHeight: Typography.headingLarge.lineHeight, fontWeight: Typography.headingLarge.fontWeight }],
        'heading-md': [Typography.headingMedium.fontSize, { lineHeight: Typography.headingMedium.lineHeight, fontWeight: Typography.headingMedium.fontWeight }],
        'heading-sm': [Typography.headingSmall.fontSize, { lineHeight: Typography.headingSmall.lineHeight, fontWeight: Typography.headingSmall.fontWeight }],
        'body-lg': [Typography.bodyLarge.fontSize, { lineHeight: Typography.bodyLarge.lineHeight, fontWeight: Typography.bodyLarge.fontWeight }],
        'body-regular': [Typography.bodyRegular.fontSize, { lineHeight: Typography.bodyRegular.lineHeight, fontWeight: Typography.bodyRegular.fontWeight }],
        'caption': [Typography.caption.fontSize, { lineHeight: Typography.caption.lineHeight, fontWeight: Typography.caption.fontWeight }],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
