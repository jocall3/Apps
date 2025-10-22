// @/constants/theme.ts
// Central repository for UI theme and design tokens.

/**
 * @description A comprehensive theme object containing design tokens for the entire application.
 * This centralized theme ensures a consistent visual language across all components. It includes
 * definitions for colors, typography, spacing, borders, shadows, and transitions. By defining
 * these here, we can easily update the app's look and feel from a single source of truth.
 */
export const AppTheme = {
    colors: {
        primary: {
            DEFAULT: '#06b6d4', // Cyan 500
            light: '#67e8f9',   // Cyan 300
            dark: '#0e7490',    // Cyan 700
        },
        secondary: {
            DEFAULT: '#6366f1', // Indigo 500
            light: '#a5b4fc',   // Indigo 300
            dark: '#4338ca',    // Indigo 700
        },
        background: {
            main: '#111827',     // Gray 900
            card: 'rgba(31, 41, 55, 0.5)', // Gray 800 with transparency
            interactive: '#374151', // Gray 700
        },
        text: {
            main: '#f9fafb',      // Gray 50
            headings: '#ffffff',  // White
            muted: '#9ca3af',     // Gray 400
            accent: '#e5e7eb',    // Gray 200
        },
        status: {
            success: '#22c55e', // Green 500
            warning: '#f59e0b', // Amber 500
            error: '#ef4444',   // Red 500
            info: '#3b82f6',    // Blue 500
        },
        border: {
            DEFAULT: 'rgba(75, 85, 99, 0.6)', // Gray 600 with transparency
            interactive: 'rgba(6, 182, 212, 0.5)', // Primary color with transparency
        },
    },
    typography: {
        fontFamily: {
            sans: '"Inter", sans-serif',
            mono: '"Roboto Mono", monospace',
        },
        fontSize: {
            xs: '0.75rem',  // 12px
            sm: '0.875rem', // 14px
            base: '1rem',     // 16px
            lg: '1.125rem', // 18px
            xl: '1.25rem',  // 20px
            '2xl': '1.5rem',  // 24px
            '3xl': '1.875rem',// 30px
            '4xl': '2.25rem', // 36px
            '5xl': '3rem',    // 48px
        },
        fontWeight: {
            light: 300,
            normal: 400,
            medium: 500,
            semibold: 600,
            bold: 700,
        },
    },
    spacing: {
        unit: '4px',
        padding: {
            sm: '0.75rem', // 12px
            md: '1.5rem',  // 24px
            lg: '2rem',    // 32px
        },
    },
    borders: {
        radius: {
            DEFAULT: '0.75rem', // 12px
            sm: '0.375rem', // 6px
            full: '9999px',
        },
        width: {
            DEFAULT: '1px',
            '2': '2px',
        },
    },
    shadows: {
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        glow: '0 0 15px 0 rgba(6, 182, 212, 0.2)',
    },
    transitions: {
        duration: '200ms',
        timing: 'ease-in-out',
    },
};
