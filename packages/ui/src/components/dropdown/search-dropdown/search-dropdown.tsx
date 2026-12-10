import { useState, useEffect, Fragment, useMemo } from 'react';
import * as styles from './search-dropdown.styles';
import { Menu, Transition } from '@headlessui/react';

import { SearchDropDownOption } from './models/SearchDropDownOption';
import { ComponentBaseProps } from '../../../models/ComponentBaseProps';
import { Colours } from '../../../models/Colours';
import { classNames } from '../../../utils/style-class.utils';
import { Typography } from '../../typography/typography';
import { renderIcon } from '../../../utils/icon-utils';

interface DropDownInfo {
  name?: string;
  hint?: string;
}

export interface SearchDropDownProps<T> extends ComponentBaseProps {
  id?: string;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  options: SearchDropDownOption<T>[];
  pluralSelectionText?: string;
  info?: DropDownInfo;
  multiple?: boolean;
  selectedOptions?: SearchDropDownOption<T>[];
  color?: Colours;
  bgColor?: Colours;
  menuItemClassName?: string;
  menuItemStyle?: React.CSSProperties;
  displayMenuOverlay?: boolean;
  overlayTopOffset?: string;
  isFullWidth?: boolean;
  onChange?: (item: SearchDropDownOption<T>[]) => void;
  preventCloseOnClick?: boolean;
  showSearch?: boolean;
}

export function SearchDropDown<T>({
  id,
  placeholder,
  label,
  disabled,
  options,
  pluralSelectionText,
  info,
  multiple,
  selectedOptions = [],
  onChange,
  className,
  displayMenuOverlay,
  menuItemClassName,
  menuItemStyle,
  overlayTopOffset,
  color = 'primary',
  bgColor = 'white',
  isFullWidth = true,
  preventCloseOnClick,
  showSearch = false,
}: SearchDropDownProps<T>) {
  const [selectedLabel, setSelectedLabel] = useState('');
  const [touched, setTouched] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  // search props and functions
  const onToggleMenu = () => setIsOpen((prevState) => !prevState);
  const lowerSearch = search.toLowerCase();
  const filteredList = useMemo(
    () =>
      options &&
      options.filter((item) => item.label.toLowerCase().includes(lowerSearch)),
    [options, lowerSearch]
  );

  const menuItems = showSearch ? filteredList : options;

  const isOptionSelected = (option: SearchDropDownOption<T>) => {
    const isInSelectedItems = selectedOptions.some((selectedOption) => {
      return selectedOption.id === option.id;
    });

    return isInSelectedItems;
  };

  const updateSelectedLabel = (
    currentSelectedIds: SearchDropDownOption<T>[],
    list: SearchDropDownOption<T>[]
  ) => {
    if (currentSelectedIds.length > 1) {
      setSelectedLabel(
        `${currentSelectedIds.length} ${pluralSelectionText || 'Selected'}`
      );
    } else if (currentSelectedIds.length === 1) {
      let label = selectedLabel;
      if (currentSelectedIds.length > 0) {
        const selectedOption = list.find(
          (option) => option.id === currentSelectedIds[0].id
        );
        label = selectedOption?.label || placeholder || '';
      }
      setSelectedLabel(label);
    } else {
      setSelectedLabel(placeholder || '');
    }
  };

  const optionClicked = (
    event: React.MouseEvent,
    option: SearchDropDownOption<T>
  ) => {
    event.stopPropagation();
    if (option.disabled) return;

    if (!touched) {
      setTouched(true);
    }

    const optionSelected = isOptionSelected(option);
    const newSelection = multiple
      ? handleMutlipleItemSelection(option, optionSelected)
      : handleSingleItemSelection(option, optionSelected);
    onChange && onChange(newSelection);
  };

  const handleMutlipleItemSelection = (
    option: SearchDropDownOption<T>,
    selected: boolean
  ): SearchDropDownOption<T>[] => {
    const newSelectedOptions = [...selectedOptions];

    if (selected) {
      const indexOf = newSelectedOptions.findIndex((x) => x.id === option.id);
      newSelectedOptions.splice(indexOf, 1);
    } else {
      newSelectedOptions.push(option);
    }

    updateSelectedLabel(newSelectedOptions, menuItems);
    return newSelectedOptions;
  };

  const handleSingleItemSelection = (
    option: SearchDropDownOption<T>,
    selected: boolean
  ): SearchDropDownOption<T>[] => {
    if (selected) {
      setSelectedLabel('');
      return [];
    }

    setSelectedLabel(option.label);
    return [option];
  };

  const hasSelectedValue = () => {
    return selectedOptions.length > 0;
  };

  useEffect(() => {
    if (selectedOptions.length > 0) {
      setTouched(true);
    }

    updateSelectedLabel(selectedOptions, menuItems);
  }, [menuItems, selectedOptions]);

  const renderSearchInput = useMemo(
    () => (
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white p-2">
        <input
          id="search-input"
          placeholder="Search..."
          value={search}
          onBlur={() => {
            // Delay closing the menu to allow time for the click event to trigger on the menu item
            setTimeout(() => setIsOpen(false), 100);
            onToggleMenu;
          }}
          type="text"
          onChange={(event) => setSearch(event.target.value)}
          onFocus={onToggleMenu}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs text-gray-900 placeholder-gray-600 focus:outline-none"
        />
      </div>
    ),
    [search, placeholder, setIsOpen, touched, onToggleMenu]
  );

  return (
    <div className={className}>
      {label && <label className={styles.label}>{label}</label>}
      <Menu as="div" className={isFullWidth ? 'w-full' : ''}>
        {({ open }) => (
          <>
            <Menu.Button
              id={id}
              className={classNames(
                className,
                styles.getButtonStyles(
                  color,
                  bgColor,
                  open,
                  hasSelectedValue(),
                  touched
                )
              )}
              disabled={disabled}
              onClick={() =>
                isOpen === false ? setIsOpen(true) : setIsOpen(false)
              }
            >
              <Typography
                type={'help'}
                fontSize={'12'}
                color={
                  open || !hasSelectedValue() || !touched
                    ? 'textLight'
                    : 'white'
                }
                text={selectedLabel || placeholder || ''}
              />
              {renderIcon(
                !open ? 'ChevronDownIcon' : 'ChevronUpIcon',
                styles.getButtonIcon('primary', open, hasSelectedValue())
              )}
            </Menu.Button>

            <Transition
              show={preventCloseOnClick ? isOpen : open}
              as={Fragment}
              enter={styles.enter}
              enterFrom={styles.enterFrom}
              enterTo={styles.enterTo}
              leave={styles.leave}
              leaveFrom={styles.leaveFrom}
              leaveTo={styles.leaveTo}
            >
              <div
                className={
                  displayMenuOverlay ? styles.overlay(overlayTopOffset) : ''
                }
                onClick={
                  preventCloseOnClick
                    ? (prevState) => setIsOpen(!prevState)
                    : undefined
                }
              >
                <Menu.Items
                  className={classNames(
                    styles.menuItems,
                    menuItemClassName,
                    displayMenuOverlay ? 'absolute' : ''
                  )}
                  style={{ ...menuItemStyle }}
                >
                  {info && !showSearch && (
                    <div className={styles.infoWrapper}>
                      {info.name && (
                        <Typography
                          type="body"
                          fontSize={'14'}
                          color={'textDark'}
                          text={info.name}
                        />
                      )}
                      {info.hint && (
                        <Typography
                          type="help"
                          fontSize={'12'}
                          color={'textMid'}
                          text={info.hint || ''}
                        />
                      )}
                    </div>
                  )}
                  {showSearch ? renderSearchInput : null}
                  {menuItems &&
                    menuItems.map(
                      (item: SearchDropDownOption<T>, index: number) => {
                        const optionSelected = isOptionSelected(item);
                        return (
                          <Menu.Item
                            key={`drop-down-menu-item-${index}`}
                            as="div"
                            onClick={(event: React.MouseEvent) =>
                              optionClicked(event, item)
                            }
                          >
                            <div className={styles.menuItem}>
                              {renderIcon(
                                'CheckCircleIcon',
                                styles.getDropDownIcon(color, optionSelected)
                              )}
                              <Typography
                                type={'body'}
                                fontSize={'14'}
                                text={item.label}
                                color={optionSelected ? 'textDark' : 'textMid'}
                              />
                            </div>
                          </Menu.Item>
                        );
                      }
                    )}
                </Menu.Items>
              </div>
            </Transition>
          </>
        )}
      </Menu>
    </div>
  );
}
export default SearchDropDown;
