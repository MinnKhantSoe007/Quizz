import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { Host, Snackbar, SnackbarHost } from '@expo/ui/jetpack-compose';
import { Spacing, useColors } from '../theme/theme';

/**
 * Toast (Android) — Material 3 snackbar. iOS uses Toast.ios.js.
 * Compose times and queues snackbars itself, so only a new message matters here.
 */
export default function Toast({ message }) {
  const Colors = useColors();
  const ref = useRef(null);

  useEffect(() => {
    if (message) ref.current?.showSnackbar({ message: message.text, duration: 'short' });
  }, [message]);

  return (
    <Host style={styles.host} matchContents={{ vertical: true }}>
      <SnackbarHost ref={ref}>
        <Snackbar
          containerColor={message?.type === 'success' ? Colors.success : Colors.error}
          // Black on both: white is hard to read on the green.
          contentColor={Colors.black}
        />
      </SnackbarHost>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: Spacing.sm,
    right: Spacing.sm,
    bottom: Spacing.xl,
  },
});
