import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FontFamily, FontSize, Radius, Spacing, themed, useColors } from '../theme/theme';

/** DateTimeField — dropdown-styled tappable field showing a formatted value or a placeholder. */
export default function DateTimeField({ value, placeholder, onPress, disabled = false, style }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <TouchableOpacity
      style={[styles.field, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
    >
      <Text style={[styles.text, !value && styles.placeholder]} numberOfLines={1}>
        {value || placeholder}
      </Text>
      <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} />
    </TouchableOpacity>
  );
}

const useStyles = themed((Colors) => ({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
  },
  disabled: {
    backgroundColor: Colors.searchBackground,
  },
  text: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  placeholder: {
    color: Colors.textPlaceholder,
  },
}));
