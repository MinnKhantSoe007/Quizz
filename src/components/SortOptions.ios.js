import React from 'react';
import { Host, Form, Picker, Text } from '@expo/ui/swift-ui';
import {
  pickerStyle,
  tag,
  tint,
  labelsHidden,
  scrollDisabled,
  scrollContentBackground,
} from '@expo/ui/swift-ui/modifiers';
import { Spacing, useColors } from '../theme/theme';

const ROW_HEIGHT = 57;
// A Form has no intrinsic height, so the Host needs one: its rows plus the top and bottom insets.
const FORM_INSETS = 48;
// Cancels the Form's own insets so rows line up with the sheet's title and Clear button.
const INSET_FIX = { marginHorizontal: -16, marginTop: -Spacing.xl };

/** SortOptions — native rows with a checkmark (SwiftUI inline picker). Android uses SortOptions.android.js. */
export default function SortOptions({ options, value, onSelect }) {
  const Colors = useColors();
  return (
    <Host style={[INSET_FIX, { height: options.length * ROW_HEIGHT + FORM_INSETS }]}>
      <Form modifiers={[scrollDisabled(), scrollContentBackground('hidden'), tint(Colors.primary)]}>
        <Picker
          selection={value}
          onSelectionChange={onSelect}
          modifiers={[pickerStyle('inline'), labelsHidden(), tint(Colors.primary)]}
        >
          {options.map((option) => (
            <Text key={option.value} modifiers={[tag(option.value)]}>
              {option.label}
            </Text>
          ))}
        </Picker>
      </Form>
    </Host>
  );
}
