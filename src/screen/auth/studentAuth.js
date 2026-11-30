import React, { useState } from 'react';
import { ScrollView, Animated,
  Text,
  View,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { FIREBASE_AUTH as auth } from '../../../firebaseConfig';
import { hasRole } from '../../utils/roles';
import { ImageResource } from '../../resource/imageResource';
import AppButton from '../../components/AppButton';
import BackButton from '../../components/BackButton';
import InputField from '../../components/InputField';
import Toast from '../../components/Toast';
import ForgotPasswordSheet from '../../components/ForgotPasswordSheet';
import { useToast } from '../../hooks/useToast';
import { forgetRole, rememberRole } from '../../utils/session';
import { useStyles } from './studentAuthStyle';
import { useEntrance, useShake } from '../../animations';

export default function StudentAuth({ navigation }) {
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const { toastMessage, showToast } = useToast();
  const shaker = useShake();
  // Parts: logo, title, form, other ways in.
  const entrance = useEntrance(4);

  const guestLogin = async () => {
    await AsyncStorage.setItem('studentName', 'guest');
    await AsyncStorage.setItem('studentUid', 'guest');
    await forgetRole();
    navigation.navigate('Category');
  };

  const login = async () => {
    if (!email.trim() || !password) {
      shaker.shake(...[!email.trim() && 'email', !password && 'password'].filter(Boolean));
      return showToast('Email or Password cannot be empty');
    }

    setLoading(true);
    const signInPlayer = async () => {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);

      if (!user.emailVerified) {
        await signOut(auth);
        return showToast('Please verify your email address before logging in.');
      }

      if (!(await hasRole(user.uid, 'player'))) {
        await signOut(auth);
        return showToast('This is not a player account.');
      }

      await AsyncStorage.setItem('studentName', user.displayName || 'Player');
      await AsyncStorage.setItem('studentUid', user.uid);
      await rememberRole('player');
      navigation.navigate('Category');
    };

    await signInPlayer()
      .catch((error) => {
        shaker.shake('email', 'password');
        showToast('Email or Password is incorrect');
      })
      .finally(() => setLoading(false));
  };

  return (
    <SafeAreaView style={styles.container}>
      <BackButton disabled={loading} fallbackRoute="Home" />

      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={entrance.zoom(0)}>
          <View style={styles.logoWrapper}>
            <Image
              source={ImageResource.logo.icon_logo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        <Animated.View style={entrance.slideUp(1)}>
          <Text style={styles.title}>Log In to player account</Text>
        </Animated.View>

        <Animated.View style={entrance.slideUp(2)}>
          <Animated.View style={shaker.style('email')}>
            <InputField
              label="Email"
              placeholder="Contact@gmail.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </Animated.View>

          <Animated.View style={shaker.style('password')}>
            <InputField
              label="Password"
              placeholder="*****************"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
            />
          </Animated.View>

          <TouchableOpacity
            onPress={() => setForgotVisible(true)}
            style={styles.forgotLink}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <AppButton label="Log In" onPress={login} variant="filled" style={styles.actionButton} loading={loading} />
        </Animated.View>

        <Animated.View style={entrance.slideUp(3)}>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or don't have account?</Text>
            <View style={styles.dividerLine} />
          </View>

          <AppButton
            label="Create Account"
            onPress={() => navigation.navigate('CreateAccount', { role: 'player' })}
            variant="outline"
            style={[styles.actionButton, { marginBottom: 20 }]}
            disabled={loading}
          />

          <AppButton
            label="Play as a Guest"
            onPress={guestLogin}
            variant="outline"
            style={styles.actionButton}
            disabled={loading}
          />
        </Animated.View>
      </ScrollView>

      <ForgotPasswordSheet
        visible={forgotVisible}
        email={email}
        onChangeEmail={setEmail}
        onClose={() => setForgotVisible(false)}
        onSent={() => showToast('Reset link sent. Check your email.')}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
