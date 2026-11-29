import React from 'react';
import { View } from 'react-native';
import {
  Host,
  Button,
  OutlinedButton,
  TextButton,
  Text,
  CircularProgressIndicator,
} from '@expo/ui/jetpack-compose';
import { fillMaxWidth, height, size } from '@expo/ui/jetpack-compose/modifiers';
import { FontFamily, FontSize, useColors } from '../theme/theme';

const BUTTONS = { filled: Button, outline: OutlinedButton, ghost: TextButton };

/**
 * AppButton — native Jetpack Compose (Material 3) version. iOS uses AppButton.ios.js.
 *
 * Props:
 *  label       {string}   – button text
 *  onPress     {func}     – press handler
 *  variant     {'filled'|'outline'|'ghost'}  – visual style (default: 'filled')
 *  disabled    {bool}     – disables press & dims appearance
 *  loading     {bool}     – shows a spinner instead of label, ignores presses
 *  style       {object}   – extra container overrides
 *  color       {string}   – override the primary colour
 */
export default function AppButton({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  loading = false,
  style,
  color: colorProp,
}) {
  const Colors = useColors();
  const color = colorProp ?? Colors.primary;
  const NativeButton = BUTTONS[variant];
  const isFilled = variant === 'filled';
  const contentColor = isFilled ? Colors.white : color;

  return (
    <View style={style}>
      <Host matchContents={{ vertical: true }}>
        <NativeButton
          onClick={loading ? undefined : onPress}
          enabled={!disabled}
          colors={{ containerColor: isFilled ? color : undefined, contentColor }}
          modifiers={[fillMaxWidth(), height(52)]}
        >
          {loading ? (
            <CircularProgressIndicator color={contentColor} modifiers={[size(22, 22)]} />
          ) : (
            <Text
              color={disabled ? undefined : contentColor}
              style={{ fontFamily: FontFamily.regular, fontSize: FontSize.md }}
            >
              {label}
            </Text>
          )}
        </NativeButton>
      </Host>
    </View>
  );
}
