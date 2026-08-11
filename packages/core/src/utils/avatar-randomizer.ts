import {
  DefaultAvatarColors,
  DefaultAvatarColorsGG,
} from '../theme/theme-base';

export const getAvatarColor = (
  project: 'chwconnect' = 'chwconnect'
): string => {
  const defaultColors =
    project === 'chwconnect' ? DefaultAvatarColorsGG : DefaultAvatarColors;
  // get random index value
  const randomIndex = Math.floor(Math.random() * defaultColors.length);
  // get random item
  const item = defaultColors[randomIndex];
  return item;
};
