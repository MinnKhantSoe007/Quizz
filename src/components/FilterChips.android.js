import React from 'react';
import { View } from 'react-native';
import { Host, Row, FilterChip, Text } from '@expo/ui/jetpack-compose';
import { fillMaxWidth, horizontalScroll } from '@expo/ui/jetpack-compose/modifiers';
import { Spacing, useColors } from '../theme/theme';

/**
 * FilterChips — Material 3 filter chips in a horizontal row. iOS uses FilterChips.ios.js.
 * options: [{ label, value }].
 */
export default function FilterChips({ options, value, onSelect }) {
  const Colors = useColors();
  return (
    <View style={{ marginBottom: Spacing.sm }}>
      <Host matchContents={{ vertical: true }}>
        <Row horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth(), horizontalScroll()]}>
          {options.map((option) => (
            <FilterChip
              key={option.value}
              selected={option.value === value}
              onClick={() => onSelect(option.value)}
              colors={{ selectedContainerColor: Colors.primaryHighlight, selectedLabelColor: Colors.primary }}
            >
              <FilterChip.Label>
                <Text>{option.label}</Text>
              </FilterChip.Label>
            </FilterChip>
          ))}
        </Row>
      </Host>
    </View>
  );
}
