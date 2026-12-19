import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'themePreference';

// 'auto' follows the phone. A device setting, so sign-out and account deletion keep it.
export const THEME_OPTIONS = [
  { label: 'System', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

// The override is native, so useColorScheme(), native controls, alerts and the keyboard all follow it.
const apply = (value) => Appearance.setColorScheme(THEME_OPTIONS.some((o) => o.value === value) ? value : 'auto');

export const loadThemePreference = async () => (await AsyncStorage.getItem(KEY)) ?? 'auto';
export const applySavedTheme = async () => apply(await loadThemePreference());
export const saveThemePreference = (value) => {
  apply(value);
  return AsyncStorage.setItem(KEY, value);
};
