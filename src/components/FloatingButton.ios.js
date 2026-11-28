import React from 'react';
import { View, Platform } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import { buttonStyle, buttonBorderShape, controlSize, frame, tint } from '@expo/ui/swift-ui/modifiers';
import { Colors } from '../theme/theme';
import { floatingStyles } from './floatingStyles';

const BUTTON_STYLE = parseInt(Platform.Version, 10) >= 26 ? 'glassProminent' : 'borderedProminent';
const SYMBOLS = { add: 'plus', ranking: 'chart.bar', delete: 'trash' };

/**
 * FloatingButton — native round button, pinned to a bottom corner or placed inline.
 * Props: icon ('add' | 'ranking' | 'delete'), onPress, color, side ('left' | 'right' | 'inline').
 */
export default function FloatingButton({ icon, onPress, color = Colors.primary, side = 'right' }) {
  return (
    <View style={side === 'inline' ? null : [floatingStyles.base, floatingStyles[side]]}>
      <Host matchContents>
        <Button
          onPress={onPress}
          modifiers={[buttonStyle(BUTTON_STYLE), buttonBorderShape('circle'), controlSize('large'), tint(color)]}
        >
          <Image
            systemName={SYMBOLS[icon]}
            size={24}
            color={Colors.white}
            modifiers={[frame({ width: 36, height: 40 })]}
          />
        </Button>
      </Host>
    </View>
  );
}
