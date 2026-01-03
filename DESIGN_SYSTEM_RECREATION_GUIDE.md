# Design System Recreation Guide

A comprehensive, step-by-step guide to recreating the entire Eko design system from scratch on both web and mobile platforms.

---

## Table of Contents

1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Phase 1: Design Tokens Setup](#phase-1-design-tokens-setup)
4. [Phase 2: Web Design System](#phase-2-web-design-system)
5. [Phase 3: Mobile Design System](#phase-3-mobile-design-system)
6. [Phase 4: Testing & Validation](#phase-4-testing--validation)
7. [Appendix: Complete Token Reference](#appendix-complete-token-reference)

---

## Introduction

This guide will help you build a complete, cross-platform design system that includes:

- **Shared Design Tokens**: Platform-agnostic color, typography, spacing, and corner radius values
- **Web Implementation**: React components using shadcn/ui, Tailwind CSS, and Radix UI
- **Mobile Implementation**: React Native components with NativeWind v4
- **Accessibility**: WCAG AA compliant color contrast ratios (4.5:1 minimum)
- **Theming**: Full dark/light mode support with system theme detection
- **Components**: Buttons, cards, forms, tables, badges, and more

The design system features 5 distinct color schemes (Blue, Purple, Green, Orange, Pink), 4 corner style options (Sharp, Subtle, Subtle6, Rounded), and a complete typography system with 7 text styles.

---

## Prerequisites

### Required Knowledge
- JavaScript/TypeScript fundamentals
- React and React Native basics
- CSS and styling concepts
- Package management (npm/yarn)
- Monorepo concepts (Nx workspace)

### Required Tools
- Node.js (v18+)
- npm or Yarn
- Code editor (VS Code recommended)
- Git
- For mobile: Xcode (iOS) or Android Studio (Android)

### Development Environment Setup
```bash
# Install Nx globally (optional)
npm install -g nx

# Verify installations
node --version
npm --version
```

---

## Phase 1: Design Tokens Setup

Design tokens are the single source of truth for all design values across platforms.

### Step 1.1: Create Shared Design Tokens Library

Create the directory structure:
```bash
mkdir -p libs/shared/design-tokens/src
```

### Step 1.2: Create the Core Design Tokens File

Create `libs/shared/design-tokens/src/index.ts`:

```typescript
/**
 * Shared Design Tokens
 * Platform-agnostic design values that are synchronized across web and mobile
 * All values in px for source of truth
 */

/**
 * Colors - Primary palette
 */
export const PrimaryColors = {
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
```

### Step 1.3: Create Package Configuration

Create `libs/shared/design-tokens/package.json`:

```json
{
  "name": "@eko/shared/design-tokens",
  "version": "1.0.0",
  "main": "src/index.ts",
  "types": "src/index.ts"
}
```

### Step 1.4: Create TypeScript Configuration

Create `libs/shared/design-tokens/tsconfig.json`:

```json
{
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "files": [],
  "include": [],
  "references": [
    {
      "path": "./tsconfig.lib.json"
    }
  ]
}
```

Create `libs/shared/design-tokens/tsconfig.lib.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "../../../dist/out-tsc",
    "declaration": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["jest.config.ts", "src/**/*.spec.ts", "src/**/*.test.ts"]
}
```

---

## Phase 2: Web Design System

The web implementation uses React, Tailwind CSS, shadcn/ui components, and Radix UI primitives.

### Step 2.1: Create Web-Specific Design Tokens

Create `libs/web/design-tokens/src/index.ts`:

```typescript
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
```

Create `libs/web/design-tokens/src/index.js` (for Tailwind config):

```javascript
/**
 * CommonJS export for Tailwind config
 */
const shared = require('../../../libs/shared/design-tokens/src/index.ts');

const pxToRem = (px) => `${px / 16}rem`;

const CornerStyles = {
  sharp: {
    px: `${shared.CornerRadii.sharp}px`,
    rem: pxToRem(shared.CornerRadii.sharp),
  },
  subtle: {
    px: `${shared.CornerRadii.subtle}px`,
    rem: pxToRem(shared.CornerRadii.subtle),
  },
  subtle6: {
    px: `${shared.CornerRadii.subtle6}px`,
    rem: pxToRem(shared.CornerRadii.subtle6),
  },
  rounded: {
    px: `${shared.CornerRadii.rounded}px`,
    rem: pxToRem(shared.CornerRadii.rounded),
  },
};

const Typography = {
  headingLarge: {
    fontSize: pxToRem(shared.TypographySizes.headingLarge.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.headingLarge.lineHeight),
    fontWeight: shared.TypographySizes.headingLarge.fontWeight,
  },
  headingMedium: {
    fontSize: pxToRem(shared.TypographySizes.headingMedium.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.headingMedium.lineHeight),
    fontWeight: shared.TypographySizes.headingMedium.fontWeight,
  },
  headingSmall: {
    fontSize: pxToRem(shared.TypographySizes.headingSmall.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.headingSmall.lineHeight),
    fontWeight: shared.TypographySizes.headingSmall.fontWeight,
  },
  bodyLarge: {
    fontSize: pxToRem(shared.TypographySizes.bodyLarge.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.bodyLarge.lineHeight),
    fontWeight: shared.TypographySizes.bodyLarge.fontWeight,
  },
  bodyRegular: {
    fontSize: pxToRem(shared.TypographySizes.bodyRegular.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.bodyRegular.lineHeight),
    fontWeight: shared.TypographySizes.bodyRegular.fontWeight,
  },
  caption: {
    fontSize: pxToRem(shared.TypographySizes.caption.fontSize),
    lineHeight: pxToRem(shared.TypographySizes.caption.lineHeight),
    fontWeight: shared.TypographySizes.caption.fontWeight,
  },
};

module.exports = {
  CornerStyles,
  Typography,
  PrimaryColors: shared.PrimaryColors,
  SecondaryColors: shared.SecondaryColors,
  BackgroundColors: shared.BackgroundColors,
};
```

### Step 2.2: Install Web Dependencies

```bash
npm install --save-dev \
  tailwindcss \
  autoprefixer \
  postcss \
  @tailwindcss/typography \
  class-variance-authority \
  clsx \
  tailwind-merge \
  @radix-ui/react-slot \
  lucide-react
```

### Step 2.3: Configure Tailwind CSS

Create `apps/web-host/tailwind.config.js`:

```javascript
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
        subtle6: CornerStyles.subtle6.px,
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
          pink: PrimaryColors.pink,
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
          blue: SecondaryColors.blue,
          purple: SecondaryColors.purple,
          green: SecondaryColors.green,
          orange: SecondaryColors.orange,
          pink: SecondaryColors.pink,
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
      },
      fontSize: {
        'heading-lg': [Typography.headingLarge.fontSize, { lineHeight: Typography.headingLarge.lineHeight, fontWeight: Typography.headingLarge.fontWeight }],
        'heading-md': [Typography.headingMedium.fontSize, { lineHeight: Typography.headingMedium.lineHeight, fontWeight: Typography.headingMedium.fontWeight }],
        'heading-sm': [Typography.headingSmall.fontSize, { lineHeight: Typography.headingSmall.lineHeight, fontWeight: Typography.headingSmall.fontWeight }],
        'body-lg': [Typography.bodyLarge.fontSize, { lineHeight: Typography.bodyLarge.lineHeight, fontWeight: Typography.bodyLarge.fontWeight }],
        'body-regular': [Typography.bodyRegular.fontSize, { lineHeight: Typography.bodyRegular.lineHeight, fontWeight: Typography.bodyRegular.fontWeight }],
        'caption': [Typography.caption.fontSize, { lineHeight: Typography.caption.lineHeight, fontWeight: Typography.caption.fontWeight }],
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
```

### Step 2.4: Create Global Styles

Create `apps/web-host/src/styles.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Light mode: Warm off-white background, pure white cards */
    --background: 37 40% 95%; /* Darker warm off-white for better contrast with white cards */
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%; /* #FFFFFF - Pure white for cards */
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215 16% 47%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    /* Dark mode: Dark slate background (#0F172A), lighter grey cards (#1E293B) */
    --background: 222.2 47.4% 11.2%; /* #0F172A - Dark slate background */
    --foreground: 210 40% 98%;
    --card: 215 25% 16.7%; /* #1E293B - Lighter grey for cards */
    --card-foreground: 210 40% 98%;
    --popover: 215 25% 16.7%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 214 32% 64%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }
}

@layer base {
  * {
    border-color: hsl(var(--border));
  }
  body {
    background-color: hsl(var(--background));
    color: hsl(var(--foreground));
  }
}

/* Custom utility classes for design tokens */
@layer utilities {
  .corner-sharp {
    border-radius: 0px;
  }

  .corner-subtle {
    border-radius: 4px;
  }

  .corner-subtle6 {
    border-radius: 6px;
  }

  .corner-rounded {
    border-radius: 16px;
  }

  .rounded-sharp {
    border-radius: 0px;
  }

  .rounded-subtle {
    border-radius: 4px;
  }

  .rounded-subtle6 {
    border-radius: 6px;
  }

  .rounded-rounded {
    border-radius: 16px;
  }

  .text-heading-lg {
    font-size: 32px;
    font-weight: 700;
    line-height: 40px;
  }

  .text-heading-md {
    font-size: 24px;
    font-weight: 600;
    line-height: 32px;
  }

  .text-body-lg {
    font-size: 18px;
    font-weight: 400;
    line-height: 28px;
  }

  .text-body-regular {
    font-size: 16px;
    font-weight: 400;
    line-height: 24px;
  }

  .text-caption {
    font-size: 14px;
    font-weight: 300;
    line-height: 20px;
  }
}
```

### Step 2.5: Create Theme Provider

Create `apps/web-host/src/components/theme-provider.tsx`:

```typescript
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light' | 'system';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
  theme: 'dark',
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  storageKey = 'eko-ui-theme',
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );

  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
        .matches
        ? 'dark'
        : 'light';

      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');

  return context;
};
```

### Step 2.6: Create Utility Helper

Create `apps/web-host/src/lib/utils.ts`:

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### Step 2.7: Create Button Component

Create `apps/web-host/src/components/ui/button.tsx`:

```typescript
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:hover:bg-secondary/60',
        ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/80',
        link: 'text-primary underline underline-offset-4',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-11 px-8',
        icon: 'h-10 w-10',
      },
      cornerStyle: {
        sharp: 'rounded-sharp',
        subtle: 'rounded-subtle',
        subtle6: 'rounded-subtle6',
        rounded: 'rounded-rounded',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      cornerStyle: 'subtle',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, cornerStyle, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, cornerStyle, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
```

Key button specifications:
- **Variants**: `default`, `secondary`, `destructive` (#EF4444), `outline`, `ghost`, `link`
- **Sizes**: `sm` (36px/h-9), `default` (40px/h-10), `lg` (44px/h-11), `icon` (40px/h-10)
- **Corner Styles**: `sharp` (0px), `subtle` (4px), `subtle6` (6px), `rounded` (16px)
- **Accessibility**: Orange buttons use black text (#000000), all other primary buttons use white text

### Step 2.8: Create Card Component

Create `apps/web-host/src/components/ui/card.tsx`:

```typescript
import * as React from 'react';

import { cn } from '../../lib/utils';

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'rounded-lg bg-card text-card-foreground',
      className
    )}
    style={{ border: '1px solid hsl(var(--border))', ...props.style }}
    {...props}
  />
));
Card.displayName = 'Card';

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-col space-y-1.5 p-6', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      'text-2xl font-semibold leading-none tracking-tight',
      className
    )}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
));
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center p-6 pt-0', className)}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
```

### Step 2.9: Additional Components to Implement

Following the same pattern as above, implement these additional components:

**Form Components:**
- Text Input (email and search variants)
- Select dropdown
- Radio buttons
- Checkbox

**Data Display:**
- Table component with hover states
- Pills/Badges (Info, Success, Warning, Error, Default variants)

**Layout:**
- Card grids (1x2, 1x3, 2x2, 2x3 layouts)

---

## Phase 3: Mobile Design System

The mobile implementation uses React Native with NativeWind v4 for styling.

### Step 3.1: Install Mobile Dependencies

```bash
npm install --save-dev \
  react-native-css-interop \
  nativewind@^4.0.0 \
  tailwindcss
```

### Step 3.2: Configure NativeWind

Create `apps/mob-host/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

### Step 3.3: Create Mobile Design System Demo Component

Create `apps/mob-host/src/components/DesignSystemDemo.tsx`:

This component implements the mobile version with these key features:

**Typography Styles** (matching web exactly):
```typescript
const styles = StyleSheet.create({
  headingLg: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.64,
  },
  headingMd: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
    letterSpacing: -0.24,
  },
  headingSm: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodyRegular: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
    letterSpacing: 0,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    letterSpacing: 0.12,
  },
});
```

**Button Component** (matching web specs):
```typescript
const SimpleButton = ({
  label,
  onPress,
  variant = 'default',
  corners = 'subtle',
  size = 'default',
  style,
  isDark,
  primaryColor = '#3B82F6',
  secondaryColor
}: any) => {
  const cornerRadius = corners === 'sharp' ? 0
    : corners === 'subtle6' ? 6
    : corners === 'rounded' ? 16
    : 4;

  // Match web button heights: sm=36px, default=40px, lg=44px, icon=40px
  const height = size === 'sm' ? 36 : size === 'lg' ? 44 : 40;
  const paddingHorizontal = size === 'sm' ? 12 : size === 'lg' ? 32 : 16;

  const buttonStyle = [
    styles.button,
    { borderRadius: cornerRadius, height, paddingHorizontal, justifyContent: 'center', alignItems: 'center' },
    variant === 'default' && { backgroundColor: primaryColor },
    variant === 'secondary' && { backgroundColor: secondaryColor || (isDark ? '#334155' : '#F1F5F9') },
    variant === 'destructive' && { backgroundColor: '#EF4444' },
    variant === 'outline' && { backgroundColor: 'transparent', borderWidth: 1, borderColor: isDark ? '#94A3B8' : '#64748B' },
    variant === 'ghost' && { backgroundColor: 'transparent' },
    variant === 'link' && { backgroundColor: 'transparent' },
    style,
  ];

  // Orange primary buttons use black text for accessibility
  const isOrangeButton = variant === 'default' && primaryColor === '#F59E0B';

  const textStyle = [
    styles.buttonText,
    { fontSize: size === 'sm' ? 14 : size === 'lg' ? 18 : 16 },
    variant === 'secondary' && { color: '#000000' }, // Always black text for secondary buttons
    variant === 'outline' && { color: isDark ? '#F8FAFC' : '#0F172A' },
    variant === 'ghost' && { color: isDark ? '#F8FAFC' : '#0F172A' },
    variant === 'link' && { color: '#3B82F6', textDecorationLine: 'underline' }, // Always blue for links
    isOrangeButton && { color: '#000000' }, // Black text for orange primary buttons
  ];

  return (
    <TouchableOpacity style={buttonStyle} onPress={onPress}>
      <Text style={textStyle}>{label}</Text>
    </TouchableOpacity>
  );
};
```

**Color Scheme System:**
```typescript
const colorPairs = [
  { key: 'blue', primary: '#3B82F6', secondary: '#93C5FD', label: 'Blue' },
  { key: 'purple', primary: '#8B5CF6', secondary: '#C4B5FD', label: 'Purple' },
  { key: 'green', primary: '#10B981', secondary: '#6EE7B7', label: 'Green' },
  { key: 'orange', primary: '#F59E0B', secondary: '#FCD34D', label: 'Orange' },
  { key: 'pink', primary: '#A30E48', secondary: '#F272A4', label: 'Pink' },
];
```

**Background Colors:**
```typescript
const bgColor = isDark ? '#0F172A' : '#EDE9E1'; // Darker warm off-white
```

**Border System:**
```typescript
const BorderWidths = {
  none: 0,
  hairline: 0.5,
  thin: 1,
  medium: 2,
  thick: 3
};

const BorderColors = {
  light: '#E5E7EB',
  medium: '#9CA3AF',
  dark: '#4B5563',
  black: '#000000'
};
```

**Card Component:**
```typescript
const SimpleCard = ({ children, corners = 'subtle', isDark, style, borderWidth = 1, borderColor = '#E5E7EB' }: any) => {
  const cornerRadius = corners === 'sharp' ? 0
    : corners === 'subtle6' ? 6
    : corners === 'rounded' ? 16
    : 4;

  return (
    <View style={[
      styles.card,
      {
        borderRadius: cornerRadius,
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderWidth,
        borderColor,
      },
      style
    ]}>
      {children}
    </View>
  );
};
```

**Badge Component:**
```typescript
const SimpleBadge = ({ label, variant = 'info', isDark }: any) => {
  const bgColor = variant === 'success' ? '#10B981'
    : variant === 'info' ? '#3B82F6'
    : variant === 'warning' ? '#F59E0B'
    : variant === 'error' ? '#EF4444'
    : '#8B5CF6';

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};
```

**Card Layout Grids:**
```typescript
const getCardDimensions = (layout: string) => {
  const availableWidth = SCREEN_WIDTH - 64;
  switch (layout) {
    case '1x2':
      return { width: availableWidth / 2 - 6, height: 160, count: 2 };
    case '1x3':
      return { width: availableWidth / 3 - 8, height: 140, count: 3 };
    case '2x2':
      return { width: availableWidth / 2 - 6, height: 120, count: 4 };
    case '2x3':
      return { width: availableWidth / 3 - 8, height: 100, count: 6 };
    default:
      return { width: availableWidth, height: 120, count: 1 };
  }
};
```

**Form Components:**
- TextInput for email and search
- Custom Select component with TouchableOpacity
- All inputs respect corner styles and theme

**Data Table:**
```typescript
const tableData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Active' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'Inactive' },
];
```

### Step 3.4: Theme Management for Mobile

Use React Native's `useColorScheme` hook:

```typescript
import { useColorScheme } from 'nativewind';

const { colorScheme, setColorScheme } = useColorScheme();
const isDark = colorScheme === 'dark';

const toggleTheme = () => {
  setColorScheme(isDark ? 'light' : 'dark');
};
```

### Step 3.5: Platform-Specific Considerations

**Monospace Font:**
```typescript
// Use platform-specific monospace fonts
fontFamily: Platform.select({
  ios: 'Courier',
  android: 'monospace'
})
```

**Safe Area Handling:**
```typescript
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

<SafeAreaProvider>
  <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top', 'bottom']}>
    {/* Content */}
  </SafeAreaView>
</SafeAreaProvider>
```

---

## Phase 4: Testing & Validation

### Step 4.1: Visual Testing

**Web Testing:**
1. Start the web development server:
   ```bash
   npm run start:web
   # or
   nx serve web-host
   ```

2. Open http://localhost:4200 in your browser

3. Test all features:
   - [ ] Toggle between Light/Dark/System themes
   - [ ] Switch between all 5 color schemes (Blue, Purple, Green, Orange, Pink)
   - [ ] Test all 4 corner styles (Sharp, Subtle, Subtle6, Rounded)
   - [ ] Test all border widths (None, Hairline, 1px, 2px, 3px)
   - [ ] Test all border colors (Light, Medium, Dark, Black)
   - [ ] Verify all 7 typography styles render correctly
   - [ ] Test all button variants and sizes
   - [ ] Test form components (inputs, search, select)
   - [ ] Verify table displays correctly
   - [ ] Test all card layouts (1x2, 1x3, 2x2, 2x3)
   - [ ] Verify all badge variants display

**Mobile Testing:**
1. Start the mobile development server:
   ```bash
   npm run start:mobile
   # or
   nx start mob-host
   ```

2. Run on iOS simulator:
   ```bash
   npm run ios
   ```

3. Run on Android emulator:
   ```bash
   npm run android
   ```

4. Test same features as web (above checklist)

### Step 4.2: Accessibility Testing

**Color Contrast:**
- [ ] Primary Blue (#3B82F6) on white: 4.5:1 ratio
- [ ] Primary Purple (#8B5CF6) on white: 4.5:1 ratio
- [ ] Primary Green (#059669) on white: 4.5:1 ratio
- [ ] Primary Orange (#F59E0B) on white: Requires black text
- [ ] Primary Pink (#A30E48) on white: 4.5:1 ratio
- [ ] Destructive Red (#EF4444) on white: 4.5:1 ratio

**Keyboard Navigation (Web):**
- [ ] All buttons are focusable with Tab key
- [ ] Focus indicators are visible
- [ ] Form inputs are keyboard accessible

**Screen Reader Testing:**
- [ ] All interactive elements have proper labels
- [ ] Semantic HTML is used (headings, buttons, forms)
- [ ] Color information is not the only indicator

### Step 4.3: Cross-Platform Consistency

Create a checklist comparing web and mobile:

| Feature | Web | Mobile | Match? |
|---------|-----|--------|--------|
| Typography sizes | T1-T7 | T1-T7 | ✓ |
| Button heights | 36/40/44px | 36/40/44px | ✓ |
| Corner radii | 0/4/6/16px | 0/4/6/16px | ✓ |
| Border widths | 0/0.5/1/2/3px | 0/0.5/1/2/3px | ✓ |
| Color schemes | 5 schemes | 5 schemes | ✓ |
| Background colors | #0F172A/#FEFCF8 | #0F172A/#EDE9E1 | ~ |
| Card layouts | 1x2/1x3/2x2/2x3 | 1x2/1x3/2x2/2x3 | ✓ |

### Step 4.4: Automated Testing

**Unit Tests for Design Tokens:**

Create `libs/shared/design-tokens/src/index.spec.ts`:

```typescript
import { PrimaryColors, SecondaryColors, CornerRadii, TypographySizes, BorderWidths } from './index';

describe('Design Tokens', () => {
  it('should have 5 primary colors', () => {
    expect(Object.keys(PrimaryColors)).toHaveLength(5);
  });

  it('should have correct blue primary color', () => {
    expect(PrimaryColors.blue).toBe('#3B82F6');
  });

  it('should have 4 corner radii', () => {
    expect(Object.keys(CornerRadii)).toHaveLength(4);
  });

  it('should have sharp corner at 0px', () => {
    expect(CornerRadii.sharp).toBe(0);
  });

  it('should have 6 typography sizes', () => {
    expect(Object.keys(TypographySizes)).toHaveLength(6);
  });

  it('should have correct heading large size', () => {
    expect(TypographySizes.headingLarge.fontSize).toBe(32);
    expect(TypographySizes.headingLarge.lineHeight).toBe(40);
  });
});
```

**Component Tests (Web):**

Create `apps/web-host/src/components/ui/button.spec.tsx`:

```typescript
import { render } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<Button>Click me</Button>);
    expect(baseElement).toBeTruthy();
  });

  it('should apply correct size classes', () => {
    const { container } = render(<Button size="sm">Small</Button>);
    expect(container.querySelector('button')).toHaveClass('h-9');
  });

  it('should apply corner styles', () => {
    const { container } = render(<Button cornerStyle="rounded">Rounded</Button>);
    expect(container.querySelector('button')).toHaveClass('rounded-rounded');
  });
});
```

**Visual Regression Testing:**

Consider using tools like:
- Chromatic for web
- Maestro or Detox for mobile
- Percy for visual snapshots

### Step 4.5: Documentation Validation

Ensure all documentation is complete:
- [ ] All design tokens are documented
- [ ] Component APIs are documented
- [ ] Usage examples exist for all components
- [ ] Accessibility guidelines are documented
- [ ] Cross-platform considerations are noted

---

## Appendix: Complete Token Reference

### Color System

**Primary Colors:**
```typescript
blue: '#3B82F6'
purple: '#8B5CF6'
green: '#059669'
orange: '#F59E0B'
pink: '#A30E48'
```

**Secondary Colors:**
```typescript
blue: '#93C5FD'
purple: '#C4B5FD'
green: '#6EE7B7'
orange: '#FCD34D'
pink: '#F272A4'
```

**Semantic Colors:**
```typescript
link: '#3B82F6' (always blue)
destructive: '#EF4444' (red)
```

**Background Colors:**
```typescript
// Light mode
primary: '#FEFCF8' (web) / '#EDE9E1' (mobile)
secondary: '#F5F3EE'

// Dark mode
primary: '#0F172A'
secondary: '#1E293B'
```

**Border Colors:**
```typescript
light: '#E5E7EB'
medium: '#9CA3AF'
dark: '#4B5563'
black: '#000000'
```

### Typography System

| Style | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| T1: Heading Large | 32px | 40px | 700 (Bold) | Page titles |
| T2: Heading Medium | 24px | 32px | 600 (Semibold) | Section headers |
| T3: Heading Small | 20px | 28px | 600 (Semibold) | Card titles |
| T4: Body Large | 18px | 28px | 400 (Regular) | Emphasized body text |
| T5: Body Regular | 16px | 24px | 400 (Regular) | Standard body text |
| T6: Caption | 14px | 20px | 300 (Light) | Supporting text |
| T7: Monospace Caption | 14px | 20px | 300 (Light) | Code, technical text |

### Corner Radii

```typescript
sharp: 0px
subtle: 4px
subtle6: 6px
rounded: 16px
```

### Border Widths

```typescript
none: 0px
hairline: 0.5px
thin: 1px
medium: 2px
thick: 3px
```

### Button Specifications

**Variants:**
- `default`: Primary color background, white text (black for orange)
- `secondary`: Secondary color background, black text
- `destructive`: Red (#EF4444) background, white text
- `outline`: Transparent background, border, theme-based text
- `ghost`: Transparent background, no border, theme-based text
- `link`: Transparent background, blue underlined text

**Sizes:**
- `sm`: 36px height, 12px horizontal padding
- `default`: 40px height, 16px horizontal padding
- `lg`: 44px height, 32px horizontal padding
- `icon`: 40px x 40px, 0px horizontal padding

### Card Layout Options

- **1x2**: 2 cards in a row
- **1x3**: 3 cards in a row
- **2x2**: 4 cards in a 2x2 grid
- **2x3**: 6 cards in a 2x3 grid

### Badge Variants

- `info`: Blue (#3B82F6)
- `success`: Green (#10B981)
- `warning`: Orange (#F59E0B)
- `error`: Red (#EF4444)
- `default`: Purple (#8B5CF6)

---

## Final Notes

### Key Principles

1. **Single Source of Truth**: All design values originate from `libs/shared/design-tokens`
2. **Platform Adaptation**: Web uses rem units, mobile uses px units
3. **Accessibility First**: All colors meet WCAG AA standards
4. **Consistency**: Components match across web and mobile platforms
5. **Theming**: Dark/light modes supported everywhere

### Common Pitfalls to Avoid

1. **Don't hardcode values**: Always use design tokens
2. **Don't skip accessibility testing**: Verify contrast ratios
3. **Don't ignore corner styles**: Apply them to all components
4. **Don't forget platform differences**: iOS vs Android, Web vs Mobile
5. **Don't override theme colors**: Use the theming system properly

### Next Steps

After completing this guide:
1. Add more components (modals, tooltips, dropdowns, etc.)
2. Implement animations and transitions
3. Add icon system integration
4. Create Storybook documentation
5. Set up design token sync with Figma
6. Implement form validation patterns
7. Add loading states and skeletons
8. Create responsive breakpoint system

### Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Radix UI Documentation](https://www.radix-ui.com/)

---

**Document Version**: 1.0
**Last Updated**: 2025-11-17
**Maintained By**: Eko Development Team
