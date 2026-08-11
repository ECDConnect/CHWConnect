const plugin = require('tailwindcss/plugin');

module.exports = {
  purge: {
    enabled: process.env.NODE_ENV === 'production',
    content: [
      './src/**/*.{js,jsx,ts,tsx}',
      './public/index.html',
      '../../packages/ui/src/**/*.{js,jsx,ts,tsx}',
      '../../packages/core/src/**/*.{js,jsx,ts,tsx}',
    ],
    options: {
      safelist: [
      /^bg-/,
      /^border-/,
      /^focus:/,
      /^font-/,
      /^h-/,
      /^inset-/,
      /^items-/,
      /^mb-/,
      /^min-/,
      /^max-/,
      /^md:/,
      /^mx-/,
      /^leading-/,
      /^opacity-/,
      /^pr-/,
      /^px-/,
      /^pl-/,
      /^right-/,
      /^sm:/,
      /^top-/,
      /^text-/,
      /^w-/,
      /^z-/,
      'h-360px',
      '-top-1',
      '-right-1',
      'text-base',
      'prose',
      'markdown',
      'haAclf', // agreements
      ],
    },
  },
  important: true,
  mode: 'aot',
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {
      width: {
        headercard: '328px',
      },
      maxWidth: {
        '27': '27rem',
      },
      height: {
        bannerimage: '200px',
        '8.75': '8.75rem',
        '100': '26rem',
      },
      minHeight: {
        '64': '16rem',
      },
      borderRadius: {
        10: '0.625rem',
        15: '0.9375rem',
      },
      spacing: {
        13: '13px',
        17: '17px',
        18: '18px',
        22: '22px',
        30: '30px',
        54:  '54px',
        102: '102px',
        112: '112px',
        116: '116px',
        120: '120px',
        177: '177px',
        180: '180px',
        244: '244px',
        360: '360px',
      },
      fontFamily: {
        h1: 'var(--h1-font)',
        body: 'var(--body-font)',
      },
      borderWidth: {
        5: '5px',
        10: '10px',
      },
      boxShadow: {
        card: '0px 10px 10px rgba(39, 56, 90, 0.2);'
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
      },
      lineHeight: {
        1.56: '1.56',
        snug: '1.375rem'
      },
      colors: {
        primary: 'var(--primary)',
        primaryAccent1: 'var(--primaryAccent1)',
        primaryAccent2: 'var(--primaryAccent2)',
        secondary: 'var(--secondary)',
        secondaryAccent1: 'var(--secondaryAccent1)',
        secondaryAccent2: 'var(--secondaryAccent2)',
        tertiary: 'var(--tertiary)',
        tertiaryAccent1: 'var(--tertiaryAccent1)',
        tertiaryAccent2: 'var(--tertiaryAccent2)',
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
        modalBg: 'var(--modalBg)',
        blue: {
          accent3: '#1DBADF',
        }
      },
      backgroundImage: (theme) => ({
        logo: "url('./assets/logo.png')"
      }),
      animation: {
        spinner: 'spin 1.5s linear infinite',
      },
      keyframes: {
        spin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      screens: {
        'sm-mobile': '370px',
      }
    },
  },
  variants: {
    extend: {
      opacity: ['disabled'],
      borderWidth: ['hover', 'focus'],
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    plugin(function ({ addUtilities, theme }) {
      const themeColors = theme('colors');
      const individualBorderColors = Object.keys(themeColors).map(
        function (colorName) {
          if (typeof themeColors[colorName] == 'string') {
            return {
              [`.border-b-${colorName}`]: {
                borderBottomColor: themeColors[colorName],
              },
              [`.border-t-${colorName}`]: {
                borderTopColor: themeColors[colorName],
              },
              [`.border-l-${colorName}`]: {
                borderLeftColor: themeColors[colorName],
              },
              [`.border-r-${colorName}`]: {
                borderRightColor: themeColors[colorName],
              },
            };
          }

          const colors = {};

          Object.keys(themeColors[colorName]).forEach((level) => {
            colors[`.border-b-${colorName}-${level}`] = {
              borderBottomColor: themeColors[colorName][level],
            };
            colors[`.border-t-${colorName}-${level}`] = {
              borderTopColor: themeColors[colorName][level],
            };
            colors[`.border-l-${colorName}-${level}`] = {
              borderLeftColor: themeColors[colorName][level],
            };
            colors[`.border-r-${colorName}-${level}`] = {
              borderRightColor: themeColors[colorName][level],
            };
          });

          return colors;
        }
      );

      addUtilities(individualBorderColors);
    }),
  ],
};
