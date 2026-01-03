# Monorepo Setup Guide

**Comprehensive Step-by-Step Guide to Recreate the Eko Monorepo from Scratch**

Version: 1.0
Last Updated: November 2025

---

## Table of Contents

1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Phase 1: Repository Initialization](#phase-1-repository-initialization)
4. [Phase 2: Nx Workspace Setup](#phase-2-nx-workspace-setup)
5. [Phase 3: Shared Libraries](#phase-3-shared-libraries)
6. [Phase 4: Design Token System](#phase-4-design-token-system)
7. [Phase 5: Web Applications](#phase-5-web-applications)
8. [Phase 6: Mobile Applications](#phase-6-mobile-applications)
9. [Phase 7: Module Federation](#phase-7-module-federation)
10. [Phase 8: Build & Development Tools](#phase-8-build--development-tools)
11. [Phase 9: Git & Version Control](#phase-9-git--version-control)
12. [Phase 10: VSCode Configuration](#phase-10-vscode-configuration)
13. [Verification & Testing](#verification--testing)
14. [Appendix](#appendix)

---

## Introduction

### What is This Monorepo?

The Eko monorepo is a full-stack, cross-platform application architecture built using:

- **Nx**: Monorepo build system and task orchestration
- **React 19**: Modern React for web and mobile
- **React Native**: Cross-platform mobile development
- **Module Federation**: Micro-frontend architecture for web apps
- **Rspack**: Fast bundler for web applications
- **Metro**: React Native bundler
- **Tailwind CSS**: Utility-first CSS framework (web)
- **NativeWind**: Tailwind for React Native (mobile)
- **Design Tokens**: Shared design system across platforms

### Architecture Overview

```
eko/
├── apps/                      # Applications
│   ├── web-host/             # Web host app (Module Federation host)
│   ├── web-design-system/    # Web design system remote
│   ├── web-auth/             # Web auth remote
│   ├── mob-host/             # Mobile host app (React Native)
│   ├── mob-design-system/    # Mobile design system
│   └── auth/                 # Auth app (dual web/mobile)
├── libs/                      # Shared libraries
│   ├── shared/               # Cross-platform utilities
│   │   └── design-tokens/    # Platform-agnostic design tokens
│   ├── web/                  # Web-specific libs
│   │   └── design-tokens/    # Web design tokens (rem units)
│   ├── mobile/               # Mobile-specific libs
│   │   └── design-tokens/    # Mobile design tokens (px values)
│   ├── llm/                  # LLM orchestration library
│   ├── pedagogical/          # Teaching strategies
│   ├── types/                # Shared TypeScript types
│   ├── ui-components/        # Web UI components
│   ├── mob-ui-components/    # Mobile UI components
│   ├── mob-lib1/             # Mobile library 1
│   └── mob-lib2/             # Mobile library 2
└── configs/                   # Shared configurations
```

### Key Features

- **Monorepo Management**: Nx for build orchestration, caching, and task running
- **Code Sharing**: TypeScript path aliases for easy imports
- **Design System**: Unified design tokens across web and mobile
- **Module Federation**: Micro-frontends for web applications
- **Cross-Platform**: Shared business logic between web and mobile
- **Modern Tooling**: Latest React, TypeScript, and build tools

---

## Prerequisites

### Required Software

Before starting, ensure you have the following installed:

| Tool | Version | Purpose | Installation |
|------|---------|---------|--------------|
| **Node.js** | 20.x+ | JavaScript runtime | [nodejs.org](https://nodejs.org) |
| **Yarn** | 1.22.x+ | Package manager | `npm install -g yarn` |
| **Git** | 2.x+ | Version control | [git-scm.com](https://git-scm.com) |
| **Xcode** | Latest | iOS development (macOS only) | App Store |
| **Android Studio** | Latest | Android development | [developer.android.com](https://developer.android.com/studio) |
| **CocoaPods** | Latest | iOS dependency manager | `sudo gem install cocoapods` |
| **Watchman** | Latest | File watcher for React Native | `brew install watchman` (macOS) |

### Verify Installations

```bash
node --version    # Should be v20.x.x or higher
yarn --version    # Should be 1.22.x or higher
git --version     # Should be 2.x.x or higher
pod --version     # Should be 1.x.x or higher (macOS only)
watchman --version # Should be installed (macOS/Linux)
```

### Environment Setup

For React Native development on macOS:

```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Watchman
brew install watchman

# Install CocoaPods
sudo gem install cocoapods
```

For Android development, ensure:
- Android SDK is installed via Android Studio
- `ANDROID_HOME` environment variable is set
- Platform tools are in your PATH

---

## Phase 1: Repository Initialization

### Step 1.1: Create Repository Directory

```bash
# Create project directory
mkdir eko
cd eko

# Initialize Git repository
git init

# Create initial README
echo "# Eko" > README.md
```

### Step 1.2: Initialize Package.json

Create the root `package.json`:

```bash
yarn init -y
```

Then edit `package.json` to match this structure:

```json
{
  "name": "@eko/source",
  "version": "0.0.0",
  "license": "MIT",
  "scripts": {},
  "private": true,
  "dependencies": {
    "process": "^0.11.10",
    "react": "19.1.1",
    "react-dom": "19.1.1",
    "react-native-css-interop": "^0.2.1",
    "react-router-dom": "^7.9.6",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@babel/core": "^7.14.5",
    "@babel/preset-react": "^7.14.5",
    "@callstack/repack": "^5.2.2",
    "@callstack/repack-plugin-nativewind": "^5.2.2",
    "@callstack/repack-plugin-reanimated": "^5.2.2",
    "@nx/jest": "22.0.3",
    "@nx/js": "22.0.3",
    "@nx/react": "^22.0.3",
    "@nx/react-native": "^22.0.3",
    "@nx/rspack": "^22.0.3",
    "@nx/vite": "22.0.3",
    "@nx/web": "22.0.3",
    "@nx/workspace": "22.0.3",
    "@radix-ui/react-slot": "^1.2.4",
    "@react-native-community/cli": "~18.0.0",
    "@react-native-community/cli-platform-android": "~18.0.0",
    "@react-native-community/cli-platform-ios": "~18.0.0",
    "@react-native/babel-preset": "~0.82.1",
    "@react-native/metro-config": "~0.82.1",
    "@swc-node/register": "~1.9.1",
    "@swc/core": "~1.5.7",
    "@swc/helpers": "~0.5.11",
    "@tailwindcss/postcss": "^4.1.17",
    "@tailwindcss/typography": "^0.5.19",
    "@testing-library/dom": "10.4.0",
    "@testing-library/react": "16.3.0",
    "@testing-library/react-native": "~13.2.0",
    "@types/jest": "^30.0.0",
    "@types/node": "20.19.9",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.6",
    "@vitejs/plugin-react": "^4.2.0",
    "@vitest/ui": "^3.0.0",
    "autoprefixer": "^10.4.22",
    "babel-jest": "^30.0.2",
    "babel-loader": "^10.0.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "css-loader": "^7.1.2",
    "jest": "^30.0.2",
    "jest-environment-jsdom": "^30.0.2",
    "jest-util": "^30.0.2",
    "jiti": "2.4.2",
    "jsdom": "~22.1.0",
    "lucide-react": "^0.553.0",
    "metro-config": "~0.82.4",
    "metro-resolver": "~0.82.4",
    "nx": "22.0.3",
    "postcss": "^8.5.6",
    "postcss-loader": "^8.2.0",
    "prettier": "^2.6.2",
    "react-native": "0.82.1",
    "react-native-svg": "~15.15.0",
    "react-native-svg-transformer": "~1.5.1",
    "react-native-svg-web": "~1.0.9",
    "react-native-web": "~0.20.0",
    "react-test-renderer": "19.1.1",
    "sass": "^1.55.0",
    "shadcn-ui": "^0.9.5",
    "tailwind-merge": "^3.4.0",
    "tailwindcss": "^3.4.18",
    "ts-jest": "^29.4.0",
    "ts-node": "10.9.1",
    "typescript": "~5.9.2",
    "vite": "^7.0.0",
    "vitest": "^3.0.0",
    "zephyr-rspack-plugin": "^0.1.1"
  }
}
```

### Step 1.3: Install Dependencies

```bash
# Install all dependencies
yarn install
```

---

## Phase 2: Nx Workspace Setup

### Step 2.1: Install Nx

```bash
# Install Nx globally (optional, for nx commands)
yarn global add nx

# Add Nx to the workspace
yarn add -D nx @nx/workspace
```

### Step 2.2: Create Nx Configuration

Create `nx.json` in the project root:

```json
{
  "$schema": "./node_modules/nx/schemas/nx-schema.json",
  "namedInputs": {
    "default": [
      "{projectRoot}/**/*",
      "sharedGlobals"
    ],
    "production": [
      "default",
      "!{projectRoot}/**/?(*.)+(spec|test).[jt]s?(x)?(.snap)",
      "!{projectRoot}/tsconfig.spec.json",
      "!{projectRoot}/src/test-setup.[jt]s"
    ],
    "sharedGlobals": []
  },
  "plugins": [
    {
      "plugin": "@nx/vite/plugin",
      "options": {
        "buildTargetName": "build",
        "testTargetName": "test",
        "serveTargetName": "serve",
        "devTargetName": "dev",
        "previewTargetName": "preview",
        "serveStaticTargetName": "serve-static",
        "typecheckTargetName": "typecheck",
        "buildDepsTargetName": "build-deps",
        "watchDepsTargetName": "watch-deps"
      }
    },
    {
      "plugin": "@nx/react-native/plugin",
      "options": {
        "startTargetName": "start",
        "upgradeTargetName": "update",
        "bundleTargetName": "bundle",
        "podInstallTargetName": "pod-install",
        "runIosTargetName": "run-ios",
        "runAndroidTargetName": "run-android",
        "buildIosTargetName": "build-ios",
        "buildAndroidTargetName": "build-android",
        "syncDepsTargetName": "sync-deps"
      }
    }
  ],
  "generators": {
    "@nx/react": {
      "application": {
        "babel": true,
        "style": "scss",
        "linter": "none",
        "bundler": "vite"
      },
      "component": {
        "style": "scss"
      },
      "library": {
        "style": "scss",
        "linter": "none",
        "unitTestRunner": "jest"
      }
    }
  }
}
```

### Step 2.3: Create TypeScript Base Configuration

Create `tsconfig.base.json`:

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "baseUrl": ".",
    "sourceMap": true,
    "declaration": false,
    "moduleResolution": "node",
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "es2015",
    "module": "esnext",
    "lib": ["es2020", "dom"],
    "skipLibCheck": true,
    "skipDefaultLibCheck": true,
    "paths": {
      "@eko/mob-lib1": ["libs/mob-lib1/src/index.ts"],
      "@eko/mob-lib2": ["libs/mob-lib2/src/index.ts"],
      "@eko/shared": ["libs/shared/src/index.ts"],
      "@eko/shared/design-tokens": ["libs/shared/design-tokens/src/index.ts"],
      "@eko/web/design-tokens": ["libs/web/design-tokens/src/index.ts"],
      "@eko/mobile/design-tokens": ["libs/mobile/design-tokens/src/index.ts"],
      "@eko/ui-components": ["libs/ui-components/src/index.ts"],
      "@eko/mob-ui-components": ["libs/mob-ui-components/src/index.ts"],
      "@eko/llm": ["libs/llm/src/index.ts"],
      "@eko/pedagogical": ["libs/pedagogical/src/index.ts"],
      "@eko/types": ["libs/types/src/index.ts"]
    }
  }
}
```

### Step 2.4: Create Directory Structure

```bash
# Create main directories
mkdir -p apps
mkdir -p libs
mkdir -p configs

# Create Nx cache directories
mkdir -p .nx
```

---

## Phase 3: Shared Libraries

### Step 3.1: Create Shared Library Directory

```bash
mkdir -p libs/shared/src
mkdir -p libs/types/src
mkdir -p libs/llm/src
mkdir -p libs/pedagogical/src
mkdir -p libs/ui-components/src
mkdir -p libs/mob-ui-components/src
```

### Step 3.2: Create Types Library

Create `libs/types/package.json`:

```json
{
  "name": "@eko/types",
  "version": "0.0.1"
}
```

Create `libs/types/project.json`:

```json
{
  "name": "types",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "libs/types/src",
  "projectType": "library",
  "tags": [],
  "targets": {
    "lint": {
      "executor": "@nx/eslint:lint"
    },
    "test": {
      "executor": "nx:run-commands",
      "options": {
        "command": "vitest run libs/types"
      }
    }
  }
}
```

Create `libs/types/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "outDir": "../../dist/out-tsc",
    "declaration": true
  },
  "include": ["src/**/*"]
}
```

Create `libs/types/src/index.ts`:

```typescript
// Shared TypeScript types
export interface User {
  id: string;
  name: string;
  email: string;
}

// Add more types as needed
```

### Step 3.3: Create LLM Library

Create `libs/llm/package.json`:

```json
{
  "name": "@eko/llm",
  "version": "0.0.1"
}
```

Create `libs/llm/project.json`:

```json
{
  "name": "llm",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "libs/llm/src",
  "projectType": "library",
  "tags": [],
  "targets": {
    "lint": {
      "executor": "@nx/eslint:lint"
    },
    "test": {
      "executor": "nx:run-commands",
      "options": {
        "command": "vitest run -c configs/vitest.config.ts libs/llm"
      }
    }
  }
}
```

Create `libs/llm/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "outDir": "../../dist/out-tsc"
  },
  "include": ["src/**/*"]
}
```

Create basic LLM library files:

```bash
# Create directory structure
mkdir -p libs/llm/src/providers

# Create index file
touch libs/llm/src/index.ts
touch libs/llm/src/llm-orchestrator.ts
touch libs/llm/src/types.ts
touch libs/llm/src/cost-tracker.ts
```

Create `libs/llm/src/index.ts`:

```typescript
// LLM library exports
export * from './llm-orchestrator';
export * from './types';
export * from './cost-tracker';
```

### Step 3.4: Create Mobile Libraries

Create mobile library 1:

```bash
mkdir -p libs/mob-lib1/src/lib
```

Create `libs/mob-lib1/project.json`:

```json
{
  "name": "mob-lib1",
  "root": "libs/mob-lib1",
  "sourceRoot": "libs/mob-lib1/src",
  "projectType": "library",
  "targets": {
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["libs/mob-lib1"]
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/libs/mob-lib1"],
      "options": {
        "jestConfig": "libs/mob-lib1/jest.config.ts",
        "passWithNoTests": true
      },
      "configurations": {
        "ci": {
          "ci": true,
          "codeCoverage": true
        }
      }
    }
  },
  "tags": ["scope:mob-component"]
}
```

Create `libs/mob-lib1/src/index.ts`:

```typescript
export * from './lib/mob-lib1';
```

Create `libs/mob-lib1/src/lib/mob-lib1.tsx`:

```typescript
export function MobLib1() {
  return 'mob-lib1';
}
```

Create `libs/mob-lib1/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "outDir": "../../dist/out-tsc"
  },
  "include": ["src/**/*"]
}
```

Repeat similar structure for `libs/mob-lib2`.

---

## Phase 4: Design Token System

The design token system is the heart of cross-platform consistency. It consists of three layers:

1. **Shared tokens** (`libs/shared/design-tokens`) - Platform-agnostic values (px)
2. **Web tokens** (`libs/web/design-tokens`) - Web-specific formats (rem, CSS)
3. **Mobile tokens** (`libs/mobile/design-tokens`) - React Native formats (numeric px)

### Step 4.1: Create Shared Design Tokens

```bash
mkdir -p libs/shared/design-tokens/src
```

Create `libs/shared/design-tokens/package.json`:

```json
{
  "name": "@eko/shared/design-tokens",
  "version": "0.0.1"
}
```

Create `libs/shared/design-tokens/project.json`:

```json
{
  "name": "shared-design-tokens",
  "$schema": "../../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "libs/shared/design-tokens/src",
  "projectType": "library",
  "tags": ["type:shared", "scope:design-tokens"],
  "targets": {
    "lint": {
      "command": "echo 'No linting configured for design tokens'"
    }
  }
}
```

Create `libs/shared/design-tokens/tsconfig.json`:

```json
{
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "outDir": "../../../dist/out-tsc"
  },
  "include": ["src/**/*"]
}
```

Create `libs/shared/design-tokens/tsconfig.lib.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "declaration": true,
    "outDir": "../../../dist/out-tsc"
  },
  "include": ["src/**/*"]
}
```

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
  light: '#E5E7EB',
  medium: '#9CA3AF',
  dark: '#4B5563',
  black: '#000000',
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
    primary: '#FEFCF8',
    secondary: '#F5F3EE',
  },
} as const;

/**
 * Semantic colors
 */
export const SemanticColors = {
  link: '#3B82F6',
} as const;

/**
 * Type definitions
 */
export type PrimaryColor = keyof typeof PrimaryColors;
export type SecondaryColor = keyof typeof SecondaryColors;
export type CornerStyle = keyof typeof CornerRadii;
export type TypographyStyle = keyof typeof TypographySizes;
```

### Step 4.2: Create Web Design Tokens

```bash
mkdir -p libs/web/design-tokens/src
```

Create `libs/web/design-tokens/package.json`:

```json
{
  "name": "@eko/web/design-tokens",
  "version": "0.0.1"
}
```

Create `libs/web/design-tokens/project.json`:

```json
{
  "name": "web-design-tokens",
  "$schema": "../../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "libs/web/design-tokens/src",
  "projectType": "library",
  "tags": ["type:web", "scope:design-tokens"],
  "targets": {
    "lint": {
      "command": "echo 'No linting configured for design tokens'"
    }
  }
}
```

Create `libs/web/design-tokens/tsconfig.json` and `tsconfig.lib.json` (similar to shared).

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

### Step 4.3: Create Mobile Design Tokens

```bash
mkdir -p libs/mobile/design-tokens/src
```

Create similar structure as web, but with `libs/mobile/design-tokens/src/index.ts`:

```typescript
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
```

---

## Phase 5: Web Applications

### Step 5.1: Create Web Host Application

```bash
mkdir -p apps/web-host/src/{app,assets,components,lib}
mkdir -p apps/web-host/public
```

Create `apps/web-host/project.json`:

```json
{
  "name": "web-host",
  "root": "apps/web-host",
  "sourceRoot": "apps/web-host/src",
  "projectType": "application",
  "targets": {
    "build": {
      "executor": "@nx/rspack:rspack",
      "outputs": ["{options.outputPath}"],
      "defaultConfiguration": "production",
      "options": {
        "target": "web",
        "outputPath": "dist/apps/web-host",
        "main": "apps/web-host/src/main.tsx",
        "tsConfig": "apps/web-host/tsconfig.app.json",
        "rspackConfig": "apps/web-host/rspack.config.mjs",
        "assets": ["apps/web-host/src/assets"]
      },
      "configurations": {
        "development": {
          "mode": "development"
        },
        "production": {
          "mode": "production",
          "optimization": true,
          "sourceMap": false
        }
      }
    },
    "serve": {
      "executor": "@nx/rspack:dev-server",
      "options": {
        "buildTarget": "web-host:build",
        "hmr": false
      },
      "configurations": {
        "development": {
          "buildTarget": "web-host:build:development",
          "hmr": true
        },
        "production": {
          "buildTarget": "web-host:build:production"
        }
      }
    },
    "serve-static": {
      "executor": "@nx/web:file-server",
      "dependsOn": ["build"],
      "options": {
        "buildTarget": "web-host:build",
        "spa": true
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["apps/web-host"]
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}/web-host"],
      "options": {
        "jestConfig": "apps/web-host/jest.config.ts",
        "passWithNoTests": true
      },
      "configurations": {
        "ci": {
          "ci": true,
          "codeCoverage": true
        }
      }
    }
  },
  "tags": ["scope:web"]
}
```

Create `apps/web-host/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "sourceMap": true,
    "moduleResolution": "node",
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "es2015",
    "module": "esnext",
    "lib": ["es2020", "dom"],
    "skipLibCheck": true,
    "skipDefaultLibCheck": true,
    "baseUrl": ".",
    "composite": false,
    "rootDir": "../..",
    "outDir": "../../dist/out-tsc",
    "paths": {
      "*": ["./@mf-types/*"],
      "src/*": ["./src/*"],
      "@eko/mob-lib1": ["../../libs/mob-lib1/src/index.ts"],
      "@eko/mob-lib2": ["../../libs/mob-lib2/src/index.ts"],
      "@eko/shared": ["../../libs/shared/src/index.ts"],
      "@eko/shared/design-tokens": ["../../libs/shared/design-tokens/src/index.ts"],
      "@eko/web/design-tokens": ["../../libs/web/design-tokens/src/index.ts"],
      "@eko/mobile/design-tokens": ["../../libs/mobile/design-tokens/src/index.ts"],
      "@eko/ui-components": ["../../libs/ui-components/src/index.ts"],
      "@eko/mob-ui-components": ["../../libs/mob-ui-components/src/index.ts"],
      "@eko/llm": ["../../libs/llm/src/index.ts"],
      "@eko/pedagogical": ["../../libs/pedagogical/src/index.ts"],
      "@eko/types": ["../../libs/types/src/index.ts"]
    },
    "jsx": "react-jsx",
    "allowJs": false,
    "esModuleInterop": false,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "declaration": false
  },
  "include": [
    "src/**/*",
    "index.d.ts",
    "../../libs/shared/design-tokens/src/**/*",
    "../../libs/web/design-tokens/src/**/*"
  ],
  "references": [],
  "compileOnSave": false,
  "exclude": ["node_modules", "tmp"]
}
```

Create `apps/web-host/tsconfig.app.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "../../dist/out-tsc",
    "types": ["node"]
  },
  "files": ["src/main.tsx"],
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["**/*.spec.ts", "**/*.spec.tsx", "**/*.test.ts", "**/*.test.tsx"]
}
```

### Step 5.2: Create Module Federation Configuration

Create `apps/web-host/modulefederation.config.js`:

```javascript
const { dependencies } = require('../../package.json');

module.exports = {
  name: 'web-host',
  remotes: {
    "web-design-system": "web-design-system@http://localhost:4201/remoteEntry.js",
    "web-auth": "web-auth@http://localhost:4202/remoteEntry.js"
  },
  shared: {
    react: { singleton: true, requiredVersion: dependencies['react'] },
    'react-dom': { singleton: true, requiredVersion: dependencies['react-dom'] },
    'react-router-dom': { singleton: true, requiredVersion: dependencies['react-router-dom'] },
  },
};
```

### Step 5.3: Create Rspack Configuration

Create `apps/web-host/rspack.config.mjs`:

```javascript
// @ts-check
import { composePlugins, withNx, withReact } from '@nx/rspack';
import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import mfConfig from './modulefederation.config.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rspack from '@rspack/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default composePlugins(withNx(), withReact(), (baseConfig) => {
  const envVariables = {};

  // Only include specific variables, prefixed with NX_
  for (const key in process.env) {
    if (key.startsWith('NX_') || key === 'NODE_ENV') {
      envVariables[`process.env.${key}`] = JSON.stringify(process.env[key]);
    }
  }

  return {
    ...baseConfig,
    experiments: {
      ...baseConfig.experiments,
      css: true,
    },
    output: {
      ...baseConfig.output,
      publicPath: '/',
      chunkFilename: '[name].[contenthash].bundle.js',
      clean: true,
    },
    devServer: {
      ...baseConfig.devServer,
      historyApiFallback: true,
      port: 4200,
      hot: true,
    },
    resolve: {
      alias: {
        src: path.resolve(__dirname, './src'),
      },
      extensions: ['.js', '.ts', '.tsx'],
    },
    module: {
      rules: [
        {
          test: /\.(ts|tsx)$/,
          exclude: /node_modules/,
          use: [
            {
              loader: 'builtin:swc-loader',
              options: {
                sourceMap: true,
                jsc: {
                  parser: {
                    syntax: 'typescript',
                    tsx: true,
                  },
                  transform: {
                    react: {
                      runtime: 'automatic',
                      refresh: process.env.NODE_ENV === 'development',
                    },
                  },
                },
              },
            },
          ],
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/i,
          type: 'asset/resource',
        },
        {
          test: /\.css$/,
          use: [
            {
              loader: 'postcss-loader',
              options: {
                postcssOptions: {
                  plugins: {
                    tailwindcss: {
                      config: path.resolve(__dirname, './tailwind.config.js'),
                    },
                    autoprefixer: {},
                  },
                },
              },
            },
          ],
          type: 'css',
        },
      ],
    },
    plugins: [
      ...baseConfig.plugins,
      new ModuleFederationPlugin({ ...mfConfig }),
      new rspack.ProvidePlugin({
        process: 'process/browser',
      }),
      new rspack.DefinePlugin(envVariables),
    ],
  };
});
```

### Step 5.4: Create Tailwind Configuration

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
```

Create `apps/web-host/postcss.config.js`:

```javascript
const { join } = require('path');

module.exports = {
  plugins: {
    tailwindcss: {
      config: join(__dirname, 'tailwind.config.js'),
    },
    autoprefixer: {},
  },
};
```

### Step 5.5: Create Application Files

Create `apps/web-host/src/main.tsx`:

```typescript
import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './app/app';
import './styles.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Create `apps/web-host/src/app/app.tsx`:

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>Web Host</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

Create `apps/web-host/src/styles.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}
```

Create `apps/web-host/src/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Web Host</title>
    <base href="/" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="favicon.ico" />
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
```

Create `apps/web-host/public/favicon.ico` (empty placeholder).

### Step 5.6: Create Web Remote Applications

Create `web-design-system` and `web-auth` remotes with similar structure, but:

For `apps/web-design-system/modulefederation.config.js`:

```javascript
const { dependencies } = require('../../package.json');

module.exports = {
  name: 'web-design-system',
  exposes: {
    './App': './src/app/app',
  },
  filename: 'remoteEntry.js',
  shared: {
    react: { singleton: true, requiredVersion: dependencies['react'] },
    'react-dom': { singleton: true, requiredVersion: dependencies['react-dom'] },
    'react-router-dom': { singleton: true, requiredVersion: dependencies['react-router-dom'] },
  },
};
```

Update `project.json` to use port 4201 for web-design-system and 4202 for web-auth.

---

## Phase 6: Mobile Applications

### Step 6.1: Create Mobile Host Application

```bash
mkdir -p apps/mob-host/src/{app,assets,components,lib}
mkdir -p apps/mob-host/android
mkdir -p apps/mob-host/ios
mkdir -p apps/mob-host/public
```

Create `apps/mob-host/project.json`:

```json
{
  "name": "mob-host",
  "root": "apps/mob-host",
  "sourceRoot": "apps/mob-host/src",
  "projectType": "host",
  "targets": {
    "build-ios": {
      "executor": "@nx/react-native:build-ios",
      "options": {}
    },
    "bundle-ios": {
      "executor": "@nx/react-native:bundle-ios",
      "options": {}
    },
    "run-ios": {
      "executor": "@nx/react-native:run-ios",
      "options": {}
    },
    "build-android": {
      "executor": "@nx/react-native:build-android",
      "options": {}
    },
    "bundle-android": {
      "executor": "@nx/react-native:bundle-android",
      "options": {}
    },
    "run-android": {
      "executor": "@nx/react-native:run-android",
      "options": {}
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["apps/mob-host"]
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/apps/mob-host"],
      "options": {
        "jestConfig": "apps/mob-host/jest.config.ts",
        "passWithNoTests": true
      },
      "configurations": {
        "ci": {
          "ci": true,
          "codeCoverage": true
        }
      }
    },
    "serve": {
      "executor": "nx:run-commands",
      "options": {
        "command": "yarn start",
        "cwd": "apps/mob-host"
      }
    }
  },
  "tags": ["scope:mob"]
}
```

### Step 6.2: Create Metro Configuration

Create `apps/mob-host/metro.config.js`:

```javascript
const { withNxMetro } = require('@nx/react-native');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const customConfig = {
  cacheVersion: "mob-host",
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg' && ext !== 'css'),
    sourceExts: [...sourceExts, 'cjs', 'mjs', 'svg', 'css'],
  },
};

module.exports = withNxMetro(mergeConfig(defaultConfig, customConfig), {
  debug: false,
  extensions: [],
  watchFolders: [],
});
```

### Step 6.3: Create Babel Configuration

Create `apps/mob-host/babel.config.js`:

```javascript
module.exports = function (api) {
  api.cache(true);

  const nativewindConfig = require('nativewind/babel')();

  return {
    presets: [
      ['module:@react-native/babel-preset', { useTransformReactJSX: true }],
    ],
    plugins: [
      ...nativewindConfig.plugins,
    ],
  };
};
```

### Step 6.4: Create Tailwind Configuration for Mobile

Create `apps/mob-host/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{ts,tsx}',
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#3B82F6',
        'primary-purple': '#8B5CF6',
        'primary-green': '#10B981',
        'primary-orange': '#F59E0B',
        'primary-red': '#EF4444',
        'secondary-blue': '#93C5FD',
        'secondary-purple': '#C4B5FD',
        'secondary-green': '#6EE7B7',
        'secondary-orange': '#FCD34D',
        'secondary-red': '#FCA5A5',
        'bg-dark': '#0F172A',
        'bg-dark-secondary': '#1E293B',
        'bg-light': '#FFFFFF',
        'bg-light-secondary': '#F1F5F9',
        'text-on-dark': '#F8FAFC',
        'text-on-light': '#0F172A',
        'text-muted-dark': '#94A3B8',
        'text-muted-light': '#64748B',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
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
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        'sharp': '0px',
        'subtle': '4px',
        'subtle-md': '6px',
        'rounded': '16px',
        'rounded-xl': '20px',
        'rounded-2xl': '24px',
      },
      fontSize: {
        'heading-lg': ['32px', { lineHeight: '40px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'heading-md': ['24px', { lineHeight: '32px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'heading-sm': ['20px', { lineHeight: '28px', fontWeight: '600', letterSpacing: '0' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400', letterSpacing: '0' }],
        'body-regular': ['16px', { lineHeight: '24px', fontWeight: '400', letterSpacing: '0' }],
        'body-sm': ['14px', { lineHeight: '20px', fontWeight: '400', letterSpacing: '0' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '400', letterSpacing: '0.01em' }],
      },
    },
  },
  plugins: [],
};
```

Create `apps/mob-host/postcss.config.js`:

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
  },
};
```

### Step 6.5: Create Mobile Application Files

Create `apps/mob-host/index.js`:

```javascript
import { AppRegistry } from 'react-native';
import App from './src/app/App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
```

Create `apps/mob-host/app.json`:

```json
{
  "name": "MobHost",
  "displayName": "Mob Host"
}
```

Create `apps/mob-host/src/app/App.tsx`:

```typescript
import React from 'react';
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Mobile Host</Text>
    </View>
  );
}
```

Create `apps/mob-host/src/main.tsx`:

```typescript
import './global.css';
export { default } from './app/App';
```

Create `apps/mob-host/src/global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Step 6.6: Initialize React Native Project

For iOS and Android setup, you'll need to generate the native projects:

```bash
cd apps/mob-host

# Generate iOS project
npx react-native init MobHost --template react-native@0.82.1
# Copy ios folder to apps/mob-host/ios

# Generate Android project (already done above)
# Copy android folder to apps/mob-host/android

cd ../..
```

Note: The iOS and Android folders contain platform-specific configuration. For a complete setup, use `npx react-native init` and copy the generated folders.

---

## Phase 7: Module Federation

Module Federation is configured for web applications to enable micro-frontend architecture.

### Step 7.1: Install Module Federation Dependencies

Already included in root `package.json`:

```json
{
  "devDependencies": {
    "@module-federation/enhanced": "latest"
  }
}
```

### Step 7.2: Configure Host Application

See Phase 5, Step 5.2 for the host configuration (`web-host`).

### Step 7.3: Configure Remote Applications

See Phase 5, Step 5.6 for remote configurations (`web-design-system`, `web-auth`).

### Step 7.4: Test Module Federation

```bash
# Terminal 1 - Start web-design-system
nx serve web-design-system

# Terminal 2 - Start web-auth
nx serve web-auth

# Terminal 3 - Start web-host
nx serve web-host
```

Visit `http://localhost:4200` to see the host loading remotes.

---

## Phase 8: Build & Development Tools

### Step 8.1: Configure ESLint

Create `eslint.config.mjs`:

```javascript
// eslint.config.mjs
import * as nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist'],
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    rules: {},
  },
  ...nx.configs['flat/react'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {},
  },
];
```

### Step 8.2: Configure Prettier

Create `.prettierrc`:

```json
{
  "singleQuote": true
}
```

Create `.prettierignore`:

```
/dist
/coverage
/.nx/cache
/.nx/workspace-data
```

### Step 8.3: Configure Jest

Create `jest.preset.js`:

```javascript
const nxPreset = require('@nx/jest/preset').default;

module.exports = { ...nxPreset };
```

Create `jest.config.ts`:

```typescript
export default {
  displayName: 'remote',
  preset: './jest.preset.js',
  transform: {
    '^(?!.*\\.(js|jsx|ts|tsx|css|json)$)': '@nx/react/plugins/jest',
    '^.+\\.[tj]sx?$': ['babel-jest', { presets: ['@nx/react/babel'] }],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: './coverage/remote',
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.[jt]s?(x)',
    '<rootDir>/src/**/*(*.)@(spec|test).[jt]s?(x)',
  ],
};
```

### Step 8.4: Configure Development Scripts

Add scripts to root `package.json`:

```json
{
  "scripts": {
    "start": "nx serve",
    "build": "nx build",
    "test": "nx test",
    "lint": "nx lint",
    "web-host": "nx serve web-host",
    "mob-host": "cd apps/mob-host && yarn start",
    "ios": "nx run-ios mob-host",
    "android": "nx run-android mob-host"
  }
}
```

---

## Phase 9: Git & Version Control

### Step 9.1: Create .gitignore

Create `.gitignore`:

```gitignore
# See http://help.github.com/ignore-files/ for more about ignoring files.

# compiled output
dist
tmp
out-tsc

# dependencies
node_modules

# IDEs and editors
/.idea
.project
.classpath
.c9/
*.launch
.settings/
*.sublime-workspace

# IDE - VSCode
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json

# misc
/.sass-cache
/connect.lock
/coverage
/libpeerconnection.log
npm-debug.log
yarn-error.log
testem.log
/typings

# System Files
.DS_Store
Thumbs.db

.nx/cache
.nx/workspace-data
vite.config.*.timestamp*
vitest.config.*.timestamp*

# React Native

# OSX
.DS_Store

# Xcode
build/
*.pbxuser
!default.pbxuser
*.mode1v3
!default.mode1v3
*.mode2v3
!default.mode2v3
*.perspectivev3
!default.perspectivev3
xcuserdata
*.xccheckout
*.moved-aside
DerivedData
*.hmap
*.ipa
*.xcuserstate
**/.xcode.env.local

# Android/IntelliJ
build/
.idea
.gradle
local.properties
*.iml
*.hprof
.cxx/
*.keystore
!debug.keystore

# node.js
node_modules/
npm-debug.log
yarn-error.log

# fastlane
**/fastlane/report.xml
**/fastlane/Preview.html
**/fastlane/screenshots
**/fastlane/test_output

# Bundle artifact
*.jsbundle

# Ruby / CocoaPods
**/Pods/
**/vendor/bundle/

# Temporary files created by Metro to check the health of the file watcher
.metro-health-check*

# testing
/coverage
```

### Step 9.2: Initialize Git Repository

```bash
# Initialize repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit"
```

### Step 9.3: Create GitHub Repository (Optional)

```bash
# Add remote
git remote add origin https://github.com/yourusername/eko.git

# Push to GitHub
git push -u origin main
```

---

## Phase 10: VSCode Configuration

### Step 10.1: Create VSCode Settings

Create `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "nrwl.angular-console",
    "esbenp.prettier-vscode"
  ]
}
```

Create `.vscode/settings.json` (optional):

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

---

## Verification & Testing

### Step 1: Verify TypeScript Configuration

```bash
# Check TypeScript compilation
npx tsc --noEmit
```

### Step 2: Test Web Applications

```bash
# Start web-host
nx serve web-host

# Visit http://localhost:4200
```

### Step 3: Test Mobile Applications

```bash
# iOS
nx run-ios mob-host

# Android
nx run-android mob-host
```

### Step 4: Run Tests

```bash
# Run all tests
nx test

# Run specific app tests
nx test web-host
```

### Step 5: Build All Projects

```bash
# Build all projects
nx run-many --target=build --all
```

### Step 6: Check Nx Graph

```bash
# View dependency graph
nx graph
```

---

## Appendix

### A. Package Manager: Yarn

This monorepo uses Yarn as the package manager. Key commands:

```bash
yarn install              # Install dependencies
yarn add <package>        # Add dependency
yarn add -D <package>     # Add dev dependency
yarn workspace <name> add # Add to specific workspace
```

### B. Nx Commands

Common Nx commands:

```bash
nx serve <app>            # Start dev server
nx build <app>            # Build application
nx test <app>             # Run tests
nx lint <app>             # Lint code
nx graph                  # View dependency graph
nx run-many --target=build --all  # Build all
nx affected:build         # Build affected projects
nx affected:test          # Test affected projects
```

### C. TypeScript Path Aliases

All libraries are accessible via `@eko/*` aliases:

```typescript
import { User } from '@eko/types';
import { PrimaryColors } from '@eko/shared/design-tokens';
import { Typography } from '@eko/web/design-tokens';
import { CornerStyles } from '@eko/mobile/design-tokens';
```

### D. Design Token Usage

**Web (Tailwind):**

```tsx
<div className="bg-primary-blue text-heading-lg rounded-subtle">
  Hello World
</div>
```

**Mobile (React Native):**

```tsx
import { PrimaryColors, Typography } from '@eko/mobile/design-tokens';

<View style={{ backgroundColor: PrimaryColors.blue }}>
  <Text style={{ fontSize: Typography.headingLarge.fontSize }}>
    Hello World
  </Text>
</View>
```

### E. Module Federation Ports

| Application | Port | Type |
|------------|------|------|
| web-host | 4200 | Host |
| web-design-system | 4201 | Remote |
| web-auth | 4202 | Remote |

### F. Common Issues & Solutions

**Issue: Metro bundler fails to start**
- Solution: Clear Metro cache: `yarn start --reset-cache`

**Issue: iOS build fails**
- Solution: Install pods: `cd apps/mob-host/ios && pod install`

**Issue: Module Federation remotes not loading**
- Solution: Ensure all remotes are running before starting host

**Issue: TypeScript path aliases not resolving**
- Solution: Restart TypeScript server in VSCode

### G. Additional Resources

- [Nx Documentation](https://nx.dev)
- [React Native Documentation](https://reactnative.dev)
- [Module Federation Documentation](https://module-federation.io)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [NativeWind Documentation](https://www.nativewind.dev)

---

## Conclusion

You now have a complete, production-ready monorepo setup with:

- Nx workspace management
- Cross-platform design tokens
- Module Federation for web
- React Native for mobile
- Shared libraries and code
- Modern build tools (Rspack, Metro)
- Styling solutions (Tailwind, NativeWind)
- Testing infrastructure (Jest, Vitest)
- Linting and formatting (ESLint, Prettier)

To maintain this monorepo:

1. Keep dependencies updated
2. Use Nx generators to create new apps/libs
3. Follow the established patterns
4. Test across platforms
5. Document changes

Happy coding!
