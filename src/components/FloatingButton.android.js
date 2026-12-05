import React from 'react';
import { View } from 'react-native';
import { Host, FloatingActionButton, SmallFloatingActionButton, Icon } from '@expo/ui/jetpack-compose';
import { useColors } from '../theme/theme';
import { floatingStyles } from './floatingStyles';

const ICONS = {
  add: require('../../assets/icons/add.xml'),
  ranking: require('../../assets/icons/bar_chart.xml'),
  delete: require('../../assets/icons/delete.xml'),
  qr: require('../../assets/icons/qr_code.xml'),
  image: require('../../assets/icons/image.xml'),
};

/**
 * FloatingButton — Material 3 floating action button, pinned to the bottom or placed inline.
 * Props: icon ('add' | 'ranking' | 'delete' | 'qr' | 'image'), onPress, color, side ('left' | 'right' | 'center' | 'inline'),
 * label (screen reader text).
 */
export default function FloatingButton({ icon, onPress, color: colorProp, side = 'right', label }) {
  const Colors = useColors();
  const color = colorProp ?? Colors.primary;
  // Inline (header) buttons use the small size; corner buttons stay regular.
  const inline = side === 'inline';
  const Fab = inline ? SmallFloatingActionButton : FloatingActionButton;

  return (
    <View style={inline ? null : [floatingStyles.base, floatingStyles[side]]}>
      <Host matchContents>
        <Fab onClick={onPress} containerColor={color}>
          <Fab.Icon>
            <Icon source={ICONS[icon]} size={inline ? 20 : 24} tint={Colors.white} contentDescription={label} />
          </Fab.Icon>
        </Fab>
      </Host>
    </View>
  );
}
