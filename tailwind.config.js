/** @type {import('tailwindcss').Config} */

module.exports = {
    darkMode: ["class"],
    content: [
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        screens: {
            'xxs': '320px ',
            'xs': '375px ',
            's-xs': '425px',
            'sm': '640px',
            'md': '768px',
            'lg': '1024px',
            'xl': '1280px',
            '2xl': '1536px',
            '3xl': '1920px',
            '4xl': '2560px',
        },
        extend: {
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                // Custom brand colors
                "night-sky": "#001032",
                "tangerine": "#FC4015",
                "paper": "#FFFBF8",
                "keylime": "#F2FFB3",
                "aqua-marine": "#C6F7F7",
                "lavender": "#D3DAFF",
                "grey": "#B6B4B3",
                "mercury": "#EBE7E4",
                "placeholder": "#909090",
                "overlay-dark": "rgba(0, 16, 50, 0.74)",
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                sans: ["var(--font-montserrat)"],
                mono: ["var(--font-subheader)"],
                subheader: ["var(--font-subheader)"],
            },
            backgroundImage: {
                'dotted-pattern': 'linear-gradient(to right, #FFFBF8 30%, transparent 30%)',
            },
            backgroundSize: {
                'dot-sm': '10px 1px',
            },
        },
    },
    plugins: [],
}
