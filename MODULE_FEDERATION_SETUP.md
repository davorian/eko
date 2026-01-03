# Module Federation Setup for Eko Math Tutor

## ✅ Completed Setup

### 1. Package Dependencies
- **Module Federation**: @module-federation/enhanced@0.14.3
- **React Native**: 0.79.2 with React Navigation
- **Callstack Repack**: 5.1.1 (for React Native module federation)
- **Rspack**: @rspack/core@1.3.12 (for web module federation)
- **Nx Plugins**: @nx/react-native, @nx/rspack
- **Development Tools**: concurrently for running multiple dev servers

### 2. Shared Dependencies Configuration
- **shared-deps-mob.json**: React + React Native shared across mobile apps
- **shared-deps-web.json**: React + React-DOM shared across web apps

### 3. NPM Scripts Added
```json
{
  "start:web-host": "nx serve web-host",
  "start:mob-host:ios": "cd apps/mob-host && yarn ios",
  "start:mob-host:android": "cd apps/mob-host && yarn android",
  "start:web-design-system": "NX_DAEMON=false nx serve web-design-system",
  "start:web-auth": "NX_DAEMON=false nx serve web-auth",
  "start:mob-design-system:ios": "cd apps/mob-design-system && PORT=8082 WEBPACK_PORT=8082 react-native webpack-start",
  "start:auth:ios": "cd apps/auth && PORT=8083 WEBPACK_PORT=8083 react-native webpack-start",
  "start:web-stack": "Start all web apps together",
  "start:mob-stack:ios": "Start all mobile apps together"
}
```

## 📁 App Structure

```
apps/
├── web-host/              # Web host app (React + Rspack)
│   ├── src/
│   │   ├── app/App.tsx   # Main app with router
│   │   ├── main.tsx      # Entry point
│   │   └── bootstrap.tsx # Module federation bootstrap
│   ├── rspack.config.mjs # Rspack + Module Federation config
│   ├── project.json      # Nx project config
│   └── package.json
│
├── mob-host/              # Mobile host app (React Native + Repack)
│   ├── src/
│   │   └── app/App.tsx   # Main app with React Navigation
│   ├── ios/              # iOS native code
│   ├── android/          # Android native code
│   ├── rspack.config.mjs # Repack + Module Federation config
│   ├── project.json      # Nx project config
│   └── package.json
│
├── web-design-system/     # Web remote (design system)
│   ├── src/
│   │   └── index.tsx     # Exported components
│   ├── rspack.config.mjs
│   └── project.json
│
├── web-auth/              # Web remote (authentication)
│   ├── src/
│   │   └── index.tsx     # Auth components/hooks
│   ├── rspack.config.mjs
│   └── project.json
│
├── mob-design-system/     # Mobile remote (design system)
│   ├── src/
│   │   └── index.tsx     # React Native components
│   ├── rspack.config.mjs # Repack config
│   └── project.json
│
└── auth/                  # Mobile remote (authentication)
    ├── src/
    │   └── index.tsx     # Auth screens/components
    ├── rspack.config.mjs
    └── project.json
```

## 🔧 Next Steps to Complete Setup

### Option 1: Use Nx Generators (Recommended)

```bash
# Generate web host
npx nx g @nx/react:host web-host --directory=apps/web-host --bundler=rspack

# Generate web remotes
npx nx g @nx/react:remote web-design-system --directory=apps/web-design-system --host=web-host --bundler=rspack
npx nx g @nx/react:remote web-auth --directory=apps/web-auth --host=web-host --bundler=rspack

# Generate React Native apps (requires manual module federation setup)
npx nx g @nx/react-native:app mob-host --directory=apps/mob-host
npx nx g @nx/react-native:app mob-design-system --directory=apps/mob-design-system
npx nx g @nx/react-native:app auth --directory=apps/auth
```

### Option 2: Copy from Reference Project

I can copy the complete structure from `/Users/lyndonfasanya/projects/nx-mf-native-web-generator/nx-mf-workspace` and adapt it for your project.

### Option 3: Manual Setup (Step by Step)

I'll create each app file-by-file following the reference project pattern.

## 📝 Reference Project Structure

Your reference project at `/Users/lyndonfasanya/projects/nx-mf-native-web-generator/nx-mf-workspace` has:
- Complete web + mobile module federation setup
- React Navigation in mob_host
- Rspack configs for web apps
- Repack configs for mobile apps
- Shared dependencies management

## 🎯 Recommended Approach

**I recommend Option 2** - copying and adapting from your reference project, as it's:
1. Already working and tested
2. Has all the iOS/Android native code set up
3. Includes proper module federation configs
4. Has React Navigation properly configured

Would you like me to proceed with copying and adapting the reference project files?
