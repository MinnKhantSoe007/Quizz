import React, { useEffect, useState } from 'react';
import SortSheet from './SortSheet';
import { THEME_OPTIONS, loadThemePreference, saveThemePreference } from '../theme/themePreference';

/** ThemeSheet — the System / Light / Dark choice. */
export default function ThemeSheet({ visible, onClose }) {
  const [theme, setTheme] = useState('auto');

  useEffect(() => {
    loadThemePreference().then(setTheme);
  }, []);

  const select = (value) => {
    setTheme(value);
    saveThemePreference(value).catch((error) => console.log('Error saving theme:', error));
    onClose();
  };

  return (
    <SortSheet
      visible={visible}
      onClose={onClose}
      title="Appearance"
      options={THEME_OPTIONS}
      value={theme}
      onSelect={select}
    />
  );
}
