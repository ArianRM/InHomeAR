import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../../hooks/useAuth";
import { ROUTES } from "../../../app/navigation/routes";
import type { RootStackParamList } from "../../../app/navigation/AppNavigator";

export function SplashScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();

  const handleStart = () => {
    if (user) {
      navigation.navigate(ROUTES.MAIN_STACK);
    } else {
      navigation.navigate(ROUTES.AUTH_STACK);
    }
  };

  return (
    <View style={styles.container}>
      {/* Decorative circles */}
      <View style={styles.circleTop} />
      <View style={styles.circleBottom} />

      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>🏠</Text>
        </View>
        <Text style={styles.brand}>InHomeAR</Text>
        <Text style={styles.tagline}>
          Diseña tu hogar con{"\n"}realidad aumentada
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={handleStart}
          android_ripple={{ color: "rgba(99,102,241,0.15)" }}
          style={({ pressed }) => [
            styles.btn,
            { transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <Text style={styles.btnText}>Comenzar →</Text>
        </Pressable>
        <Text style={styles.footerHint}>
          Tu espacio. Tu visión. Tu AR.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#4F46E5",
    justifyContent: "space-between",
    paddingHorizontal: 28,
    paddingTop: 80,
    paddingBottom: 52,
    overflow: "hidden",
  },
  circleTop: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -80,
    right: -80,
  },
  circleBottom: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.04)",
    bottom: -40,
    left: -60,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  logoEmoji: {
    fontSize: 36,
  },
  brand: {
    fontSize: 42,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -1,
    marginBottom: 16,
  },
  tagline: {
    fontSize: 20,
    color: "rgba(255,255,255,0.75)",
    lineHeight: 30,
    fontWeight: "400",
  },
  footer: {
    gap: 16,
  },
  btn: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnText: {
    color: "#4F46E5",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  footerHint: {
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
    fontSize: 13,
    fontWeight: "500",
  },
});
