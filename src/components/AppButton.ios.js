import React from 'react';
import { View, Platform } from 'react-native';
import { Host, Button, Text, ProgressView } from '@expo/ui/swift-ui';
import {
  buttonStyle,
  buttonBorderShape,
  controlSize,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  frame,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { FontSize, useColors } from '../theme/theme';

// Liquid Glass needs iOS 26+; older iOS gets the standard bordered buttons.
const HAS_GLASS = parseInt(Platform.Version, 10) >= 26;

// SwiftUI needs the PostScript name, not the expo-font alias in resource/fonts.js.
const LABEL_FONT = 'PlayfairDisplay-Regular';

const BUTTON_STYLE = {
  filled: HAS_GLASS ? 'glassProminent' : 'borderedProminent',
  outline: HAS_GLASS ? 'glass' : 'bordered',
  ghost: 'plain',
};

/**
 * AppButton — native SwiftUI version. Android uses AppButton.android.js.
 * Same props as that file, except `textStyle`.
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
  const contentColor = variant === 'filled' ? Colors.white : color;
  // Stretches the label so the button fills its row; with controlSize('large') it is ~52pt tall.
  const fill = frame({ maxWidth: 10000, minHeight: 22 });

  return (
    <View style={style}>
      <Host matchContents={{ vertical: true }}>
        <Button
          // Not disabled while loading, so the button keeps its colour; presses are ignored instead.
          onPress={loading ? undefined : onPress}
          modifiers={[
            buttonStyle(BUTTON_STYLE[variant]),
            buttonBorderShape('capsule'),
            controlSize('large'),
            tint(color),
            disabledModifier(disabled),
          ]}
        >
          {loading ? (
            <ProgressView modifiers={[controlSize('regular'), tint(contentColor), fill]} />
          ) : (
            <Text
              modifiers={[
                font({ family: LABEL_FONT, size: FontSize.md }),
                foregroundStyle(contentColor),
                fill,
              ]}
            >
              {label}
            </Text>
          )}
        </Button>
      </Host>
    </View>
  );
}
