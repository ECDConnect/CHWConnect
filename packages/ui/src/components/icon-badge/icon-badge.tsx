import { classNames, Colours, ComponentBaseProps, renderIcon } from '../..';
import { Badge } from '../badge/badge';

interface IconBadgeProps extends ComponentBaseProps {
  icon: string;
  badgeText?: string;
  iconColor: Colours;
  badgeColor: Colours;
  badgeTextColor: Colours;
}

export const IconBadge: React.FC<React.PropsWithChildren<IconBadgeProps>> = ({
  badgeText,
  icon,
  className,
  iconColor,
  badgeColor,
  badgeTextColor,
  onClick,
}) => {
  return (
    <span
      className={classNames(className, 'relative inline-block')}
      onClick={onClick}
    >
      {renderIcon(icon, `w-6 h-6 text-${iconColor}`)}
      {badgeText && (
        <span
          className={`absolute right-0 top-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-${badgeTextColor} -translate-y-1/2 translate-x-1/2 transform bg-${badgeColor} rounded-full`}
        >
          {badgeText}
        </span>
      )}
    </span>
  );
};
