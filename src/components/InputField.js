import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { FontFamily, FontSize, Radius, Spacing, themed } from '../theme/theme';
import NativeInput from './NativeInput';

export default function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType,
  autoCapitalize,
  autoComplete,
  filter,
  style,
}) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <NativeInput
        containerStyle={[styles.input, focused && styles.inputFocused]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        accessibilityLabel={label || placeholder}
        value={value}
        onChangeText={onChangeText}
        filter={filter}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        // Emails and passwords turn capitalising off, and shouldn't be autocorrected either.
        autoCorrect={autoCapitalize !== 'none'}
        autoComplete={autoComplete}
      />
    </View>
  );
}

const useStyles = themed((Colors) => ({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  input: {
    flexDirection: 'row',
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
  },
  inputFocused: {
    borderColor: Colors.primary,
  },
}));
