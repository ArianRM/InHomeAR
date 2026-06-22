import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import {
  ViroARScene,
  ViroARSceneNavigator,
  ViroARPlaneSelector,
  ViroNode,
  Viro3DObject,
  ViroAmbientLight,
  ViroDirectionalLight,
} from "@reactvision/react-viro";
import { ROUTES } from "../../../app/navigation/routes";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";
import { useTheme } from "../../hooks/useTheme";

type ARRoute = RouteProp<MainStackParamList, typeof ROUTES.AR_PLACEHOLDER>;

const BASE_SCALE = 0.5;
const MIN_SCALE  = BASE_SCALE * 0.3; // 0.15
const MAX_SCALE  = BASE_SCALE * 3.0; // 1.50

type SceneAppProps = {
  glbDownloadUrl: string;
  onModelReady: () => void;
};

// ─── AR Scene ──────────────────────────────────────────────────────────────────
// ViroARPlaneSelector (v2.55) requires anchor events to be forwarded from the
// parent ViroARScene via a ref. The component then renders tappable overlays
// on each detected plane; tapping one anchors children to that surface
// (world tracking) and fires onPlaneSelected.
function ARModelScene({ arSceneNavigator }: { arSceneNavigator: any }) {
  const { glbDownloadUrl, onModelReady } =
    arSceneNavigator.viroAppProps as SceneAppProps;

  const selectorRef = useRef<any>(null);
  const [rotationY, setRotationY] = useState(0);
  const [scale, setScale]         = useState(BASE_SCALE);

  const handleRotate = useCallback((_state: number, factor: number) => {
    setRotationY((prev) => prev - factor);
  }, []);

  const handlePinch = useCallback((_state: number, factor: number) => {
    setScale((prev) => Math.min(Math.max(prev * factor, MIN_SCALE), MAX_SCALE));
  }, []);

  // Props forwarded to native ViroARScene — typed as any because the public
  // TypeScript types omit onAnchorFound/Updated/Removed (only internal _on* shown).
  const anchorProps: any = {
    anchorDetectionTypes: ["PlanesHorizontal"],
    onAnchorFound:   (a: any) => selectorRef.current?.handleAnchorFound(a),
    onAnchorUpdated: (a: any) => selectorRef.current?.handleAnchorUpdated(a),
    onAnchorRemoved: (a: any) => a && selectorRef.current?.handleAnchorRemoved(a),
  };

  return (
    <ViroARScene {...anchorProps}>
      <ViroAmbientLight color="#ffffff" intensity={150} />
      <ViroDirectionalLight
        color="#ffffff"
        direction={[-0.5, -1, -0.3]}
        intensity={200}
      />

      <ViroARPlaneSelector
        ref={selectorRef}
        alignment="HorizontalUpward"
        minHeight={0.1}
        minWidth={0.1}
      >
        {/* position Y=0.5 places the model 50 cm above the tap point on the plane */}
        <ViroNode
          position={[0, 0.5, 0]}
          rotation={[0, rotationY, 0]}
          onRotate={handleRotate}
          onPinch={handlePinch}
        >
          <Viro3DObject
            source={{ uri: glbDownloadUrl }}
            type="GLB"
            scale={[scale, scale, scale]}
            onLoadEnd={onModelReady}
            onError={(e: any) => console.warn("[ARModel] load error:", e)}
          />
        </ViroNode>
      </ViroARPlaneSelector>
    </ViroARScene>
  );
}

// Cast to any: ViroARSceneNavigator type expects `() => Element` but the
// navigator passes arSceneNavigator as a prop to the scene at runtime.
const AR_SCENE = { scene: ARModelScene as any };

// ─── Screen ────────────────────────────────────────────────────────────────────
export function ARPlaceholderScreen() {
  const navigation = useNavigation();
  const route      = useRoute<ARRoute>();
  const { colors } = useTheme();

  const [modelLoaded, setModelLoaded] = useState(false);

  const params        = route.params as { glbDownloadUrl?: string; name?: string } | undefined;
  const glbDownloadUrl = params?.glbDownloadUrl ?? "";
  const name           = params?.name ?? "Modelo";

  const handleModelReady = useCallback(() => setModelLoaded(true), []);

  const viroAppProps = useMemo<SceneAppProps>(
    () => ({ glbDownloadUrl, onModelReady: handleModelReady }),
    [glbDownloadUrl, handleModelReady],
  );

  if (!glbDownloadUrl) {
    return (
      <View style={[styles.root, styles.center, { backgroundColor: colors.background }]}>
        <MaterialIcons name="error-outline" size={48} color={colors.error} />
        <Text style={[styles.errorText, { color: colors.text }]}>
          No se recibió un modelo para visualizar.
        </Text>
        <TouchableOpacity
          style={[styles.errorBtn, { backgroundColor: colors.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.errorBtnText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ViroARSceneNavigator
        style={StyleSheet.absoluteFill}
        initialScene={AR_SCENE}
        viroAppProps={viroAppProps}
        worldAlignment="Gravity"
      />

      {/* Loading overlay — disappears when Viro3DObject fires onLoadEnd */}
      {!modelLoaded && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loadingText}>Cargando {name}…</Text>
          <Text style={styles.loadingHint}>
            Apunta al suelo para detectar el plano
          </Text>
        </View>
      )}

      {/* Top bar */}
      <View style={styles.topBar} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.floatBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <MaterialIcons name="arrow-back-ios" size={18} color="#fff" />
        </TouchableOpacity>

        <View style={styles.titlePill} pointerEvents="none">
          <Text style={styles.titleText} numberOfLines={1}>{name}</Text>
        </View>

        <View style={{ width: 44 }} />
      </View>

      {modelLoaded && (
        <>
          <View style={styles.hintPill} pointerEvents="none">
            <Text style={styles.hintText}>
              Toca un plano para colocar el mueble
            </Text>
          </View>

          <View style={styles.gesturePill} pointerEvents="none">
            <Text style={styles.gestureText}>
              1 dedo: rotar  ·  2 dedos: escalar
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: "#000" },
  center: { justifyContent: "center", alignItems: "center", padding: 32, gap: 16 },

  errorText: { fontSize: 16, textAlign: "center", fontWeight: "500" },
  errorBtn:  { paddingVertical: 12, paddingHorizontal: 28, borderRadius: 14 },
  errorBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  loadingHint: { color: "rgba(255,255,255,0.65)", fontSize: 13 },

  topBar: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  floatBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.52)",
    alignItems: "center",
    justifyContent: "center",
  },
  titlePill: {
    flex: 1,
    marginHorizontal: 10,
    backgroundColor: "rgba(0,0,0,0.42)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  titleText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: -0.2,
  },

  hintPill: {
    position: "absolute",
    top: "14%",
    alignSelf: "center",
    backgroundColor: "rgba(20,20,20,0.72)",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  hintText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  gesturePill: {
    position: "absolute",
    bottom: 48,
    alignSelf: "center",
    backgroundColor: "rgba(20,20,20,0.55)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  gestureText: { color: "rgba(255,255,255,0.7)", fontSize: 12 },
});
