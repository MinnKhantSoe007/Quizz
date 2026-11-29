import React, { useEffect, useState } from 'react';
import { Animated, Text } from 'react-native';
import { Shadow, FontFamily, FontSize, Radius, Spacing, themed } from '../theme/theme';

/**
 * Toast — lightweight, non-blocking message pill. Pair with the useToast
 * hook, which owns the message + auto-dismiss timing.
 *
 * ponytail: positioned a fixed distance from the screen bottom, doesn't
 * shift above an open keyboard. Add keyboard-aware offset if a form screen
 * needs to show a toast while a field is focused.
 */
export default function Toast({ message }) {
  const styles = useStyles();
  const [opacity] = useState(() => new Animated.Value(0));
  const [displayMessage, setDisplayMessage] = useState('');

  useEffect(() => {
    if (message) setDisplayMessage(message);

    Animated.timing(opacity, {
      toValue: message ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [message, opacity]);

  return (
    <Animated.View style={[styles.container, { opacity }]} pointerEvents="none">
      <Text style={styles.text}>{displayMessage}</Text>
    </Animated.View>
  );
}

const useStyles = themed((Colors) => ({
  container: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    bottom: Spacing.xxl,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadow.floating,
  },

  text: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
}));
