import React, { useState } from 'react';
import { View, Text } from 'react-native';
import {
  Host,
  DropdownMenu,
  DropdownMenuItem,
  TextButton,
  Row,
  Icon,
  Text as NativeText,
} from '@expo/ui/jetpack-compose';
import { FontFamily, FontSize, Spacing, themed, useColors } from '../theme/theme';

/**
 * SelectField — one compact row: label left, borderless Material 3 dropdown menu right.
 * iOS uses SelectField.ios.js.
 * items: [{ label, value }]. `placeholder` adds an empty first item.
 */
export default function SelectField({ label, value, onChange, items, placeholder, disabled = false, style }) {
  const Colors = useColors();
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  const options = placeholder ? [{ label: placeholder, value: '' }, ...items] : items;
  const selected = options.find((item) => item.value === value);
  const color = disabled ? Colors.textPlaceholder : Colors.primary;

  return (
    <View style={[styles.row, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.menu}>
        <Host matchContents>
          <DropdownMenu expanded={expanded} onDismissRequest={() => setExpanded(false)}>
            <DropdownMenu.Trigger>
              <TextButton enabled={!disabled} onClick={() => setExpanded(true)}>
                <Row verticalAlignment="center">
                  <NativeText color={color} style={{ fontSize: FontSize.md }}>
                    {selected?.label ?? ''}
                  </NativeText>
                  <Icon source={require('../../assets/icons/unfold_more.xml')} size={20} tint={color} />
                </Row>
              </TextButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Items>
              {options.map((item) => (
                <DropdownMenuItem
                  key={item.value}
                  onClick={() => {
                    setExpanded(false);
                    onChange(item.value);
                  }}
                >
                  <DropdownMenuItem.Text>
                    <NativeText color={item.value === value ? Colors.primary : undefined}>{item.label}</NativeText>
                  </DropdownMenuItem.Text>
                </DropdownMenuItem>
              ))}
            </DropdownMenu.Items>
          </DropdownMenu>
        </Host>
      </View>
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
  menu: {
    marginLeft: 'auto',
  },
}));
