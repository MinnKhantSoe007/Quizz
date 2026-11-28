import React from 'react';
import { Platform } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, buttonBorderShape, frame } from '@expo/ui/swift-ui/modifiers';
import { Colors } from '../theme/theme';

const BUTTON_STYLE = parseInt(Platform.Version, 10) >= 26 ? 'glass' : 'bordered';

/** RemoveButton — small native trash button for removing a row. Android uses RemoveButton.android.js. */
export default function RemoveButton({ onPress }) {
  return (
    <Host matchContents>
      <Button
        onPress={onPress}
        modifiers={[buttonStyle(BUTTON_STYLE), buttonBorderShape('circle'), accessibilityLabel('Remove option')]}
      >
        <Image systemName="trash" size={17} color={Colors.error} modifiers={[frame({ width: 22, height: 26 })]} />
      </Button>
    </Host>
  );
}
