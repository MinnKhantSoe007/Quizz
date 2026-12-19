import React, { useEffect, useState } from 'react';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { Host, DatePicker } from '@expo/ui/swift-ui';
import { datePickerStyle, tint } from '@expo/ui/swift-ui/modifiers';
import { Spacing, themed, useColors } from '../theme/theme';
import AppButton from './AppButton';

/**
 * DateTimePickerModal — a bottom sheet with the SwiftUI calendar and time. Swipe down to cancel.
 * Android uses DateTimePickerModal.android.js.
 *
 * Props: open, date, onConfirm(date), onCancel().
 */
export default function DateTimePickerModal({ open, date, onConfirm, onCancel }) {
  const Colors = useColors();
  const styles = useStyles();
  const [draft, setDraft] = useState(date);

  // Only on opening: `date` is a new object on every render while no time is set.
  useEffect(() => {
    if (open) setDraft(date);
  }, [open]);

  return (
    <BottomSheet index={open ? 0 : -1} enableDynamicSizing enablePanDownToClose onClose={onCancel}>
      <BottomSheetView style={styles.sheet}>
        <Host matchContents={{ vertical: true }}>
          <DatePicker
            title="Date and time"
            selection={draft}
            displayedComponents={['date', 'hourAndMinute']}
            onDateChange={setDraft}
            modifiers={[datePickerStyle('graphical'), tint(Colors.primary)]}
          />
        </Host>
        <AppButton label="Confirm" onPress={() => onConfirm(draft)} variant="filled" />
      </BottomSheetView>
    </BottomSheet>
  );
}

const useStyles = themed(() => ({
  sheet: {
    padding: Spacing.lg,
  },
}));
