import React, { useState } from 'react';
import { Animated,
  View,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { FIREBASE_AUTH as auth } from '../../../firebaseConfig';
import AppButton from '../../components/AppButton';
import ScreenHeader from '../../components/ScreenHeader';
import InputField from '../../components/InputField';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { ImageResource } from '../../resource/imageResource';
import { useToast } from '../../hooks/useToast';
import { useStyles } from './updateStudentAccountStyle';
import { useShake } from '../../animations';

export default function UpdateStudentAccount({ navigation }) {
  const styles = useStyles();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updated, setUpdated] = useState(false);
  const { toastMessage, showToast } = useToast();
  const shaker = useShake();

  const updateAccount = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      shaker.shake(
        ...[!currentPassword && 'current', !newPassword && 'new', !confirmNewPassword && 'confirm'].filter(Boolean)
      );
      return showToast('Fields cannot be empty');
    }
    if (newPassword !== confirmNewPassword) {
      shaker.shake('new', 'confirm');
      return showToast('New passwords do not match');
    }

    setUpdating(true);
    try {
      const user = auth.currentUser;
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
      await updatePassword(user, newPassword);
      setUpdated(true);
    } catch (error) {
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') shaker.shake('current');
      showToast(
        error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password'
          ? 'Current password is incorrect'
          : error.message
      );
    }
    setUpdating(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Reset Password"
        disabled={updating}
        onPress={() => navigation.goBack()}
        style={styles.header}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoWrapper}>
          <Image source={ImageResource.logo.icon_logo} style={styles.logo} resizeMode="contain" />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <Animated.View style={shaker.style('current')}>
                <InputField
                  label="Current Password"
                  placeholder="*****************"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                  textContentType="password"
                />
              </Animated.View>

              <Animated.View style={shaker.style('new')}>
                <InputField
                  label="New Password"
                  placeholder="*****************"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                />
              </Animated.View>

              <Animated.View style={shaker.style('confirm')}>
                <InputField
                  label="Confirm New Password"
                  placeholder="*****************"
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                />
              </Animated.View>

              <AppButton
                label="Confirm"
                onPress={updateAccount}
                variant="filled"
                loading={updating}
                style={styles.actionButton}
              />
        </KeyboardAvoidingView>
      </ScrollView>

      <ConfirmDialog
        visible={updated}
        title="Success"
        message="Password updated"
        onConfirm={() => {
          setUpdated(false);
          navigation.goBack();
        }}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
