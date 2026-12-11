import { Colours, ComponentBaseProps } from '../../../models';

export interface PointsDetailsCardProps extends ComponentBaseProps {
  id?: string;
  pointsEarned: number;
  activityCount: number;
  /**
   * When set, the card shows `{completionPercentage}%` in place of the `activityCount`
   * (e.g. "100%" for a screening activity the CHW is up to date on).
   */
  completionPercentage?: number | null;
  title: string;
  description?: string;
  size?: 'large' | 'medium';
  colour?: Colours;
  isShare?: boolean;
  badgeImage: JSX.Element;
  badgeTextColour?: Colours;
  textColour?: Colours;
  hideActivityCount?: boolean;
}
