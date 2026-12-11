import { useMemo } from 'react';
import { classNames, renderIcon } from '../../../../utils';
import { Avatar } from '../../../avatar/avatar';
import { RoundIcon } from '../../../round-icon/round-icon';
import Typography from '../../../typography/typography';
import UserAvatar from '../../../user-avatar/user-avatar';
import { UserAlertListDataItem } from '../../models/UserAlertListDataItem';
import * as stackedListStyles from '../../stacked-list.styles';
import * as styles from './user-alert-list-item.styles';

export interface UserAlertListItemProps {
  item: UserAlertListDataItem;
  onClickItem?: (item: any) => void;
}

export const UserAlertListItem: React.FC<
  React.PropsWithChildren<UserAlertListItemProps>
> = ({ item, onClickItem }) => {
  const hasClickHandler =
    (!!onClickItem || !!item.onActionClick) && !item.noClick;

  const renderAvatar = useMemo(() => {
    // Priority: svgIcon > imageUrl-like icon > string icon > profile avatar fallback
    if (item.svgIcon) {
      return (
        <RoundIcon
          className="mr-4"
          svgIcon={item.svgIcon}
          hexBackgroundColor={item.avatarColor}
        />
      );
    }

    if (item.icon) {
      if (item.icon.indexOf('/') >= 0) {
        // Treat as image URL
        return (
          <RoundIcon
            className="mr-4"
            imageUrl={item.icon}
            hexBackgroundColor={item.avatarColor}
          />
        );
      }
      // Treat as icon name (Heroicon, etc.)
      return (
        <RoundIcon
          className="mr-4"
          icon={item.icon}
          hexBackgroundColor={item.avatarColor}
        />
      );
    }

    if (item.profileDataUrl) {
      return (
        <Avatar
          className="mr-4"
          size={'md-lg'}
          dataUrl={item.profileDataUrl}
          displayBorder
          borderColor={item.avatarColor}
        />
      );
    }

    return (
      <UserAvatar
        className="mr-4"
        size={'md'}
        avatarColor={item.avatarColor}
        text={item.profileText ?? ''}
        displayBorder
      />
    );
  }, [item]); // ← add item as dependency (since we use many item fields)

  return (
    <div
      className={
        item?.successColor
          ? styles.menuItemIconContainerCoachCirclesNoAction
          : hasClickHandler
          ? styles.menulistItemContainer
          : styles.menuItemIconContainerNoAction
      }
      onClick={() => {
        if (!item.noClick) {
          if (item.onActionClick) item.onActionClick();
          else if (onClickItem) onClickItem(item);
        }
      }}
    >
      <div className={styles.contentWrapper}>
        <div className={stackedListStyles.textRowsWrapper}>
          {!item?.hideAvatar && <div>{renderAvatar}</div>}
          <div className={stackedListStyles.paragraphWrapper}>
            <div>
              <Typography
                className="truncate"
                type="h4"
                weight="bold"
                color="textMid"
                text={item.title}
              />
              <div className={styles.menuSubTitle}>
                {!item.hideAlertSeverity ? (
                  item.alertSeverityNoneIcon &&
                  item.alertSeverity === 'none' ? (
                    renderIcon(
                      item.alertSeverityNoneIcon,
                      classNames(
                        'w-4 h-4',
                        item.alertSeverityNoneColor &&
                          `text-${item.alertSeverityNoneColor}`
                      )
                    )
                  ) : (
                    <div
                      className={styles.getShapeClassByAlertSeverity(
                        item.alertSeverity
                      )}
                    />
                  )
                ) : null}
                <Typography
                  className={classNames(
                    item.subTitleStyle,
                    item?.breaksSubtitleLine
                      ? 'w-11/12 break-words pl-1'
                      : 'truncate pl-1'
                  )}
                  type="help"
                  weight="skinny"
                  color={styles.getColourByAlertSeverity(item.alertSeverity)}
                  text={item.subTitle ?? ''}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center">
          {item?.subItem && (
            <p
              className={
                'bg-primary mr-6 truncate rounded-3xl px-2 py-1 text-base font-medium text-white'
              }
            >
              {item?.subItem}
            </p>
          )}
          {hasClickHandler &&
            renderIcon(
              item.rightIcon ?? 'ChevronRightIcon',
              styles.menuChevron
            )}
        </div>
      </div>
    </div>
  );
};

export default UserAlertListItem;
