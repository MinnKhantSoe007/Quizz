import React from 'react';
import { View } from 'react-native';
import { Host, Stepper } from '@expo/ui/swift-ui';
import { font, foregroundStyle } from '@expo/ui/swift-ui/modifiers';
import { FontSize, Spacing, themed, useColors } from '../theme/theme';

// SwiftUI needs the PostScript name, not the expo-font alias in resource/fonts.js.
const LABEL_FONT = 'PlayfairDisplay-Regular';

/** StepperField — label and value left, native SwiftUI stepper right. Android uses StepperField.android.js. */
export default function StepperField({ label, value, onChange, min = 1, max = 100, valueText = value }) {
  const styles = useStyles();
  const Colors = useColors();
  return (
    <View style={styles.row}>
      {/* SwiftUI draws the label too, so it lines up with the buttons. */}
      <Host matchContents={{ vertical: true }} ignoreSafeArea="all">
        {/* A saved value above `max` stays reachable instead of being clamped. */}
        <Stepper
          label={`${label} ${valueText}`}
          value={value}
          min={min}
          max={Math.max(max, value)}
          onValueChange={onChange}
          modifiers={[font({ family: LABEL_FONT, size: FontSize.md }), foregroundStyle(Colors.textPrimary)]}
        />
      </Host>
    </View>
  );
}

const useStyles = themed(() => ({
  row: {
    justifyContent: 'center',
    marginBottom: Spacing.md,
    minHeight: 44,
  },
}));
