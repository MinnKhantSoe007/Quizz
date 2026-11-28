import React from 'react';
import { View } from 'react-native';
import { Host, FloatingActionButton, Icon } from '@expo/ui/jetpack-compose';
import { Colors } from '../theme/theme';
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
export default function FloatingButton({ icon, onPress, color = Colors.primary, side = 'right' }) {
  return (
    <View style={side === 'inline' ? null : [floatingStyles.base, floatingStyles[side]]}>
      <Host matchContents>
        <FloatingActionButton onClick={onPress} containerColor={color}>
          <FloatingActionButton.Icon>
            <Icon source={ICONS[icon]} size={24} tint={Colors.white} />
          </FloatingActionButton.Icon>
        </FloatingActionButton>
      </Host>
    </View>
  );
}
