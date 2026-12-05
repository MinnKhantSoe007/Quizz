import React from 'react';
import { View, Text } from 'react-native';
import { Host, Stepper } from '@expo/ui/swift-ui';
import { fixedSize, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { FontFamily, FontSize, Spacing, themed } from '../theme/theme';

/** StepperField — label and value left, native SwiftUI stepper right. Android uses StepperField.android.js. */
export default function StepperField({ label, value, onChange, min = 1, max = 100, valueText = value }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label} {valueText}</Text>
      {/* Laid out below the screen's edge, it would otherwise be pushed out of line by the safe area. */}
      <Host matchContents ignoreSafeArea="all">
        {/* A saved value above `max` stays reachable instead of being clamped. */}
        <Stepper
          label={label}
          value={value}
          min={min}
          max={Math.max(max, value)}
          onValueChange={onChange}
          modifiers={[labelsHidden(), fixedSize()]}
        />
      </Host>
    </View>
  );
}

const useStyles = themed((Colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    minHeight: 44,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
}));
