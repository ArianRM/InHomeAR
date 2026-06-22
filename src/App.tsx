import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
// @ts-ignore - SafeAreaProvider and SafeAreaView have implicit any
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider } from "./app/providers/AuthProvider";
import { ProjectProvider } from "./app/providers/ProjectProvider";
import { ThemeProvider, useThemeContext } from "./app/providers/ThemeProvider";
import { AppNavigator } from "./app/navigation/AppNavigator";

function AppContent() {
  const { colors, mode } = useThemeContext();

  const navigationTheme = {
    ...(mode === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.success,
    },
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top", "left", "right"]}
    >
      <AuthProvider>
        <ProjectProvider>
          <NavigationContainer theme={navigationTheme}>
            <StatusBar style={mode === "dark" ? "light" : "dark"} />
            <AppNavigator />
          </NavigationContainer>
        </ProjectProvider>
      </AuthProvider>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
