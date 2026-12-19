import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FontFamily, FontSize, Radius, Spacing, themed, useColors } from '../theme/theme';
import FilterButton from './FilterButton';
import NativeInput from './NativeInput';

/**
 * SearchBar — shared search input + filter button row used by question,
 * category, and level screens (always paired identically in the design).
 *
 * Props:
 *  value          {string}  – current search text
 *  onChangeText   {func}    – search text change handler
 *  placeholder    {string}  – input placeholder (default: 'Search Catagories')
 *  onFilterPress  {func}    – opens the sort sheet
 */
export default function SearchBar({ value, onChangeText, placeholder = 'Search Catagories', onFilterPress }) {
  const Colors = useColors();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  // First tap empties the field and keeps typing; on an empty field it closes the keyboard.
  const clearOrDismiss = () => (value ? onChangeText('') : inputRef.current?.blur());
  return (
    <View style={styles.row}>
      <NativeInput
        containerStyle={[styles.searchContainer, focused && styles.searchFocused]}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="search"
        inputRef={inputRef}
        trailing={
          focused || value ? (
            <Pressable
              onPress={clearOrDismiss}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={value ? 'Clear search' : 'Close keyboard'}
            >
              <Ionicons name="close-circle" size={20} color={Colors.textPlaceholder} />
            </Pressable>
          ) : null
        }
      >
        <Ionicons name="search" size={20} color={Colors.textPrimary} style={styles.searchIcon} />
      </NativeInput>

      <FilterButton onPress={onFilterPress} />
    </View>
  );
}

const useStyles = themed((Colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },

  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  searchFocused: {
    borderColor: Colors.primary,
  },

  searchIcon: {
    marginRight: Spacing.sm,
  },
}));
