import { Image, Animated } from "react-native";
import { useEntrance } from "../../animations";
import Loader from "../../components/Loader";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { onAuthStateChanged } from "firebase/auth";
import { useStyles } from "./style";
import { useEffect } from "react";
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

// Long enough for the logo's entrance to be seen when the session restores instantly.
const MIN_SPLASH_MS = 900;

export default function Splash({ navigation }) {
  const styles = useStyles();
  // Parts: logo, then spinner.
  const entrance = useEntrance(2, { stagger: 250 });

  useEffect(() => {
    const shown = new Promise((resolve) => setTimeout(resolve, MIN_SPLASH_MS));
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
      .then(async (screen) => {
        await shown;
        return screen;
      })
      .then((screen) =>
        navigation.reset({
          index: screen === "Home" ? 0 : 1,
          routes: screen === "Home" ? [{ name: "Home" }] : [{ name: "Home" }, { name: screen }],
        })
      );
  }, [])

  return (
    <SafeAreaView style={styles.container}>

      <Animated.View style={[styles.img_container, entrance.zoom(0, 0.5)]}>
        <Image source={ImageResource.logo.splash_logo} style={styles.img} />
      </Animated.View>

      <Animated.View style={entrance.slideUp(1)}>
        <Loader size={60} style={styles.activity} />
      </Animated.View>

    </SafeAreaView>
  )
}
