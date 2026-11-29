import React from 'react';
import { Host, SmallFloatingActionButton, Icon } from '@expo/ui/jetpack-compose';
import { size } from '@expo/ui/jetpack-compose/modifiers';
import { useColors } from '../theme/theme';

/**
 * FilterButton — Material 3 button beside the search bar. iOS uses FilterButton.ios.js.
 * Uses the small FAB for its built-in 12dp corners: FilledIconButton with a custom shape drew invisibly.
 */
export default function FilterButton({ onPress }) {
  const Colors = useColors();
  return (
    <Host matchContents>
      <SmallFloatingActionButton onClick={onPress} containerColor={Colors.primary} modifiers={[size(48, 48)]}>
        <SmallFloatingActionButton.Icon>
          <Icon
            source={require('../../assets/icons/tune.xml')}
            size={22}
            tint={Colors.white}
            contentDescription="Filter"
          />
        </SmallFloatingActionButton.Icon>
      </SmallFloatingActionButton>
    </Host>
  );
}
