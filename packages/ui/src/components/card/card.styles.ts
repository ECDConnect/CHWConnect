import { CardBorderRaduis, CardShadowSize } from './models/CardTypes';

// A base `bg-*` class from the caller (not `hover:bg-*` etc.). Tailwind 3 emits
// `bg-white` after most theme colours, so the default background has to be
// left out rather than relying on the caller's class winning on order.
const hasBackgroundClass = (className?: string) =>
  !!className && /(^|\s)bg-/.test(className);

export const getCardStyles = (
  borderRadius: CardBorderRaduis,
  shadowSize: CardShadowSize,
  className?: string
) =>
  `rounded-${borderRadius} shadow-${shadowSize}${
    hasBackgroundClass(className) ? '' : ' bg-white'
  }`;
