import React from 'react';
import { Text, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { Colors, FontFamily, FontSize, Spacing } from '../theme/theme';
import AppButton from './AppButton';
import SortOptions from './SortOptions';

/**
 * SortSheet — shared "Sort By" bottom sheet used by question, category, and level screens.
 *
 * Props:
 *  visible   {bool}    – sheet visibility
 *  onClose   {func}    – backdrop / hardware-back dismiss handler
 *  title     {string}  – sheet heading (default: 'Sort By')
 *  options   {Array<{ label: string, value: any }>} – sort options (rows are native, see SortOptions)
 *  value     {any}     – currently active option's value, marked as selected
 *  onSelect  {func}    – called with the selected option's value
 *  onClear   {func}    – called when "Clear" is pressed
 */
export default function SortSheet({ visible, onClose, title = 'Sort By', options, value, onSelect, onClear }) {
  return (
    <BottomSheet
      index={visible ? 0 : -1}
      enableDynamicSizing
      enablePanDownToClose
      onClose={onClose}
    >
      <BottomSheetView style={styles.sheet}>
        <Text style={styles.title}>{title}</Text>

        <SortOptions options={options} value={value} onSelect={onSelect} />

        <AppButton label="Clear" onPress={onClear} variant="outline" style={styles.clearButton} />
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    padding: Spacing.lg,
  },

  title: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },

  clearButton: {
    width: '100%',
    marginTop: Spacing.md,
  },
});
