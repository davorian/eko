# How to Restart After Design Tokens Setup

## The Issue

The TypeScript compiler is showing errors because it can't find the new design token libraries. This is expected - the dev servers need a **full restart** to pick up the new TypeScript path mappings in `tsconfig.base.json`.

## How to Fix

### Option 1: Kill All Servers and Restart (Recommended)

1. **Stop all running dev servers** (Ctrl+C in each terminal, or run):
   ```bash
   pkill -f "nx serve"
   pkill -f "webpack"
   ```

2. **Wait a moment** for all processes to fully terminate:
   ```bash
   sleep 3
   ```

3. **Start the web dev server fresh**:
   ```bash
   npx nx serve web-host
   ```

### Option 2: Quick Restart

If you're in the terminal where the web server is running:
1. Press `Ctrl+C` to stop the server
2. Run: `npx nx serve web-host`

## What Changed

The new library structure has been set up with proper TypeScript path mappings:

- `@eko/shared/design-tokens` → `libs/shared/design-tokens/src/index.ts`
- `@eko/web/design-tokens` → `libs/web/design-tokens/src/index.ts`
- `@eko/mobile/design-tokens` → `libs/mobile/design-tokens/src/index.ts`

These mappings are in `tsconfig.base.json` and will be recognized once you restart the dev server.

## Verification

After restarting, you should see:
- ✅ No TypeScript errors
- ✅ Server compiles successfully
- ✅ Corner annotation visible on web: "Sharp: 0px • Subtle: 4px • Rounded: 16px"

## Files to Check

If errors persist after restart, verify these files exist:
- `libs/shared/design-tokens/src/index.ts`
- `libs/web/design-tokens/src/index.ts`
- `libs/mobile/design-tokens/src/index.ts`
- `tsconfig.base.json` (should have the three path mappings)

## Need Help?

See `DESIGN_TOKENS_SETUP.md` for full documentation on the design token system.
