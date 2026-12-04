import React, { useState } from 'react';
import { TouchableOpacity, ScrollView, Animated,
  Text,
  View,
  Image
  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../../../firebaseConfig';
import { rememberRole } from '../../utils/session';
import { grantRole, hasRole, isWrongCode } from '../../utils/roles';
import { ImageResource } from '../../resource/imageResource';
import AppButton from '../../components/AppButton';
import BackButton from '../../components/BackButton';
import InputField from '../../components/InputField';
import Toast from '../../components/Toast';
import ForgotPasswordSheet from '../../components/ForgotPasswordSheet';
import { useToast } from '../../hooks/useToast';
import { FontFamily, FontSize } from '../../theme/theme';
import { DIMENSIONS } from '../../utils/constant';
import { useStyles } from './authStyle';
import { useEntrance, useShake } from '../../animations';
import { digitsOnly } from '../../utils/format';

export default function Auth({ navigation }) {
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureCode, setSecureCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const { toastMessage, showToast } = useToast();
  const shaker = useShake();
  // Parts: logo, title, form.
  const entrance = useEntrance(3);

  const login = async () => {
    if (!!secureCode && !!email && !!password) {
      setLoading(true);

      const signInQuizzer = async () => {
        const response = await signInWithEmailAndPassword(auth, email, password);

        if (!response.user.emailVerified) {
          await signOut(auth);
          showToast('Please verify your email address before logging in.');
          return;
        }

        if (!(await hasRole(response.user.uid, 'quizzer'))) {
          await signOut(auth);
          showToast('This is not a quizzer account.');
          return;
        }

        try {
          await grantRole(response.user.uid, 'quizzer', secureCode);
        } catch (error) {
          await signOut(auth);
          if (isWrongCode(error)) shaker.shake('code');
          showToast(isWrongCode(error) ? 'Incorrect secure code.' : error.message);
          return;
        }

        await rememberRole('quizzer');
        navigation.navigate('Question');
      };

      await signInQuizzer()
        .catch((error) => {
          console.log(error);
          if (error.code?.startsWith('auth/')) shaker.shake('email', 'password');
          showToast(error.message);
        })
        .finally(() => setLoading(false));
    } else {
      shaker.shake(...[!email && 'email', !password && 'password', !secureCode && 'code'].filter(Boolean));
      showToast('Please enter all fields correctly.');
    }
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
          <Text style={styles.title}>Log in to quizzer account</Text>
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
            />
          </Animated.View>

          <Animated.View style={shaker.style('code')}>
            <InputField
              label="Secure Code"
              placeholder="Enter secure code"
              value={secureCode}
              onChangeText={setSecureCode}
              filter={digitsOnly}
              secureTextEntry
              keyboardType="number-pad"
              // Stops iOS reading password + code as a signup form ("Use Strong Password").
              autoComplete="one-time-code"
            />
          </Animated.View>

          <TouchableOpacity onPress={() => setForgotVisible(true)} style={styles.forgotLink} disabled={loading}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <AppButton label="Log In" onPress={login} variant="filled" loading={loading} />

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or don't have account?</Text>
            <View style={styles.dividerLine} />
          </View>

          <AppButton
            label="Create Account"
            onPress={() => navigation.navigate('CreateAccount')}
            variant="outline"
            disabled={loading}
          />
        </Animated.View>
      </ScrollView>

      <ForgotPasswordSheet
        visible={forgotVisible}
        email={email}
        onChangeEmail={setEmail}
        onClose={() => setForgotVisible(false)}
        onSent={() => showToast('Reset link sent. Check your email.', 'success')}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
