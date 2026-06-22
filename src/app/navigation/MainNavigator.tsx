import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import { useTheme } from "../../presentation/hooks/useTheme";
import { HomeScreen } from "../../presentation/screens/home/HomeScreen";
import { ProjectsScreen } from "../../presentation/screens/projects/ProjectsScreen";
import { CreateProjectScreen } from "../../presentation/screens/projects/CreateProjectScreen";
import { EditProjectScreen } from "../../presentation/screens/projects/EditProjectScreen";
import { ProjectDetailScreen } from "../../presentation/screens/projects/ProjectDetailScreen";
import { FurnitureCatalogScreen } from "../../presentation/screens/catalog/FurnitureCatalogScreen";
import { ARProjectViewerScreen } from "../../presentation/screens/ar/ARProjectViewerScreen";
import { ARPlaceholderScreen } from "../../presentation/screens/ar/ARPlaceholderScreen";
import { ProfileScreen } from "../../presentation/screens/profile/ProfileScreen";
import { ROUTES } from "./routes";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<MainStackParamList>();

export type MainStackParamList = {
  [ROUTES.HOME]: undefined;
  [ROUTES.PROJECTS]: undefined;
  [ROUTES.CREATE_PROJECT]: undefined;
  [ROUTES.EDIT_PROJECT]: { projectId: string };
  [ROUTES.PROJECT_DETAIL]: { projectId: string };
  [ROUTES.FURNITURE_CATALOG]: undefined;
  [ROUTES.AR_PROJECT_VIEWER]: { projectId: string };
  [ROUTES.AR_PLACEHOLDER]: { glbDownloadUrl: string; name: string } | undefined;
  [ROUTES.PROFILE]: undefined;
  MainTabs: undefined;
};

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof MaterialIcons.glyphMap> = {
            [ROUTES.HOME]: "home",
            [ROUTES.PROJECTS]: "dashboard",
            [ROUTES.FURNITURE_CATALOG]: "weekend",
            [ROUTES.PROFILE]: "person",
          };
          const iconName = icons[route.name] || "circle";
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={ROUTES.HOME} component={HomeScreen} />
      <Tab.Screen name={ROUTES.PROJECTS} component={ProjectsScreen} />
      <Tab.Screen
        name={ROUTES.FURNITURE_CATALOG}
        component={FurnitureCatalogScreen}
        options={{ title: "Catálogo" }}
      />
      <Tab.Screen name={ROUTES.PROFILE} component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen
        name={ROUTES.CREATE_PROJECT}
        component={CreateProjectScreen}
      />
      <Stack.Screen name={ROUTES.EDIT_PROJECT} component={EditProjectScreen} />
      <Stack.Screen
        name={ROUTES.PROJECT_DETAIL}
        component={ProjectDetailScreen}
      />
      <Stack.Screen
        name={ROUTES.AR_PROJECT_VIEWER}
        component={ARProjectViewerScreen}
      />
      <Stack.Screen
        name={ROUTES.AR_PLACEHOLDER}
        component={ARPlaceholderScreen}
      />
    </Stack.Navigator>
  );
}
