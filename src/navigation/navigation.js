import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { useColorScheme } from "react-native";
import { useColors } from "../theme/theme";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "../screen/home/home";
import Splash from "../screen/splash/splash";
import Level from "../screen/level/level";
import Question from "../screen/question/question";
import Category from "../screen/category/category";
import Auth from "../screen/auth/auth";
import QuizTest from "../screen/quizTest/quizTest";
import CreateAccount from "../screen/createAccount/createAccount";
import QuizCategory from "../screen/quizCategory/quizCategory";
import CreateQuiz from "../screen/createQuiz/createQuiz";
import UpdateAccount from "../screen/updateAccount/updateAccount";
import StudentAuth from "../screen/auth/studentAuth";
import UpdateStudentAccount from "../screen/updateAccount/updateStudentAccount";
import ForgotPassword from "../screen/auth/forgotPassword";
import History from "../screen/history/history";

const Stack = createNativeStackNavigator();

export default function NavigationStack() {
  const Colors = useColors();
  const isDark = useColorScheme() === "dark";
  const base = isDark ? DarkTheme : DefaultTheme;
  // Matches what shows behind screens during transitions.
  const theme = { ...base, colors: { ...base.colors, primary: Colors.primary, background: Colors.background } };

  return (

    <NavigationContainer theme={theme}>
      {/* iOS lets each screen own the status bar, so React Native's StatusBar is ignored there. */}
      <Stack.Navigator
        screenOptions={{ headerShown: false, statusBarStyle: isDark ? "light" : "dark" }}>
        <Stack.Screen name="Splash" component={Splash} />
        <Stack.Screen name="Home" component={Home} options={{gestureEnabled: false}} />
        <Stack.Screen name="QuizTest" component={QuizTest} options={{gestureEnabled: false}} />
        <Stack.Screen name="Level" component={Level} />
        <Stack.Screen name="Question" component={Question} options={{gestureEnabled: false}} />
        <Stack.Screen name="QuizCategory" component={QuizCategory} />
        <Stack.Screen name="Category" component={Category} options={{gestureEnabled: false}} />
        <Stack.Screen name="Auth" component={Auth} />
        <Stack.Screen name="CreateAccount" component={CreateAccount} />
        <Stack.Screen name="CreateQuiz" component={CreateQuiz} />
        <Stack.Screen name="UpdateAccount" component={UpdateAccount} />
        <Stack.Screen name="StudentAuth" component={StudentAuth} />
        <Stack.Screen name="UpdateStudentAccount" component={UpdateStudentAccount} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="History" component={History} />

      </Stack.Navigator>
    </NavigationContainer>
  )
}