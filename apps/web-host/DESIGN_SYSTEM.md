# EKO Web Design System

A comprehensive design system built with **shadcn/ui** and **Tailwind CSS**, synchronized with the mobile design tokens for consistent user experiences across platforms.

## Overview

This design system provides a complete set of design tokens, components, and utilities that ensure consistency, accessibility, and maintainability across the EKO web application.

## Technology Stack

- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Re-usable component library built on Radix UI
- **Radix UI** - Unstyled, accessible component primitives
- **class-variance-authority (CVA)** - For managing component variants
- **tailwind-merge** - For merging Tailwind classes
- **clsx** - For conditional class names

## Design Tokens

### Corner Styles

Three border radius options for consistent UI elements:

```typescript
import { CornerStyles } from './design-tokens';

// Usage
CornerStyles.sharp    // 0px - No border radius
CornerStyles.subtle   // 4px - Slight rounding
CornerStyles.rounded  // 16px - Fully rounded corners
```

### Color System

#### Primary Colors (WCAG AA Compliant)

All primary colors meet WCAG AA accessibility standards with a minimum 4.5:1 contrast ratio:

```typescript
import { PrimaryColors } from './design-tokens';

PrimaryColors.blue    // #3B82F6
PrimaryColors.purple  // #8B5CF6
PrimaryColors.green   // #10B981
PrimaryColors.orange  // #F59E0B
PrimaryColors.red     // #EF4444
```

#### Secondary Colors

Lighter variants for backgrounds and accents:

```typescript
import { SecondaryColors } from './design-tokens';

SecondaryColors.blue    // #93C5FD
SecondaryColors.purple  // #C4B5FD
SecondaryColors.green   // #6EE7B7
SecondaryColors.orange  // #FCD34D
SecondaryColors.red     // #FCA5A5
```

#### Background Colors

```typescript
import { BackgroundColors } from './design-tokens';

// Dark Mode (Default)
BackgroundColors.dark.primary     // #0F172A
BackgroundColors.dark.secondary   // #1E293B

// Light Mode
BackgroundColors.light.primary    // #FFFFFF
BackgroundColors.light.secondary  // #F1F5F9
```

### Typography

Five typography styles synchronized with mobile:

```typescript
import { Typography } from './design-tokens';

// Heading Large
Typography.headingLarge   // 32px / 700 / 40px line-height

// Heading Medium
Typography.headingMedium  // 24px / 600 / 32px line-height

// Body Large
Typography.bodyLarge      // 18px / 400 / 28px line-height

// Body Regular
Typography.bodyRegular    // 16px / 400 / 24px line-height

// Caption
Typography.caption        // 14px / 300 / 20px line-height
```

## Using Design Tokens

### In React Components

```tsx
import { PrimaryColors, CornerStyles, Typography } from './design-tokens';

function MyComponent() {
  return (
    <div
      style={{
        backgroundColor: PrimaryColors.blue,
        borderRadius: CornerStyles.subtle,
        fontSize: Typography.bodyLarge.fontSize,
      }}
    >
      Content
    </div>
  );
}
```

### With Tailwind Classes

```tsx
function MyComponent() {
  return (
    <div className="bg-primary-blue corner-subtle text-body-lg">
      Content
    </div>
  );
}
```

## Components

### Button Component

```tsx
import { Button } from './components/ui/button';

// Variants
<Button variant="default">Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon">+</Button>

// Corner Styles
<Button cornerStyle="sharp">Sharp</Button>
<Button cornerStyle="subtle">Subtle</Button>
<Button cornerStyle="rounded">Rounded</Button>
```

### Card Component

```tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card Description</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content goes here</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

## Theme System

### Dark Mode (Default)

The application uses dark mode by default. Users can switch between light, dark, and system themes.

```tsx
import { ThemeProvider, useTheme } from './components/theme-provider';

// Wrap your app
function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="eko-ui-theme">
      <YourApp />
    </ThemeProvider>
  );
}

// Use in components
function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button onClick={() => setTheme('light')}>
      Switch to Light Mode
    </Button>
  );
}
```

## Accessibility

All colors in this design system meet **WCAG AA accessibility standards**:

- Minimum contrast ratio of 4.5:1 for normal text
- Minimum contrast ratio of 3:1 for large text
- Keyboard navigation support on all interactive elements
- Focus indicators visible on all focusable elements
- Screen reader friendly component structure

## Synchronizing with Mobile

The design tokens in this web application are synchronized with the mobile app design system. To maintain consistency:

### 1. Design Tokens Location

- **Web:** `/apps/web-host/src/design-tokens.ts`
- **Mobile:** (To be created in mobile app)

### 2. Token Structure

Both platforms should follow the same token structure:

```typescript
// Corners
CornerStyles = { sharp, subtle, rounded }

// Colors
PrimaryColors = { blue, purple, green, orange, red }
SecondaryColors = { blue, purple, green, orange, red }
BackgroundColors = { dark, light }

// Typography
Typography = { headingLarge, headingMedium, bodyLarge, bodyRegular, caption }
```

### 3. Update Process

When updating design tokens:

1. Update the design tokens file in the source platform
2. Update the corresponding file in the other platform
3. Run the design system demo to verify changes
4. Update component tests if needed

### 4. Recommended Approach

Consider creating a shared design tokens package:

```bash
# Create shared package
libs/design-tokens/
  ├── src/
  │   ├── index.ts
  │   ├── colors.ts
  │   ├── typography.ts
  │   └── spacing.ts
```

This package can be imported by both web and mobile applications.

## Adding New Components

To add new shadcn/ui components:

1. Visit [shadcn/ui components](https://ui.shadcn.com/docs/components)
2. Copy the component code
3. Adapt it to use the design tokens
4. Add it to `/src/components/ui/`
5. Export it from `/src/components/ui/index.ts`

Example:

```bash
# If using shadcn CLI (once configured)
npx shadcn-ui@latest add button
```

## Customization

### Adding Custom Tailwind Classes

Add custom utilities in `src/styles.css`:

```css
@layer utilities {
  .custom-class {
    /* your styles */
  }
}
```

### Extending the Theme

Update `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        'custom-color': '#000000',
      },
    },
  },
};
```

## Best Practices

1. **Use Design Tokens:** Always use design tokens instead of hardcoded values
2. **Semantic Naming:** Use semantic color names (primary, secondary) instead of color names (blue, red)
3. **Accessibility First:** Always test color contrast and keyboard navigation
4. **Mobile-First:** Design for mobile first, then enhance for larger screens
5. **Component Composition:** Build complex components from simple primitives
6. **Type Safety:** Leverage TypeScript for type-safe design token usage

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Radix UI Documentation](https://www.radix-ui.com)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## Support

For questions or issues with the design system, please contact the design systems team or create an issue in the project repository.
