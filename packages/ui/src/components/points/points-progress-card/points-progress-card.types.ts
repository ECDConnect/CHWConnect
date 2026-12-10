import { ComponentBaseProps } from '../../../models';
import { ProgressBarProps } from '../../progress-bar';
import { RoundIconProps } from '../../round-icon/round-icon.types';

export interface PointsProgressCardProps extends ComponentBaseProps {
  icon?: RoundIconProps['icon'];
  imageUrl?: RoundIconProps['imageUrl'];
  svgIcon?: React.ComponentType<
    React.PropsWithChildren<React.SVGProps<SVGSVGElement>>
  >;
  currentPoints: number;
  maxPoints: number;
  description: string;
  badgeImage: JSX.Element;
  barColour?: ProgressBarProps['primaryColour'];
}
