/* Colour ramps from Syll/DesignSystem/Tokens/Colors.swift (same config as design/ui-design-mockup/ui-mockup.html). */
module.exports = {
  content: ['./index.html', './index-i18n.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Segoe UI"', 'Roboto', 'sans-serif'] },
      colors: {
        ink:   { 50:'#F7F7F9',100:'#EFEFF2',200:'#E2E2E7',300:'#C8C8D0',400:'#A3A3AE',500:'#80808C',600:'#62626D',700:'#4A4A54',800:'#34343C',900:'#222228',950:'#131217' },
        blue:  { 50:'#EEF3FD',100:'#DCE6FB',200:'#BACCF6',300:'#92AEEF',400:'#6A8DE6',500:'#3E68DB',600:'#3053C2',700:'#28449E',800:'#22387D',900:'#1A2A5B',950:'#0E1733' },
        green: { 50:'#EAFBF1',100:'#CFF5DE',200:'#A0EABE',300:'#6BDC9A',400:'#45D17E',500:'#2BC86A',600:'#1FA857',700:'#188646',800:'#12673A',900:'#0E4A2A',950:'#062615' },
        coral: { 50:'#FFF1EE',100:'#FFDFD8',200:'#FFBFB1',300:'#FF9883',400:'#FF7559',500:'#FF5A3C',600:'#E5432A',700:'#BA3421',800:'#8C2A1D',900:'#5E1E16',950:'#320E09' },
        /* Grape: Premium only (the pronunciation score's tag). */
        grape: { 50:'#F4F0FF',100:'#E8DFFF',200:'#D2C0FF',300:'#B497FF',400:'#9670FA',500:'#7C4FF0',600:'#6838D6',700:'#5329AE',800:'#3F2085',900:'#2C175C',950:'#1A0D38' },
        sun:   { 50:'#FFFBEA',100:'#FFF4C5',200:'#FFE88A',300:'#FFD84A',400:'#FFC81F',500:'#FFB800',600:'#E09A00',700:'#B47800',800:'#875A06',900:'#5C3E08',950:'#301F03' },
        mark:  { everyday:'#2F9BF4', ielts:'#F0458A', toeic:'#FF8A1F', business:'#14B8A6' },
      },
      keyframes: {
        bob: { '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        bob: 'bob 5s ease-in-out infinite',
      },
    },
  },
};
