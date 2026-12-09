import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                canvas: 'rgb(var(--canvas) / <alpha-value>)',
                brand: {
                    50: 'rgb(var(--brand-50) / <alpha-value>)',
                    100: 'rgb(var(--brand-100) / <alpha-value>)',
                    200: 'rgb(var(--brand-200) / <alpha-value>)',
                    300: 'rgb(var(--brand-300) / <alpha-value>)',
                    400: 'rgb(var(--brand-400) / <alpha-value>)',
                    500: 'rgb(var(--brand-500) / <alpha-value>)',
                    600: 'rgb(var(--brand-600) / <alpha-value>)',
                    700: 'rgb(var(--brand-700) / <alpha-value>)',
                    800: 'rgb(var(--brand-800) / <alpha-value>)',
                    900: 'rgb(var(--brand-900) / <alpha-value>)',
                },
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            keyframes: {
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(12px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                pop: {
                    '0%': { transform: 'scale(0.6)' },
                    '60%': { transform: 'scale(1.25)' },
                    '100%': { transform: 'scale(1)' },
                },
                'slide-up': {
                    '0%': { opacity: '0', transform: 'translateY(24px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(6px)' },
                    '100%': { opacity: '1', transform: 'none' },
                },
                toast: {
                    '0%': { opacity: '0', transform: 'translateY(-12px) scale(.95)' },
                    '10%, 85%': { opacity: '1', transform: 'translateY(0) scale(1)' },
                    '100%': { opacity: '0', transform: 'translateY(-8px) scale(.97)' },
                },
                'glow': {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgb(var(--brand-500) / .55)' },
                    '50%': { boxShadow: '0 0 0 8px rgb(var(--brand-500) / 0)' },
                },
                'check-in': {
                    '0%': { transform: 'scale(0)', opacity: '0' },
                    '60%': { transform: 'scale(1.15)', opacity: '1' },
                    '100%': { transform: 'scale(1)' },
                },
                confetti: {
                    '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
                    '100%': { transform: 'translateY(105vh) rotate(720deg)', opacity: '0.6' },
                },
            },
            animation: {
                'fade-up': 'fade-up .45s ease-out both',
                pop: 'pop .3s ease-out',
                'slide-up': 'slide-up .35s ease-out both',
                float: 'float 5s ease-in-out infinite',
                'fade-in': 'fade-in .3s ease-out both',
                toast: 'toast 2.6s ease-out both',
                glow: 'glow 1.6s ease-in-out infinite',
                'check-in': 'check-in .5s cubic-bezier(.2,.9,.3,1.2) both',
                confetti: 'confetti linear forwards',
            },
        },
    },

    plugins: [forms],
};
