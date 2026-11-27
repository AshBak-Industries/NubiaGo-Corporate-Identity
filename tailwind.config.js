export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', './.storybook/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: 'var(--brand-primary)',
          light: 'var(--brand-light)',
          sand: 'var(--brand-sand)',
          secondary: 'var(--brand-secondary)',
          gold: 'var(--brand-gold)'
        },
        ink: 'var(--brand-ink)',
        gray: {
          100: 'var(--brand-gray-100)',
          200: 'var(--brand-gray-200)',
          300: 'var(--brand-gray-300)',
          400: 'var(--brand-gray-400)',
          500: 'var(--brand-gray-500)',
          600: 'var(--brand-gray-600)',
          700: 'var(--brand-gray-700)',
          50: 'var(--brand-gray-50)'
        },
        state: {
          success: '#22C55E',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'var(--radius)',
        sm: 'var(--radius)'
      },
      /* Kit chrome rhythm. Mirrors the 8px-base scale documented on the Brand System
         page, which the config previously did not enforce. `kit-*` names avoid
         colliding with Tailwind's numeric spacing scale used inside artboards. */
      spacing: {
        'kit-2xs': '4px',
        'kit-xs': '8px',
        'kit-sm': '12px',
        'kit-md': '16px',
        'kit-lg': '24px',
        'kit-xl': '32px',
        'kit-2xl': '48px',
        'kit-3xl': '64px'
      },
      fontSize: {
        'kit-eyebrow': ['10px', { lineHeight: '1.4', letterSpacing: '0.16em' }],
        'kit-label': ['11px', { lineHeight: '1.4', letterSpacing: '0.18em' }],
        'kit-meta': ['11px', { lineHeight: '1.5' }],
        'kit-small': ['12px', { lineHeight: '1.5' }],
        'kit-body': ['13px', { lineHeight: '1.65' }],
        'kit-item': ['14px', { lineHeight: '1.45' }],
        'kit-lead': ['15px', { lineHeight: '1.6' }],
        'kit-title': ['16px', { lineHeight: '1.4', letterSpacing: '-0.015em' }],
        'kit-h1': ['clamp(28px, 4vw, 40px)', { lineHeight: '1.08', letterSpacing: '-0.03em' }]
      },
      fontFamily: {
        sans: ['Inter Tight', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
};
