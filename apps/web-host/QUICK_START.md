# Quick Start Guide - EKO Web Design System

## Getting Started

The design system is already configured and ready to use. Here's how to get started:

### 1. Run the Development Server

```bash
# From the project root
nx serve web-host
```

The design system demo page will be available at `http://localhost:4200`

### 2. Import Components

```tsx
import { Button } from './components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello World</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Click me</Button>
      </CardContent>
    </Card>
  );
}
```

### 3. Use Design Tokens

```tsx
import { PrimaryColors, CornerStyles } from './design-tokens';

// In JSX
<div
  style={{
    backgroundColor: PrimaryColors.blue,
    borderRadius: CornerStyles.subtle
  }}
>
  Content
</div>

// Or with Tailwind classes
<div className="bg-primary-blue corner-subtle">
  Content
</div>
```

### 4. Theme Switching

```tsx
import { useTheme } from './components/theme-provider';

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      Toggle Theme
    </Button>
  );
}
```

## Available Components

### Button
- Variants: default, secondary, destructive, outline, ghost, link
- Sizes: sm, default, lg, icon
- Corner styles: sharp, subtle, rounded

### Card
- CardHeader
- CardTitle
- CardDescription
- CardContent
- CardFooter

## Design Tokens

### Colors
- **Primary:** blue, purple, green, orange, red
- **Secondary:** blue, purple, green, orange, red (lighter variants)
- **Background (Dark):** primary (#0F172A), secondary (#1E293B)
- **Background (Light):** primary (#FFFFFF), secondary (#F1F5F9)

### Typography
- **Heading Large:** 32px / 700 / 40px
- **Heading Medium:** 24px / 600 / 32px
- **Body Large:** 18px / 400 / 28px
- **Body Regular:** 16px / 400 / 24px
- **Caption:** 14px / 300 / 20px

### Corner Styles
- **Sharp:** 0px
- **Subtle:** 4px
- **Rounded:** 16px

## Tailwind Custom Classes

### Typography
```tsx
<h1 className="text-heading-lg">Heading Large</h1>
<h2 className="text-heading-md">Heading Medium</h2>
<p className="text-body-lg">Body Large</p>
<p className="text-body-regular">Body Regular</p>
<span className="text-caption">Caption</span>
```

### Corners
```tsx
<div className="corner-sharp">Sharp corners</div>
<div className="corner-subtle">Subtle corners</div>
<div className="corner-rounded">Rounded corners</div>
```

### Colors
```tsx
<div className="bg-primary-blue">Primary Blue</div>
<div className="bg-secondary-purple">Secondary Purple</div>
<div className="bg-bg-dark">Dark Background</div>
```

## Adding New shadcn/ui Components

1. Visit [shadcn/ui components](https://ui.shadcn.com/docs/components)
2. Choose a component
3. Copy the component code
4. Create a new file in `src/components/ui/`
5. Adapt the component to use design tokens
6. Export from `src/components/ui/index.ts`

Example:
```tsx
// src/components/ui/badge.tsx
import { cn } from '../../lib/utils';

export function Badge({ className, ...props }) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5",
        className
      )}
      {...props}
    />
  );
}
```

## Accessibility

All components are built with accessibility in mind:
- ✅ WCAG AA compliant colors
- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ Focus indicators
- ✅ Semantic HTML

## Need Help?

- Check `DESIGN_SYSTEM.md` for detailed documentation
- View the demo page for examples
- Refer to [shadcn/ui docs](https://ui.shadcn.com)
- Refer to [Tailwind CSS docs](https://tailwindcss.com)
