import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import AppButton from './AppButton';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '../theme/theme';

/**
 * ConfirmDialog — the app's one popup card: confirmations, success messages and the quiz score.
 * With `onCancel` it asks a question (two buttons); without it, it just informs (one button).
 *
 * Props:
 *  visible       {bool}    – dialog visibility
 *  title         {string}  – heading (default: 'Are you sure?'); null hides it
 *  message       {string}  – supporting text
 *  children      {node}    – extra content, shown above the title
 *  confirmLabel  {string}  – main button text (default: 'OK')
 *  cancelLabel   {string}  – cancel button text (default: 'Cancel')
 *  destructive   {bool}    – colors the main button red
 *  loading       {bool}    – confirm is running: shows a spinner and blocks every button and dismissal
 *  onConfirm     {func}    – main button handler; also handles Android Back when there is no onCancel
 *  onCancel      {func}    – cancel handler, also used by Android Back
 */
export default function ConfirmDialog({
  visible,
  title = 'Are you sure?',
  message,
  children,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dismiss = onCancel ?? onConfirm;

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={loading ? undefined : dismiss}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {children}
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.actions}>
            <AppButton
              label={confirmLabel}
              onPress={onConfirm}
              loading={loading}
              color={destructive ? Colors.error : Colors.primary}
            />
            {onCancel ? (
              <AppButton label={cancelLabel} onPress={onCancel} variant="outline" disabled={loading} />
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },

  card: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },

  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },

  message: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  actions: {
    alignSelf: 'stretch', // AppButton fills the width it's given
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
});
