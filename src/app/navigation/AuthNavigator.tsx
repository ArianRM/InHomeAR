import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LoginScreen } from "../../presentation/screens/auth/LoginScreen";
import { RegisterScreen } from "../../presentation/screens/auth/RegisterScreen";
import { ROUTES } from "./routes";

export type AuthStackParamList = {
  [ROUTES.LOGIN]: undefined;
  [ROUTES.REGISTER]: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
      <Stack.Screen name={ROUTES.REGISTER} component={RegisterScreen} />
    </Stack.Navigator>
  );
}
