import React from 'react';
import { Platform } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, buttonBorderShape, frame, tint } from '@expo/ui/swift-ui/modifiers';
import { useColors } from '../theme/theme';

const BUTTON_STYLE = parseInt(Platform.Version, 10) >= 26 ? 'glassProminent' : 'borderedProminent';

/** RemoveButton — small native trash button for removing a row. Android uses RemoveButton.android.js. */
export default function RemoveButton({ onPress, label = 'Remove option' }) {
  const Colors = useColors();
  return (
    <Host matchContents>
      <Button
        onPress={onPress}
        modifiers={[
          buttonStyle(BUTTON_STYLE),
          buttonBorderShape('circle'),
          tint(Colors.error),
          accessibilityLabel(label),
        ]}
      >
        <Image systemName="trash" size={17} color={Colors.white} modifiers={[frame({ width: 22, height: 26 })]} />
      </Button>
    </Host>
  );
}
