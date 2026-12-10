const defaultColors = require('tailwindcss/colors');
const buildSafelist = require('../../tailwind/safelist');

const colors = {
  primary: 'var(--primary)',
  secondary: 'var(--secondary)',
  tertiary: 'var(--tertiary)',
  textDark: 'var(--textDark)',
  textMid: 'var(--textMid)',
  textLight: 'var(--textLight)',
  uiMidDark: 'var(--uiMidDark)',
  uiMid: 'var(--uiMid)',
  uiLight: 'var(--uiLight)',
  uiBg: 'var(--uiBg)',
  errorMain: 'var(--errorMain)',
  errorDark: 'var(--errorDark)',
  errorBg: 'var(--errorBg)',
  alertMain: 'var(--alertMain)',
  alertDark: 'var(--alertDark)',
  alertBg: 'var(--alertBg)',
  successMain: 'var(--successMain)',
  successDark: 'var(--successDark)',
  successBg: 'var(--successBg)',
  infoMain: 'var(--infoMain)',
  infoDark: 'var(--infoDark)',
  infoBb: 'var(--infoBb)',
  darkBackground: 'var(--darkBackground)',
  adminPortalBg: '#EFF6FA',
  quaternary: "#D2F1F9",
  quatenaryMain: "#1DBADF",
  darkBlue: "#27385A",
  primaryGG: '#FAAB35',
  secondaryGG: '#8CDBDF',
  tertiaryGG: '#FF9D7B',
  quaternaryGG: '#D8C498',
  pointsCardBg: '#FEEED7',
  pointsCardBarBg: '#FCCF8C',
  infographicBg: '#FFD525',
  tertiaryAccent1: '#F4729D',
  tertiaryAccent2: '#FBC7D8',
  tertiaryAccent3: '#FFD3E6',
};

module.exports = {
  important: true,
  // v3 treats `false` as 'media', which would follow the OS dark-mode setting.
  // 'class' keeps dark mode off unless a `dark` class is added.
  darkMode: 'class',
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
    '../../packages/ui/src/**/*.{js,jsx,ts,tsx}',
    '../../packages/core/src/**/*.{js,jsx,ts,tsx}',
    '../../node_modules/react-tailwind-table/**/*.js',
  ],
  safelist: buildSafelist(colors),
  theme: {
    extend: {
      width: {
        headercard: '328px',
      },
      height: {
        bannerimage: '200px',
      },
      spacing: {
        10: '10px',
        112: '112px',
        116: '116px',
        120: '120px',
        177: '177px',
        180: '180px',
        360: '360px',
        54: '54px',
        102: '102px',
      },
      borderWidth: {
        5: '5px',
        10: '10px',
      },
      minWidth: {
        120: '120px',
      },
      fontSize: {
        12: '0.75rem',
        14: '0.875rem',
        16: '1rem',
        18: '1.125rem',
        24: '1.5rem',
        48: '3rem'
      },
      lineHeight: {
        1.56: '1.56',
      },
      fontFamily: {
        h1: "var(--h1-font)",
        body: "var(--body-font)",
      },
      colors: {
        ...colors,
        // v2's default green, yellow and purple were v3's emerald, amber and
        // violet. Kept out of `colors` so the safelist doesn't enumerate them.
        green: defaultColors.emerald,
        yellow: defaultColors.amber,
        purple: defaultColors.violet,
      },
      animation: {
        spinner: 'spin 1.5s linear infinite',
      },
      keyframes: {
        spin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
};
