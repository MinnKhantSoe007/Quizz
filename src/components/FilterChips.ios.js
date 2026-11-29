import React from 'react';
import { Platform } from 'react-native';
import { Host, ScrollView, HStack, Button } from '@expo/ui/swift-ui';
import { buttonStyle, buttonBorderShape, tint } from '@expo/ui/swift-ui/modifiers';
import { Spacing, useColors } from '../theme/theme';

const HAS_GLASS = parseInt(Platform.Version, 10) >= 26;

/**
 * FilterChips — one-of-many filter in a horizontal row. Android uses FilterChips.android.js.
 * options: [{ label, value }].
 */
export default function FilterChips({ options, value, onSelect }) {
  const Colors = useColors();
  return (
    <Host style={{ height: 52, marginBottom: Spacing.sm }} ignoreSafeArea="all">
      <ScrollView axes="horizontal" showsIndicators={false}>
        <HStack spacing={8}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <Button
                key={option.value}
                label={option.label}
                onPress={() => onSelect(option.value)}
                modifiers={[
                  buttonStyle(
                    selected
                      ? HAS_GLASS ? 'glassProminent' : 'borderedProminent'
                      : HAS_GLASS ? 'glass' : 'bordered'
                  ),
                  buttonBorderShape('capsule'),
                  tint(Colors.primary),
                ]}
              />
            );
          })}
        </HStack>
      </ScrollView>
    </Host>
  );
}
