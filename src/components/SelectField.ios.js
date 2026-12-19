import React from 'react';
import { View, Text } from 'react-native';
import { Host, Picker, Text as NativeText } from '@expo/ui/swift-ui';
import { pickerStyle, tag, tint, frame, disabled as disabledModifier } from '@expo/ui/swift-ui/modifiers';
import { FontFamily, FontSize, Spacing, themed, useColors } from '../theme/theme';

/**
 * SelectField — one compact row: label left, borderless SwiftUI menu picker right. Android uses SelectField.android.js.
 * items: [{ label, value }]. `placeholder` adds an empty first item.
 */
export default function SelectField({ label, value, onChange, items, placeholder, disabled = false, style }) {
  const Colors = useColors();
  const styles = useStyles();
  const options = placeholder ? [{ label: placeholder, value: '' }, ...items] : items;

  return (
    <View style={[styles.row, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {/* Fixed height keeps the picker vertically centred against the label. */}
      <Host style={styles.host} ignoreSafeArea="all">
        <Picker
          selection={value}
          onSelectionChange={onChange}
          modifiers={[
            pickerStyle('menu'),
            tint(Colors.primary),
            frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'trailing' }),
            disabledModifier(disabled),
          ]}
        >
          {options.map((item) => (
            <NativeText key={item.value} modifiers={[tag(item.value)]}>
              {item.label}
            </NativeText>
          ))}
        </Picker>
      </Host>
    </View>
  );
}

const useStyles = themed((Colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  host: {
    flex: 1,
    height: 44,
  },
}));
