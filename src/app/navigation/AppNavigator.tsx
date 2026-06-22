import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { useAuth } from "../../presentation/hooks/useAuth";
import { SplashScreen } from "../../presentation/screens/splash/SplashScreen";
import { AuthNavigator } from "./AuthNavigator";
import { MainNavigator } from "./MainNavigator";
import { ROUTES } from "./routes";

export type RootStackParamList = {
  [ROUTES.SPLASH]: undefined;
  [ROUTES.MAIN_STACK]: undefined;
  [ROUTES.AUTH_STACK]: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    // Splash placeholder side effects can be handled inside SplashScreen
  }, []);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.SPLASH} component={SplashScreen} />
      {user ? (
        <Stack.Screen name={ROUTES.MAIN_STACK} component={MainNavigator} />
      ) : (
        <Stack.Screen name={ROUTES.AUTH_STACK} component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}
