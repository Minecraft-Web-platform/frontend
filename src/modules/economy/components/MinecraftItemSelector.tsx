import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MINECRAFT_CURRENCY_ITEMS,
  MINECRAFT_ENCHANTMENTS,
  getMinecraftEnchantInfo,
  getMinecraftItemInfo,
} from '../constants/minecraft-items';
import './MinecraftItemSelector.scss';

interface DropdownOption {
  id: string;
  name: string;
  icon: React.ReactNode;
  displayId?: string;
}

interface PresetDropdownProps {
  value: string;
  onChange: (id: string) => void;
  label?: string;
  required?: boolean;
  options: DropdownOption[];
  selectedOption?: DropdownOption;
  fallbackIcon: React.ReactNode;
  placeholderLabel: string;
  customButtonLabel: string;
  customPlaceholder: string;
  variant: 'items' | 'enchants';
  onExitCustomMode: () => void;
}

const PresetDropdown: React.FC<PresetDropdownProps> = ({
  value,
  onChange,
  label,
  required,
  options,
  selectedOption,
  fallbackIcon,
  placeholderLabel,
  customButtonLabel,
  customPlaceholder,
  variant,
  onExitCustomMode,
}) => {
  const { t } = useTranslation('economy');
  const [isOpen, setIsOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (customMode) {
    return (
      <div className="minecraft-selector" ref={containerRef}>
        {label && <span className="minecraft-selector__label">{label}</span>}
        <div className="minecraft-selector__custom-row">
          <input
            type="text"
            className="minecraft-selector__custom-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={customPlaceholder}
            required={required}
          />
          <button
            type="button"
            className="minecraft-selector__back-btn"
            onClick={() => {
              setCustomMode(false);
              onExitCustomMode();
            }}
          >
            {t('minecraftSelector.backToList')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="minecraft-selector" ref={containerRef}>
      {label && <span className="minecraft-selector__label">{label}</span>}

      <button
        type="button"
        className={`minecraft-selector__trigger ${isOpen ? 'minecraft-selector__trigger--open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="minecraft-selector__trigger-main">
          <span className="minecraft-selector__icon">
            {selectedOption ? selectedOption.icon : fallbackIcon}
          </span>
          <span className="minecraft-selector__trigger-text">
            <span className="minecraft-selector__name">
              {selectedOption ? selectedOption.name : value || placeholderLabel}
            </span>
            {selectedOption?.displayId && (
              <span className="minecraft-selector__id">{selectedOption.displayId}</span>
            )}
          </span>
        </span>
        <span className="minecraft-selector__chevron">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className={`minecraft-selector__menu minecraft-selector__menu--${variant}`}>
          <div className={`minecraft-selector__list minecraft-selector__list--${variant}`}>
            {options.map((option) => {
              const isSelected = option.id === value;
              return (
                <button
                  key={option.id || 'none'}
                  type="button"
                  className={`minecraft-selector__option minecraft-selector__option--${variant} ${
                    isSelected ? 'minecraft-selector__option--selected' : ''
                  }`}
                  onClick={() => {
                    onChange(option.id);
                    setIsOpen(false);
                  }}
                >
                  <span className="minecraft-selector__icon">{option.icon}</span>
                  <span className="minecraft-selector__option-text">
                    <span className="minecraft-selector__name">{option.name}</span>
                    <span className="minecraft-selector__id">{option.displayId ?? '—'}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="minecraft-selector__custom-toggle"
            onClick={() => {
              setIsOpen(false);
              setCustomMode(true);
            }}
          >
            {customButtonLabel}
          </button>
        </div>
      )}
    </div>
  );
};

interface MinecraftItemDropdownProps {
  value: string;
  onChange: (id: string) => void;
  label?: string;
  required?: boolean;
  filterType?: 'coin' | 'ingot';
}

export const MinecraftItemDropdown: React.FC<MinecraftItemDropdownProps> = ({
  value,
  onChange,
  label,
  required,
  filterType,
}) => {
  const { t } = useTranslation('economy');

  const options = useMemo<DropdownOption[]>(
    () =>
      MINECRAFT_CURRENCY_ITEMS.filter((item) => !filterType || item.type === filterType).map(
        (item) => ({
          id: item.id,
          name: getMinecraftItemInfo(item.id)?.name ?? item.name,
          icon: item.icon,
          displayId: item.id,
        }),
      ),
    [filterType],
  );

  const selectedInfo = getMinecraftItemInfo(value);
  const selectedOption = selectedInfo
    ? {
        id: selectedInfo.id,
        name: selectedInfo.name,
        icon: selectedInfo.icon,
        displayId: selectedInfo.id,
      }
    : undefined;

  return (
    <PresetDropdown
      value={value}
      onChange={onChange}
      label={label}
      required={required}
      options={options}
      selectedOption={selectedOption}
      fallbackIcon="📦"
      placeholderLabel={t('minecraftSelector.selectItem')}
      customButtonLabel={t('minecraftSelector.customItemId')}
      customPlaceholder="minecraft:emerald, custom:coin_1..."
      variant="items"
      onExitCustomMode={() => onChange('createdeco:gold_coin')}
    />
  );
};

interface MinecraftEnchantDropdownProps {
  value: string;
  onChange: (id: string) => void;
  label?: string;
}

export const MinecraftEnchantDropdown: React.FC<MinecraftEnchantDropdownProps> = ({
  value,
  onChange,
  label,
}) => {
  const { t } = useTranslation('economy');

  const options = useMemo<DropdownOption[]>(
    () =>
      MINECRAFT_ENCHANTMENTS.map((ench) => ({
        id: ench.id,
        name: getMinecraftEnchantInfo(ench.id)?.name ?? ench.name,
        icon: ench.icon,
        displayId: ench.id || '—',
      })),
    [],
  );

  const selectedInfo = getMinecraftEnchantInfo(value);
  const selectedOption = selectedInfo
    ? {
        id: selectedInfo.id,
        name: selectedInfo.name,
        icon: selectedInfo.icon,
        displayId: selectedInfo.id,
      }
    : undefined;

  return (
    <PresetDropdown
      value={value}
      onChange={onChange}
      label={label}
      options={options}
      selectedOption={selectedOption}
      fallbackIcon="✨"
      placeholderLabel={t('minecraftSelector.selectEnchant')}
      customButtonLabel={t('minecraftSelector.customEnchant')}
      customPlaceholder="efficiency:5"
      variant="enchants"
      onExitCustomMode={() => {
        if (!getMinecraftEnchantInfo(value)) {
          onChange(MINECRAFT_ENCHANTMENTS[0].id);
        }
      }}
    />
  );
};
