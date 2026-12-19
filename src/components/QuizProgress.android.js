import React from 'react';
import { View } from 'react-native';
import { Host, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { Spacing, useColors } from '../theme/theme';

/** QuizProgress — Material 3 linear progress bar. value: 0–1. iOS uses QuizProgress.ios.js. */
export default function QuizProgress({ value }) {
  const Colors = useColors();
  return (
    <View style={{ marginVertical: Spacing.sm }}>
      <Host matchContents={{ vertical: true }}>
        <LinearProgressIndicator
          progress={value}
          color={Colors.primary}
          trackColor={Colors.primaryHighlight}
          modifiers={[fillMaxWidth()]}
        />
      </Host>
    </View>
  );
}
