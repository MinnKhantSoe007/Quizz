import React from 'react';
import { View, Text } from 'react-native';
import { Host, FilledTonalIconButton, Text as NativeText } from '@expo/ui/jetpack-compose';
import { FontFamily, FontSize, Spacing, themed, useColors } from '../theme/theme';

/** StepperField — Compose has no stepper, so two Material 3 icon buttons. iOS uses StepperField.ios.js. */
export default function StepperField({ label, value, onChange, min = 1, max = 100, valueText = value }) {
  const Colors = useColors();
  const styles = useStyles();
  const button = (symbol, next, enabled) => (
    <Host matchContents>
      <FilledTonalIconButton
        onClick={() => onChange(next)}
        enabled={enabled}
        colors={{ containerColor: Colors.primaryHighlight, contentColor: Colors.primary }}
      >
        <NativeText style={{ fontSize: 22 }}>{symbol}</NativeText>
      </FilledTonalIconButton>
    </Host>
  );

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label} {valueText}</Text>
      <View style={styles.buttons}>
        {button('−', value - 1, value > min)}
        {button('+', value + 1, value < max)}
      </View>
    </View>
  );
}

const useStyles = themed((Colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
}));
