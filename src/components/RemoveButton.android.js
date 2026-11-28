import React from 'react';
import { Host, FilledIconButton, Icon } from '@expo/ui/jetpack-compose';
import { Colors } from '../theme/theme';

/** RemoveButton — Material 3 filled icon button for removing a row. iOS uses RemoveButton.ios.js. */
export default function RemoveButton({ onPress }) {
  return (
    <Host matchContents>
      <FilledIconButton onClick={onPress} colors={{ containerColor: Colors.error, contentColor: Colors.white }}>
        <Icon
          source={require('../../assets/icons/delete.xml')}
          size={22}
          tint={Colors.white}
          contentDescription="Remove option"
        />
      </FilledIconButton>
    </Host>
  );
}
