/** @type {import('tailwindcss').Config} */
module.exports = {
  // Dark mode is default, light mode requires .light class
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
        // === PRIMARY COLORS ===
        // 5 vibrant, AA-accessible primary colors
        'primary-blue': '#3B82F6',      // Blue 500
        'primary-purple': '#8B5CF6',    // Purple 500
        'primary-green': '#10B981',     // Emerald 500
        'primary-orange': '#F59E0B',    // Amber 500
        'primary-red': '#EF4444',       // Red 500

        // === SECONDARY COLORS ===
        // 5 matching AA-accessible secondary colors
        'secondary-blue': '#93C5FD',    // Blue 300
        'secondary-purple': '#C4B5FD',  // Purple 300
        'secondary-green': '#6EE7B7',   // Emerald 300
        'secondary-orange': '#FCD34D',  // Amber 300
        'secondary-red': '#FCA5A5',     // Red 300

        // === BACKGROUND COLORS ===
        // AA-accessible backgrounds for dark and light modes
        'bg-dark': '#0F172A',           // Slate 900 - Dark mode primary
        'bg-dark-secondary': '#1E293B', // Slate 800 - Dark mode secondary
        'bg-light': '#FFFFFF',          // White - Light mode primary
        'bg-light-secondary': '#F1F5F9',// Slate 100 - Light mode secondary

        // === TEXT COLORS ===
        // AA-accessible text colors
        'text-on-dark': '#F8FAFC',      // Slate 50 - Text on dark backgrounds
        'text-on-light': '#0F172A',     // Slate 900 - Text on light backgrounds
        'text-muted-dark': '#94A3B8',   // Slate 400 - Muted text on dark
        'text-muted-light': '#64748B',  // Slate 500 - Muted text on light

        // === SEMANTIC COLORS (CSS Variables) ===
        // These connect to global.css variables for theme switching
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

        // === GRAY SCALE ===
        // Complete gray scale for flexibility
        gray: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
      },

      // === CORNER STYLES ===
      // 3 distinct corner style systems
      borderRadius: {
        // Dynamic radius based on CSS variable
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',

        // Custom corner style tokens
        'sharp': '0px',        // Sharp - No rounding
        'subtle': '4px',       // Subtle - Small radius (sm/md)
        'subtle-md': '6px',    // Subtle - Medium
        'rounded': '16px',     // Rounded - Large radius (lg/xl/2xl)
        'rounded-xl': '20px',  // Rounded - Extra large
        'rounded-2xl': '24px', // Rounded - 2XL
      },

      // === TYPOGRAPHY SYSTEM ===
      // 5 carefully crafted typography scales
      fontSize: {
        'heading-lg': ['32px', { lineHeight: '40px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'heading-md': ['24px', { lineHeight: '32px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'heading-sm': ['20px', { lineHeight: '28px', fontWeight: '600', letterSpacing: '0' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400', letterSpacing: '0' }],
        'body-regular': ['16px', { lineHeight: '24px', fontWeight: '400', letterSpacing: '0' }],
        'body-sm': ['14px', { lineHeight: '20px', fontWeight: '400', letterSpacing: '0' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '400', letterSpacing: '0.01em' }],
      },

      // === FONT WEIGHTS ===
      fontWeight: {
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },

      // === SPACING SYSTEM ===
      // 8px grid-based spacing
      spacing: {
        '0': '0px',
        '1': '4px',    // 0.25rem
        '2': '8px',    // 0.5rem
        '3': '12px',   // 0.75rem
        '4': '16px',   // 1rem
        '5': '20px',   // 1.25rem
        '6': '24px',   // 1.5rem
        '8': '32px',   // 2rem
        '10': '40px',  // 2.5rem
        '12': '48px',  // 3rem
        '16': '64px',  // 4rem
        '20': '80px',  // 5rem
        '24': '96px',  // 6rem
      },

      // === ANIMATION ===
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },

      // === SHADOWS ===
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'DEFAULT': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      },
    },
  },

  plugins: [],
};
