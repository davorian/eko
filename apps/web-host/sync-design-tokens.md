# Design Token Synchronization Guide

## Overview

This guide explains how to keep design tokens synchronized between the web and mobile applications.

## Current Setup

### Web Design Tokens
**Location:** `/apps/web-host/src/design-tokens.ts`

```typescript
export const CornerStyles = {
  sharp: '0px',
  subtle: '4px',
  rounded: '16px',
} as const;

export const PrimaryColors = {
  blue: '#3B82F6',
  purple: '#8B5CF6',
  green: '#10B981',
  orange: '#F59E0B',
  red: '#EF4444',
} as const;

// ... more tokens
```

### Mobile Design Tokens
**Suggested Location:** `/apps/mob-design-system/src/design-tokens.ts` (or similar)

The mobile app should have a similar structure adapted for React Native.

## Token Categories

### 1. Corner Styles
- **sharp:** 0px
- **subtle:** 4px
- **rounded:** 16px

### 2. Primary Colors (WCAG AA Compliant)
- **blue:** #3B82F6
- **purple:** #8B5CF6
- **green:** #10B981
- **orange:** #F59E0B
- **red:** #EF4444

### 3. Secondary Colors
- **blue:** #93C5FD
- **purple:** #C4B5FD
- **green:** #6EE7B7
- **orange:** #FCD34D
- **red:** #FCA5A5

### 4. Background Colors

**Dark Mode (Default):**
- **primary:** #0F172A
- **secondary:** #1E293B

**Light Mode:**
- **primary:** #FFFFFF
- **secondary:** #F1F5F9

### 5. Typography
- **headingLarge:** 32px / 700 / 40px
- **headingMedium:** 24px / 600 / 32px
- **bodyLarge:** 18px / 400 / 28px
- **bodyRegular:** 16px / 400 / 24px
- **caption:** 14px / 300 / 20px

## Synchronization Workflow

### Manual Synchronization

1. **Make changes in one platform:**
   ```typescript
   // Update web-host/src/design-tokens.ts
   export const PrimaryColors = {
     blue: '#3B82F6', // Changed from old value
     // ... other colors
   };
   ```

2. **Update the other platform:**
   ```typescript
   // Update mob-design-system/src/design-tokens.ts
   export const PrimaryColors = {
     blue: '#3B82F6', // Match web value
     // ... other colors
   };
   ```

3. **Test both platforms:**
   ```bash
   # Test web
   nx serve web-host

   # Test mobile
   nx run-android mob-host
   nx run-ios mob-host
   ```

4. **Commit changes together:**
   ```bash
   git add apps/web-host/src/design-tokens.ts
   git add apps/mob-design-system/src/design-tokens.ts
   git commit -m "Update design tokens: Changed primary blue"
   ```

### Recommended: Shared Design Tokens Package

For better synchronization, create a shared package:

```
libs/design-tokens/
├── src/
│   ├── index.ts
│   ├── colors.ts
│   ├── typography.ts
│   ├── corners.ts
│   └── README.md
├── package.json
└── tsconfig.json
```

**Benefits:**
- Single source of truth
- Automatic synchronization
- Type safety across platforms
- Easier to maintain

**Implementation:**

1. Create the shared library:
   ```bash
   nx generate @nx/js:library design-tokens
   ```

2. Define tokens once:
   ```typescript
   // libs/design-tokens/src/colors.ts
   export const PrimaryColors = {
     blue: '#3B82F6',
     purple: '#8B5CF6',
     green: '#10B981',
     orange: '#F59E0B',
     red: '#EF4444',
   } as const;
   ```

3. Import in both platforms:
   ```typescript
   // Web
   import { PrimaryColors } from '@eko/design-tokens';

   // Mobile
   import { PrimaryColors } from '@eko/design-tokens';
   ```

## Validation Checklist

When updating design tokens, verify:

- [ ] Colors meet WCAG AA standards (4.5:1 contrast minimum)
- [ ] Font sizes are consistent across platforms
- [ ] Corner radii match design specifications
- [ ] Dark mode colors are tested
- [ ] Light mode colors are tested
- [ ] Mobile and web implementations match
- [ ] Documentation is updated
- [ ] Demo pages are updated

## Color Contrast Testing

Always test color combinations:

```bash
# Online tools
- WebAIM Contrast Checker: https://webaim.org/resources/contrastchecker/
- Coolors Contrast Checker: https://coolors.co/contrast-checker
```

**Minimum Requirements:**
- Normal text: 4.5:1 contrast ratio
- Large text (18px+ or 14px+ bold): 3:1 contrast ratio

## Update Frequency

**Recommended Schedule:**
- **Major updates:** Quarterly (Q1, Q2, Q3, Q4)
- **Minor updates:** As needed for bug fixes
- **Emergency updates:** Immediate for accessibility issues

## Communication

When updating design tokens:

1. **Notify the team** via Slack/email
2. **Document the changes** in CHANGELOG.md
3. **Update the demo pages** to showcase changes
4. **Run visual regression tests** if available
5. **Get design approval** before deployment

## Rollback Procedure

If issues occur after updating tokens:

1. **Identify the problematic commit:**
   ```bash
   git log --oneline -- "**/design-tokens.ts"
   ```

2. **Revert the changes:**
   ```bash
   git revert <commit-hash>
   ```

3. **Test the rollback:**
   ```bash
   nx serve web-host
   nx run-android mob-host
   ```

4. **Deploy the fix:**
   ```bash
   git push origin main
   ```

## Future Improvements

Consider implementing:

1. **Automated sync scripts**
2. **Visual regression testing**
3. **Design token documentation generator**
4. **Figma integration for token export**
5. **Design token versioning**

## Resources

- [Design Tokens W3C Community Group](https://www.w3.org/community/design-tokens/)
- [Style Dictionary](https://amzn.github.io/style-dictionary/)
- [Theo by Salesforce](https://github.com/salesforce-ux/theo)
