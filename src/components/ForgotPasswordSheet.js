import React, { useState } from 'react';
import { Animated, Text } from 'react-native';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { sendPasswordResetEmail } from 'firebase/auth';
import { FIREBASE_AUTH as auth } from '../../firebaseConfig';
import { FontFamily, FontSize, Spacing, themed } from '../theme/theme';
import { useShake } from '../animations';
import AppButton from './AppButton';
import InputField from './InputField';

/**
 * ForgotPasswordSheet — emails a password reset link.
 * `email` is shared with the login form, so what was typed there is already filled in.
 */
export default function ForgotPasswordSheet({ visible, email, onChangeEmail, onClose, onSent }) {
  const styles = useStyles();
  // Shown inside the sheet: a screen's Toast would be hidden behind it.
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const shaker = useShake();

  const fail = (message) => {
    shaker.shake('email');
    setError(message);
  };

  const close = () => {
    setError('');
    onClose();
  };

  const sendReset = async () => {
    if (!email.trim()) return fail('Please enter your email.');

    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      close();
      onSent();
    } catch (e) {
      fail(e.code === 'auth/user-not-found' ? 'No account with that email.' : e.message);
    }
    setLoading(false);
  };

  return (
    <BottomSheet index={visible ? 0 : -1} enableDynamicSizing enablePanDownToClose onClose={close}>
      <BottomSheetView style={styles.sheet}>
        <Text style={styles.title}>Forgot your password?</Text>

        <Animated.View style={shaker.style('email')}>
          <InputField
            label="Email"
            placeholder="Contact@gmail.com"
            value={email}
            onChangeText={onChangeEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        </Animated.View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <AppButton label="Send Reset Link" onPress={sendReset} variant="filled" loading={loading} />
      </BottomSheetView>
    </BottomSheet>
  );
}

const useStyles = themed((Colors) => ({
  sheet: {
    padding: Spacing.lg,
  },

  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },

  error: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.error,
    marginBottom: Spacing.md,
  },
}));
