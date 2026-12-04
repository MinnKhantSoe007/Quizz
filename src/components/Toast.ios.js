import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Host, HStack, Image, Text } from '@expo/ui/swift-ui';
import { background, clipShape, font, foregroundStyle, frame, glassEffect, padding } from '@expo/ui/swift-ui/modifiers';
import { FontSize, Spacing, useColors } from '../theme/theme';

const HAS_GLASS = parseInt(Platform.Version, 10) >= 26;
// SwiftUI needs the PostScript name, not the expo-font alias in resource/fonts.js.
const FONT = 'PlayfairDisplay-Regular';
const ICONS = {
  success: { symbol: 'checkmark.circle.fill', color: 'success' },
  error: { symbol: 'exclamationmark.circle.fill', color: 'error' },
};
const HIDDEN_Y = -200; // clear of the screen's top edge, status bar included

/**
 * Toast (iOS) — a Liquid Glass capsule that springs down from the top. Android uses Toast.android.js.
 * Pair with the useToast hook, which owns the message + auto-dismiss timing.
 */
export default function Toast({ message }) {
  const Colors = useColors();
  const { top } = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(HIDDEN_Y));
  // Kept after `message` clears, so the capsule still has its text while sliding out.
  const [shown, setShown] = useState(null);
  if (message && message !== shown) setShown(message);

  useEffect(() => {
    if (message) AccessibilityInfo.announceForAccessibility(message.text);
    Animated.spring(y, { toValue: message ? 0 : HIDDEN_Y, friction: 9, tension: 70, useNativeDriver: true }).start();
  }, [message, y]);

  if (!shown) return null;
  const icon = ICONS[shown.type];

  return (
    // Moved, never faded: glass renders wrongly under a translucent parent.
    <Animated.View style={[styles.container, { top: top + Spacing.sm, transform: [{ translateY: y }] }]} pointerEvents="none">
      <Host matchContents={{ vertical: true }} ignoreSafeArea="all">
        <HStack
          spacing={10}
          modifiers={[
            padding({ horizontal: 18, vertical: 14 }),
            ...(HAS_GLASS
              ? [glassEffect({ glass: { variant: 'regular' }, shape: 'capsule' })]
              : [background(Colors.surface), clipShape('capsule')]),
            // After the background, so the capsule hugs its text and is centred in the full width.
            frame({ maxWidth: 10000 }),
          ]}
        >
          <Image systemName={icon.symbol} size={20} color={Colors[icon.color]} />
          <Text modifiers={[font({ family: FONT, size: FontSize.sm }), foregroundStyle(Colors.textPrimary)]}>{shown.text}</Text>
        </HStack>
      </Host>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 1,
  },
});
