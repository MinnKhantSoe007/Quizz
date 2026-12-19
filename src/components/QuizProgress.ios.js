import React from 'react';
import { Host, ProgressView } from '@expo/ui/swift-ui';
import { accessibilityLabel, progressViewStyle, tint } from '@expo/ui/swift-ui/modifiers';
import { Spacing, useColors } from '../theme/theme';

/** QuizProgress — native linear progress bar. value: 0–1. Android uses QuizProgress.android.js. */
export default function QuizProgress({ value }) {
  const Colors = useColors();
  return (
    <Host style={{ height: 8, marginVertical: Spacing.sm }} ignoreSafeArea="all">
      <ProgressView
        value={value}
        modifiers={[progressViewStyle('linear'), tint(Colors.primary), accessibilityLabel('Time remaining')]}
      />
    </Host>
  );
}
