import React from 'react';
import { Host, Column, ListItem, RadioButton, Text } from '@expo/ui/jetpack-compose';
import { selectable, selectableGroup } from '@expo/ui/jetpack-compose/modifiers';
import { useColors } from '../theme/theme';

/** SortOptions — Material 3 list rows with radio buttons. iOS uses SortOptions.ios.js. */
export default function SortOptions({ options, value, onSelect }) {
  const Colors = useColors();
  return (
    <Host matchContents={{ vertical: true }}>
      <Column modifiers={[selectableGroup()]}>
        {options.map((option) => (
          <ListItem
            key={option.value}
            colors={{ containerColor: 'transparent' }}
            modifiers={[selectable(option.value === value, () => onSelect(option.value), 'radioButton')]}
          >
            <ListItem.HeadlineContent>
              <Text>{option.label}</Text>
            </ListItem.HeadlineContent>
            <ListItem.TrailingContent>
              <RadioButton selected={option.value === value} colors={{ selectedColor: Colors.primary }} />
            </ListItem.TrailingContent>
          </ListItem>
        ))}
      </Column>
    </Host>
  );
}
