import React from 'react';
import { Platform } from 'react-native';
import { Host, Button, Image } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, buttonBorderShape, frame, tint } from '@expo/ui/swift-ui/modifiers';
import { Radius, useColors } from '../theme/theme';

const BUTTON_STYLE = parseInt(Platform.Version, 10) >= 26 ? 'glassProminent' : 'borderedProminent';

/** FilterButton — native button beside the search bar. Android uses FilterButton.android.js. */
export default function FilterButton({ onPress }) {
  const Colors = useColors();
  return (
    <Host matchContents>
      <Button
        onPress={onPress}
        modifiers={[
          buttonStyle(BUTTON_STYLE),
          buttonBorderShape('roundedRectangle', Radius.md),
          tint(Colors.primary),
          accessibilityLabel('Filter'),
        ]}
      >
        <Image
          systemName="slider.horizontal.3"
          size={20}
          color={Colors.white}
          modifiers={[frame({ width: 24, height: 34 })]}
        />
      </Button>
    </Host>
  );
}
