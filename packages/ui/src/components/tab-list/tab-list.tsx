import { TabItem } from './models/TabItem';
import { useEffect, useState } from 'react';
import { Tab, TabProps } from './components/tab/tab';
import * as styles from './tab-list.styles';
import { ComponentBaseProps } from '../../models/ComponentBaseProps';
import { classNames } from '../../utils';

export interface TabListProps extends ComponentBaseProps {
  tabItems: TabItem[];
  setSelectedIndex?: number; // ← we keep this name (it’s now just the controlled value)
  tabClassName?: string;
  activeTabClassName?: TabProps['activeTabClassName'];
  tabSelected?: (item: TabItem, tabIndex: number) => void;
}

export const TabList: React.FC<React.PropsWithChildren<TabListProps>> = ({
  id,
  tabItems,
  setSelectedIndex, // ← this is now just a number (or undefined)
  tabSelected,
  className,
  tabClassName,
  activeTabClassName,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [activeTabItem, setActiveTabItem] = useState<TabItem>();

  // Decide which index to use: controlled value wins, otherwise internal state
  const activeTabIndex =
    setSelectedIndex !== undefined ? setSelectedIndex : internalIndex;

  // Initial tab from initActive prop (only when uncontrolled)
  useEffect(() => {
    if (tabItems.length === 0) return;

    const initIdx = tabItems.findIndex((x) => x.initActive === true);
    if (initIdx !== -1 && setSelectedIndex === undefined) {
      setInternalIndex(initIdx);
      setActiveTabItem(tabItems[initIdx]);
    } else if (setSelectedIndex !== undefined) {
      setActiveTabItem(tabItems[setSelectedIndex]);
    }
  }, [tabItems, setSelectedIndex]);

  const setSelectedTab = (tab: TabItem, tabIndex: number) => {
    // Only update internal state when we are uncontrolled
    if (setSelectedIndex === undefined) {
      setInternalIndex(tabIndex);
    }
    setActiveTabItem(tab);

    // This is the ONLY place we call the external callback → called exactly once per click
    tabSelected?.(tab, tabIndex);
  };

  return (
    <>
      <div id={id} className={classNames(styles.tabScrollBar, className)}>
        <div>
          <div className={styles.navContainer}>
            <nav className={styles.navStyle} aria-label="Tabs">
              {tabItems.length === 1 ? (
                <Tab
                  className={classNames(styles.fullWidth, tabClassName)}
                  title={tabItems[0].title}
                  tabIndex={0}
                  activeIndex={0}
                  isOnlyTab={true}
                  activeTabClassName={activeTabClassName}
                />
              ) : (
                tabItems.map((item, index) => (
                  <Tab
                    id={item?.id}
                    className={classNames(
                      'text-textDark font-medium',
                      tabClassName
                    )}
                    key={index}
                    title={item.title}
                    tabIndex={index}
                    activeIndex={activeTabIndex}
                    tabSelected={() => setSelectedTab(item, index)} // ← note the arrow function
                    activeTabClassName={activeTabClassName}
                  />
                ))
              )}
            </nav>
          </div>
        </div>
      </div>

      {activeTabItem && activeTabItem.child}
    </>
  );
};

export default TabList;
