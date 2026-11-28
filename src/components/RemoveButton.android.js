import React from 'react';
import { Host, IconButton, Icon } from '@expo/ui/jetpack-compose';
import { Colors } from '../theme/theme';

/** RemoveButton — Material 3 icon button for removing a row. iOS uses RemoveButton.ios.js. */
export default function RemoveButton({ onPress }) {
  return (
    <Host matchContents>
      <IconButton onClick={onPress}>
        <Icon
          source={require('../../assets/icons/delete.xml')}
          size={22}
          tint={Colors.error}
          contentDescription="Remove option"
        />
      </IconButton>
    </Host>
  );
}
