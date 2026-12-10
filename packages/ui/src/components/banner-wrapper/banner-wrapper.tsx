import * as styles from './banner-wrapper.styles';
import {
  ArrowLeftIcon,
  XIcon,
  MenuAlt2Icon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/solid';
import { Colours, ComponentBaseProps } from '../../models';
import Typography from '../typography/typography';
import { classNames } from '../../utils/style-class.utils';
import { BannerHeaderSizes } from './models';
import { StatusChip } from '../../components/status-chip/status-chip';
import SideMenu from '../side-menu/side-menu';
import React, { useState } from 'react';
import LoadingSpinner from '../loading-spinner/loading-spinner';

export interface BannerWrapperProps extends ComponentBaseProps {
  title?: string;
  subTitle?: string;
  avatar?: JSX.Element;
  color?: Colours;
  isLoading?: boolean;
  showBackground?: boolean;
  backgroundColour?: Colours;
  backgroundUrl?: string;
  backgroundImageColour?: Colours;
  size?: BannerHeaderSizes;
  renderBorder?: boolean;
  renderOverflow?: boolean;
  displayHelp?: boolean;
  displayOffline?: boolean;
  menuItems?: any[];
  menuLogoUrl?: string;
  titleOverrideRender?: () => React.ReactNode;
  notificationRender?: () => React.ReactNode;
  onNavigation?: (navItem: any) => void;
  onAvatarSelect?: () => void;
  onBack?: () => void;
  onClose?: () => void;
  onHelp?: () => void;
  version?: string;
  helpId?: string;
}

export const BannerWrapper: React.FC<
  React.PropsWithChildren<BannerWrapperProps>
> = ({
  title,
  subTitle,
  avatar,
  isLoading,
  showBackground = false,
  color = 'primary',
  size = 'normal',
  children,
  backgroundUrl,
  backgroundColour = 'transparent',
  className,
  renderBorder = false,
  renderOverflow = true,
  displayHelp = false,
  displayOffline = false,
  menuItems,
  menuLogoUrl = '',
  onAvatarSelect,
  notificationRender,
  titleOverrideRender,
  onNavigation = () => {},
  onBack,
  onClose,
  onHelp,
  version,
  id,
  helpId,
  style,
}) => {
  const showMenu = (menuItems?.length || 0) > 0;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      id={id}
      className={classNames(
        styles.backgroundWrapper,
        `bg-${backgroundColour}`,
        renderOverflow ? 'h-full' : ''
      )}
      style={style}
    >
      {showBackground && (
        <div className={styles.backgroundImageWrapper(size, color)}>
          <img className={styles.overlayImage} src={backgroundUrl} />
        </div>
      )}

      <div className={styles.header(showBackground, color, size, renderBorder)}>
        <div className={styles.iconWrapperLeft}>
          {onBack && (
            <ArrowLeftIcon
              className={styles.icons}
              width={25}
              height={30}
              onClick={onBack}
            />
          )}
          {showMenu && (
            <MenuAlt2Icon
              className={classNames(styles.menuIcons)}
              width={25}
              height={30}
              onClick={() => setSidebarOpen(true)}
            />
          )}
        </div>
        <div className={styles.titleWrapper}>
          {titleOverrideRender && titleOverrideRender()}
          {!titleOverrideRender &&
            (title ? (
              subTitle ? (
                <div className={styles.titleSubWrapper}>
                  <Typography
                    type="h4"
                    text={title}
                    color={'white'}
                    className="w-full overflow-auto truncate"
                  />
                  <Typography
                    type="help"
                    text={subTitle}
                    hasMarkup={true}
                    color={'primaryAccent2'}
                  />
                </div>
              ) : (
                <Typography
                  type="h4"
                  text={title}
                  color={'white'}
                  className="w-full overflow-auto truncate"
                />
              )
            ) : (
              <div className={styles.logo}></div>
            ))}
        </div>
        <div className={styles.iconWrapperRight}>
          {onClose && (
            <XIcon
              className={styles.icons}
              width={25}
              height={30}
              onClick={onClose}
            />
          )}
          {onHelp && displayHelp && (
            <QuestionMarkCircleIcon
              id={helpId}
              className={styles.icons}
              width={25}
              height={30}
              onClick={onHelp}
            />
          )}
          {notificationRender && (
            <div className={'mr-5 flex items-center'}>
              {notificationRender()}
            </div>
          )}
          <div className="flex-shrink-0" onClick={onAvatarSelect}>
            {avatar}
          </div>
        </div>
      </div>
      {displayOffline && (
        <StatusChip
          className={styles.backgroundWrapperOfflineBadge(size)}
          padding={'px-1 py-0'}
          textColour="alertMain"
          borderColour="white"
          textType="small"
          backgroundColour="white"
          text={'offline'}
        />
      )}
      {isLoading ? (
        <LoadingSpinner
          size="medium"
          className="mt-4"
          spinnerColor="primary"
          backgroundColor="uiLight"
        />
      ) : (
        <div className={classNames(styles.content(renderOverflow), className)}>
          {showMenu ? (
            <SideMenu
              version={version}
              logoUrl={menuLogoUrl}
              navigation={menuItems || []}
              sidebarOpen={sidebarOpen}
              setSidebarOpen={setSidebarOpen}
              onNavigation={onNavigation}
            >
              {children}
            </SideMenu>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
};

export default BannerWrapper;
