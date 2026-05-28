export class DesignSystemGenerator {
  static generateTailwindConfig(designSystem: any): string {
    return `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '${designSystem.primaryColor || '#6366f1'}',
        secondary: '${designSystem.secondaryColor || '#8b5cf6'}',
        accent: '${designSystem.accentColor || '#06b6d4'}',
        background: '${designSystem.backgroundColor || '#0a0a1a'}',
        surface: '${designSystem.backgroundColor || '#0a0a1a'}',
        'text-primary': '${designSystem.textColor || '#f8fafc'}',
        'text-secondary': '${this.adjustColor(designSystem.textColor || '#f8fafc', -40)}',
        'text-muted': '${this.adjustColor(designSystem.textColor || '#f8fafc', -60)}',
      },
      fontFamily: {
        sans: ['${designSystem.fontFamily || 'Inter'}', 'system-ui', 'sans-serif'],
        heading: ['${designSystem.headingFont || 'Inter'}', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '${designSystem.borderRadius || '12px'}',
        sm: 'calc(${designSystem.borderRadius || '12px'} * 0.5)',
        lg: 'calc(${designSystem.borderRadius || '12px'} * 1.5)',
        xl: 'calc(${designSystem.borderRadius || '12px'} * 2)',
      },
      spacing: {
        '4.5': '1.125rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};`;
  }

  static generateGlobalStyles(designSystem: any): string {
    return `@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-text-primary font-sans antialiased;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply font-heading;
  }
}

@layer components {
  .glass {
    @apply bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl;
  }

  .glass-strong {
    @apply bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl;
  }

  .gradient-text {
    @apply bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent;
  }

  .gradient-border {
    @apply relative;
    &::before {
      content: '';
      @apply absolute inset-0 rounded-[inherit] p-[1px] bg-gradient-to-r from-primary via-secondary to-accent;
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
    }
  }

  .glow {
    box-shadow: 0 0 20px ${designSystem.primaryColor}40, 0 0 40px ${designSystem.primaryColor}20;
  }

  .glow-lg {
    box-shadow: 0 0 40px ${designSystem.primaryColor}30, 0 0 80px ${designSystem.primaryColor}15;
  }

  .hover-lift {
    @apply transition-transform duration-200 hover:-translate-y-1;
  }

  .hover-glow {
    @apply transition-all duration-200;
    &:hover {
      box-shadow: 0 0 20px ${designSystem.primaryColor}40;
    }
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }

  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }

  .bg-grid {
    background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .bg-dot {
    background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
`;
  }

  private static adjustColor(hex: string, amount: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xFF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }
}
