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
                canvas: '#F7F9F6',
                brand: {
                    50: '#F2F7F3',
                    100: '#E3EEE6',
                    200: '#C8DDCE',
                    300: '#9DC1A9',
                    400: '#6FA283',
                    500: '#4A8463',
                    600: '#376B4E',
                    700: '#2C5640',
                    800: '#234433',
                    900: '#1A3326',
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
            },
            animation: {
                'fade-up': 'fade-up .45s ease-out both',
                pop: 'pop .3s ease-out',
                'slide-up': 'slide-up .35s ease-out both',
                float: 'float 5s ease-in-out infinite',
            },
        },
    },

    plugins: [forms],
};
