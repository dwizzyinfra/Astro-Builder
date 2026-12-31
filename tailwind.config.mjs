/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			fontFamily: {
				poppins: ["Inter", "Arial", "sans-serif"],
				heading: ["Manrope", "Arial", "sans-serif"],
			},
			colors: {
				primary: '#ec0829',
				ink: '#12171c',
				steel: '#5b6570',
				sand: '#f6f4f1',
				secondary: {
					100: '#000000',
					200: '#888883',
				}
			},
			maxWidth: {
				site: '76rem',
			},
			animation: {
				'infinite-scroll': 'infinite-scroll 25s linear infinite',
			},
			keyframes: {
				'infinite-scroll': {
					from: { transform: 'translateX(0)' },
					to: { transform: 'translateX(-100%)' },
				}
			}
		},
	},
	plugins: [],
}
