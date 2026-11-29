import React from 'react';
import { View } from 'react-native';
import { Host, FloatingActionButton, SmallFloatingActionButton, Icon } from '@expo/ui/jetpack-compose';
import { useColors } from '../theme/theme';
import { floatingStyles } from './floatingStyles';

const ICONS = {
  add: require('../../assets/icons/add.xml'),
  ranking: require('../../assets/icons/bar_chart.xml'),
  delete: require('../../assets/icons/delete.xml'),
};

/**
 * FloatingButton — Material 3 floating action button, pinned to a bottom corner or placed inline.
 * Props: icon ('add' | 'ranking' | 'delete'), onPress, color, side ('left' | 'right' | 'inline').
 */
export default function FloatingButton({ icon, onPress, color: colorProp, side = 'right' }) {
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
            <Icon source={ICONS[icon]} size={inline ? 20 : 24} tint={Colors.white} />
          </Fab.Icon>
        </Fab>
      </Host>
    </View>
  );
}
