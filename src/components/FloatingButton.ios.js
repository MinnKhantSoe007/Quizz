import React from 'react';
import { View, Platform } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, buttonBorderShape, controlSize, frame, tint } from '@expo/ui/swift-ui/modifiers';
import { useColors } from '../theme/theme';
import { floatingStyles } from './floatingStyles';

const BUTTON_STYLE = parseInt(Platform.Version, 10) >= 26 ? 'glassProminent' : 'borderedProminent';
const SYMBOLS = { add: 'plus', ranking: 'chart.bar', delete: 'trash', qr: 'qrcode', image: 'photo' };

/**
 * FloatingButton — native round button, pinned to the bottom or placed inline.
 * Props: icon ('add' | 'ranking' | 'delete' | 'qr' | 'image'), onPress, color, side ('left' | 'right' | 'center' | 'inline'),
 * label (screen reader text).
 */
export default function FloatingButton({ icon, onPress, color: colorProp, side = 'right', label }) {
  const Colors = useColors();
  const color = colorProp ?? Colors.primary;
  // Inline (header) buttons match the back button's size; corner buttons stay large.
  const inline = side === 'inline';

  return (
    <View style={inline ? null : [floatingStyles.base, floatingStyles[side]]}>
      <Host matchContents>
        <Button
          onPress={onPress}
          modifiers={[buttonStyle(BUTTON_STYLE), buttonBorderShape('circle'), controlSize('large'), tint(color), ...(label ? [accessibilityLabel(label)] : [])]}
        >
          <Image
            systemName={SYMBOLS[icon]}
            size={inline ? 18 : 24}
            color={Colors.white}
            modifiers={[frame(inline ? { width: 18, height: 20 } : { width: 36, height: 40 })]}
          />
        </Button>
      </Host>
    </View>
  );
}
