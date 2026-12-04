import { Animated, Easing, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { usePulse, useReduceMotion } from "../../animations";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged } from "firebase/auth";
import { useStyles } from "./style";
import { useEffect, useState } from "react";
import { FIREBASE_AUTH as auth } from "../../../firebaseConfig";
import { ImageResource } from "../../resource/imageResource";
import { forgetRole, recallRole } from "../../utils/session";
import { hasRole } from "../../utils/roles";
import { authenticateDevice } from "../../utils/localAuth";

// Firebase restores its persisted session asynchronously; the first callback is the restored user (or null).
const restoredUser = () =>
  new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });

// Timeline in milliseconds. One native-driven clock runs it, and every part is a curve over that clock.
const INTRO_MS = 1600;
const EXIT_MS = 450;
const TIMES = Array.from({ length: INTRO_MS / 20 + 1 }, (_, i) => i * 20);

const progress = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const spring = (x) => (x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(10 * x));

const squash = (t) => easeInOut(progress(t, 200, 450));
const pop = (t) => spring(progress(t, 450, 1300));

const WORDMARK = [..."Quiz Lab"];
const ACCENT_FROM = 5;

export default function Splash({ navigation }) {
  const styles = useStyles();
  const reduceMotion = useReduceMotion();
  const [clock] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [waiting] = useState(() => new Animated.Value(0));
  const [introDone, setIntroDone] = useState(false);
  const [screen, setScreen] = useState(null);

  useEffect(() => {
    const enter = async () => {
      const [role, user] = await Promise.all([recallRole(), restoredUser()]);
      if (!user || !role) return "Home";

      if (!(await hasRole(user.uid, role))) {
        await forgetRole();
        return "Home";
      }
      if (!(await authenticateDevice("Unlock to continue"))) return "Home";

      if (role === "player") {
        await AsyncStorage.setItem("studentName", user.displayName || "Player");
        await AsyncStorage.setItem("studentUid", user.uid);
        return "Category";
      }
      return "Question";
    };

    // Any failure (offline, cancelled prompt) falls back to Home; the stored session stays for next launch.
    enter()
      .catch(() => "Home")
      .then(setScreen);
  }, [])

  useEffect(() => {
    if (reduceMotion === null) return undefined;
    if (reduceMotion) clock.setValue(INTRO_MS);

    const intro = reduceMotion
      ? Animated.delay(900)
      : Animated.timing(clock, { toValue: INTRO_MS, duration: INTRO_MS, easing: Easing.linear, useNativeDriver: true });
    intro.start(({ finished }) => finished && setIntroDone(true));
    return () => intro.stop();
  }, [reduceMotion, clock]);

  // The dots only appear if the session is still being restored once the intro is over.
  useEffect(() => {
    if (!introDone || screen) return undefined;
    const fade = Animated.timing(waiting, { toValue: 1, duration: 250, delay: 150, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [introDone, screen, waiting]);

  useEffect(() => {
    if (!introDone || !screen) return undefined;
    const leave = Animated.timing(exit, {
      toValue: 1,
      duration: reduceMotion ? 0 : EXIT_MS,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    });
    leave.start(({ finished }) => {
      if (!finished) return;
      // fromSplash makes the navigator cross-fade instead of sliding in over an empty screen.
      const params = { fromSplash: true };
      navigation.reset({
        index: screen === "Home" ? 0 : 1,
        routes: screen === "Home" ? [{ name: "Home", params }] : [{ name: "Home" }, { name: screen, params }],
      });
    });
    return () => leave.stop();
  }, [introDone, screen, reduceMotion, exit, navigation]);

  const pulse = usePulse({ enabled: introDone && !screen && !reduceMotion, duration: 500 });

  const curve = (value) => clock.interpolate({ inputRange: TIMES, outputRange: TIMES.map(value) });
  const fadeOut = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.container, { alignSelf: "stretch", opacity: fadeOut }]}>
        {[0, 180].map((delay) => {
          const spread = (t) => progress(t, 500 + delay, 1350 + delay);
          return (
            <Animated.View
              key={delay}
              style={[
                styles.ring,
                {
                  opacity: curve((t) => (spread(t) > 0 ? 0.45 * (1 - spread(t)) : 0)),
                  transform: [{ scale: curve((t) => 1 + 2.2 * easeOut(spread(t))) }],
                },
              ]}
            />
          );
        })}

        <Animated.Image
          source={ImageResource.logo.splash_logo}
          fadeDuration={0}
          onLoad={() => SplashScreen.hide()}
          onError={() => SplashScreen.hide()}
          style={[
            styles.logo,
            {
              transform: [
                { translateY: curve((t) => -56 * easeInOut(progress(t, 850, 1450))) },
                { scale: curve((t) => 1 - 0.18 * squash(t) + 0.18 * pop(t)) },
                { scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) },
                {
                  rotate: clock.interpolate({
                    inputRange: TIMES,
                    outputRange: TIMES.map((t) => `${-12 * squash(t) * (1 - pop(t))}deg`),
                  }),
                },
              ],
            },
          ]}
        />

        <View style={styles.wordmark} accessible accessibilityLabel="Quiz Lab">
          {WORDMARK.map((letter, i) => {
            const rise = (t) => easeOut(progress(t, 1050 + i * 45, 1500 + i * 14));
            return (
              <Animated.Text
                key={i}
                style={[
                  styles.letter,
                  i >= ACCENT_FROM && styles.accent,
                  { opacity: curve(rise), transform: [{ translateY: curve((t) => 18 * (1 - rise(t))) }] },
                ]}
              >
                {letter}
              </Animated.Text>
            );
          })}
        </View>

        <Animated.View style={[styles.dots, { opacity: waiting }]}>
          {[0, 1, 2].map((i) => (
            <Animated.View
              key={i}
              style={[styles.dot, { opacity: i === 1 ? Animated.subtract(1.2, pulse) : pulse }]}
            />
          ))}
        </Animated.View>
      </Animated.View>
    </View>
  )
}
