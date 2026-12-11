import { classNames } from '../../utils';
import { ProgressBar } from '../progress-bar';
import * as styles from './score-card.styles';
import { ScoreCardProps } from './score-card.types';
import { ChevronRightIcon } from '@heroicons/react/solid';

export const ScoreCard: React.FC<React.PropsWithChildren<ScoreCardProps>> = ({
  image,
  mainText,
  secondaryText,
  textPosition = 'center',
  hint,
  hintClassName,
  progressBarClassName,
  className,
  currentPoints,
  maxPoints,
  bgColour,
  barColour,
  barBgColour,
  textColour,
  onClick,
  onClickClassName,
  barSize,
  barStatusChip,
  barDivides,
  hideProgressBar,
  id,
}) => {
  const percentageScore = (currentPoints / maxPoints) * 100;

  return (
    <div
      id={id}
      className={classNames(className, `${styles.wrapper} bg-${bgColour}`)}
      onClick={() => {
        !!onClick && onClick();
      }}
    >
      <div className={styles.content}>
        {!!image && image}
        <ProgressBar
          className={classNames(progressBarClassName, !!onClick ? 'pr-4' : '')}
          style={{ marginTop: '-14px' }}
          label={mainText}
          subLabel={secondaryText || ''}
          hint={hint}
          hintClassName={hintClassName}
          textPosition={textPosition}
          value={percentageScore}
          primaryColour={barColour}
          secondaryColour={barBgColour}
          textColour={textColour}
          size={barSize}
          divides={barDivides}
          statusChip={barStatusChip}
          isHiddenBar={hideProgressBar}
        />
        {!!onClick && (
          <ChevronRightIcon
            className={classNames(styles.menuChevron, onClickClassName)}
          />
        )}
      </div>
    </div>
  );
};

export default ScoreCard;
