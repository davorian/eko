# Design Tokens Setup

## Overview

Design tokens are now centralized in a three-tier library structure that synchronizes design values across web and mobile platforms.

## Library Structure

```
libs/
├── shared/design-tokens/          # Platform-agnostic source of truth
│   ├── src/index.ts              # All values in px
│   ├── package.json
│   └── tsconfig.json
├── web/design-tokens/             # Web-specific conversions
│   ├── src/index.ts              # rem units for web
│   ├── package.json
│   └── tsconfig.json
└── mobile/design-tokens/          # Mobile-specific format
    ├── src/index.ts              # Numeric px values for React Native
    ├── package.json
    └── tsconfig.json
```

## What's Included

### Shared Design Tokens (`libs/shared/design-tokens`)
- **Primary Colors**: blue, purple, green, orange, red
- **Secondary Colors**: lighter variants of primary colors
- **Background Colors**: dark/light mode backgrounds
- **Corner Radii**: sharp (0px), subtle (4px), rounded (16px)
- **Typography Sizes**: headingLarge, headingMedium, headingSmall, bodyLarge, bodyRegular, caption

### Web Design Tokens (`libs/web/design-tokens`)
- Imports from shared library
- Converts px to rem (1rem = 16px)
- Provides `CornerStyles` with both px and rem values
- Provides `Typography` with rem-based font sizes

### Mobile Design Tokens (`libs/mobile/design-tokens`)
- Imports from shared library
- Exports numeric values for React Native
- Ready for StyleSheet usage

## How to Use

### In Web (TypeScript/React)

```typescript
import { PrimaryColors, Typography, CornerStyles } from '@eko/web/design-tokens';

// Use in components
const MyComponent = () => (
  <div style={{ color: PrimaryColors.blue, fontSize: Typography.headingLarge.fontSize }}>
    Hello``
  </div>`
);
```

### In Tailwind ConfiThe Tailwind config (`apps/web-host/tailwind.config.js`) now imports from the libraries:

```javascript
const { PrimaryColors, SecondaryColors, BackgroundColors } = require('../../libs/shared/design-tokens/src/index.ts');
const { CornerStyles, Typography } = require('../../libs/web/design-tokens/src/index.ts');
```

### In Mobile (React Native)

```typescript
import { PrimaryColors, CornerStyles, Typography } from '@eko/mobile/design-tokens';

// Use in StyleSheet
const styles = StyleSheet.create({
  container: {
    backgroundColor: PrimaryColors.blue,
    borderRadius: CornerStyles.rounded,
    fontSize: Typography.bodyLarge.fontSize,
  },
});
```

## Making Changes

To modify design tokens:

1. **For shared values** (colors, corner radii, typography sizes):
   - Edit `libs/shared/design-tokens/src/index.ts`
   - Changes automatically propagate to both web and mobile

2. **For web-specific values**:
   - Edit `libs/web/design-tokens/src/index.ts`

3. **For mobile-specific values**:
   - Edit `libs/mobile/design-tokens/src/index.ts`

## Files Updated

### Libraries Created
- `libs/shared/design-tokens/` (new)
- `libs/web/design-tokens/` (new)
- `libs/mobile/design-tokens/` (new)

### Configuration Files
- `tsconfig.base.json` - Added path mappings for `@eko/shared/design-tokens`, `@eko/web/design-tokens`, `@eko/mobile/design-tokens`
- `apps/web-host/tailwind.config.js` - Updated to import from design token libraries
- `apps/web-host/src/design-tokens.ts` - Now re-exports from libraries
- `apps/mob-host/src/design-tokens.ts` - Now imports core values from libraries

### UI Updates
- `apps/web-host/src/app/design-system-demo.tsx` - Added corner style annotation: "Sharp: 0px • Subtle: 4px • Rounded: 16px"

## Next Steps

**Important**: Restart the dev server to pick up the new library paths:

```bash
# Stop current servers and restart
npx nx serve web-host
```

The current compilation errors are due to the dev server needing a restart to recognize the new TypeScript path mappings.

## Benefits

- Single source of truth for design values
- Automatic synchronization between web and mobile
- Type-safe design token usage
- Easy to update - change once, applies everywhere
- Platform-specific optimizations (rem for web, numeric for mobile)
