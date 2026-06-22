import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Pressable,
} from "react-native";
// @ts-ignore
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  RouteProp,
  NavigationProp,
} from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import { ROUTES } from "../../../app/navigation/routes";
import { useProjects } from "../../hooks/useProjects";
import { useFurniture } from "../../hooks/useFurniture";
import {
  ARCameraWorkspace,
  ARCameraWorkspaceRef,
} from "../../components/ar/ARCameraWorkspace";
import { ARSelectorModal } from "../../components/ar/ARSelectorModal";
import { useTheme } from "../../hooks/useTheme";
import { Project } from "../../../domain/entities/Project";
import { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";

const MESA_THUMBNAIL = require("../../../../assets/furniture/mesa-thumbnail.jpg");
const LOCAL_THUMBNAILS: Record<string, any> = {
  furniture_mesa: MESA_THUMBNAIL,
};

type ARRouteProp = RouteProp<MainStackParamList, typeof ROUTES.AR_PROJECT_VIEWER>;
type ViewMode = "placement" | "ruler";

const STEP = 0.06; // metres per arrow tap

// ─── Directional pad ─────────────────────────────────────────────────────────
function DPad({ onNudge }: { onNudge: (dx: number, dz: number) => void }) {
  return (
    <View style={dpStyles.container}>
      {/* Up arrow */}
      <Pressable style={({ pressed }) => [dpStyles.btn, pressed && dpStyles.btnPressed]}
        onPress={() => onNudge(0, -STEP)}>
        <MaterialIcons name="arrow-upward" size={20} color="#fff" />
      </Pressable>

      {/* Middle row: left · center indicator · right */}
      <View style={dpStyles.row}>
        <Pressable style={({ pressed }) => [dpStyles.btn, pressed && dpStyles.btnPressed]}
          onPress={() => onNudge(-STEP, 0)}>
          <MaterialIcons name="arrow-back" size={20} color="#fff" />
        </Pressable>

        <View style={dpStyles.center}>
          <MaterialIcons name="open-with" size={16} color="rgba(255,255,255,0.45)" />
        </View>

        <Pressable style={({ pressed }) => [dpStyles.btn, pressed && dpStyles.btnPressed]}
          onPress={() => onNudge(STEP, 0)}>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>

      {/* Down arrow */}
      <Pressable style={({ pressed }) => [dpStyles.btn, pressed && dpStyles.btnPressed]}
        onPress={() => onNudge(0, STEP)}>
        <MaterialIcons name="arrow-downward" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

const dpStyles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.58)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  btnPressed: {
    backgroundColor: "rgba(99,102,241,0.75)",
  },
  center: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.32)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
});

export function ARProjectViewerScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route      = useRoute<ARRouteProp>();
  const { colors } = useTheme();
  const insets     = useSafeAreaInsets();
  const { projectId } = route.params as { projectId: string };

  const { getProjectById, getProjectFurniture, saveProjectFurniture } = useProjects();
  const { items: furnitureCatalog } = useFurniture();

  const workspaceRef = useRef<ARCameraWorkspaceRef>(null);

  const [project, setProject]                   = useState<Project | null>(null);
  const [furniture, setFurniture]               = useState<ProjectFurniture[]>([]);
  const [loading, setLoading]                   = useState(true);
  const [selectorVisible, setSelectorVisible]   = useState(false);
  const [viewMode, setViewMode]                 = useState<ViewMode>("placement");
  const [optionsVisible, setOptionsVisible]     = useState(false);
  // Catalog selection — which item from catalog is ready to be placed
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  // Scene selection — which already-placed model was tapped in AR
  const [selectedModelId, setSelectedModelId]   = useState<string | null>(null);

  const selectorItems = furnitureCatalog.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    image: LOCAL_THUMBNAILS[item.id] ?? (item.thumbnailUrl ? { uri: item.thumbnailUrl } : undefined),
    modelUrl: item.modelUrl,
  }));

  const selectedFurniture =
    selectorItems.find((it) => it.id === selectedFurnitureId) ?? null;

  const selectedModelName =
    furniture.find((f) => f.id === selectedModelId)?.furnitureName ?? "Modelo";

  useEffect(() => {
    async function load() {
      const [projectData, projectFurniture] = await Promise.all([
        getProjectById(projectId),
        getProjectFurniture(projectId),
      ]);
      setProject(projectData);
      setFurniture(projectFurniture);
      setLoading(false);
    }
    load();
  }, [projectId]);

  // Enrich placed furniture with modelUrls when catalog loads
  useEffect(() => {
    if (furnitureCatalog.length === 0) return;
    setFurniture((prev) =>
      prev.map((pf) => {
        if (pf.modelUrl) return pf;
        const cat = furnitureCatalog.find((c) => c.id === pf.furnitureId);
        return cat?.modelUrl ? { ...pf, modelUrl: cat.modelUrl } : pf;
      }),
    );
  }, [furnitureCatalog]);

  // ── Scene selection callback — stable so viroAppProps stays referentially equal ──
  const handleSelectItem = useCallback((id: string | null) => {
    setSelectedModelId((prev) => (prev === id ? null : id)); // tap same → deselect
  }, []);

  // ── Actions ───────────────────────────────────────────────────────────────────

  const handleNudge = useCallback((dx: number, dz: number) => {
    workspaceRef.current?.nudgeSelected(dx, dz);
  }, []);

  const handlePlace = () => {
    if (!selectedFurniture) {
      Alert.alert("Sin mueble", "Elige un mueble del catálogo primero.");
      return;
    }
    workspaceRef.current?.placeAtCrosshair();
  };

  const handleAddRulerPoint = () => {
    workspaceRef.current?.addPointAtCrosshair();
  };

  const handleDeleteSelectedModel = () => {
    if (!selectedModelId) return;
    setFurniture((prev) => prev.filter((f) => f.id !== selectedModelId));
    setSelectedModelId(null);
  };

  const handleSave = async (items: ProjectFurniture[]) => {
    try {
      await saveProjectFurniture(projectId, items);
      setFurniture(items);
    } catch {
      // retain local layout if save fails
    }
  };

  const takeScreenshot = async () => {
    setOptionsVisible(false);
    const uri = await workspaceRef.current?.takePhoto();
    if (uri) {
      Alert.alert("Captura guardada", `${uri.split("/").pop()}`);
    } else {
      Alert.alert("Error", "No se pudo capturar la escena.");
    }
  };

  const savePositions = async () => {
    setOptionsVisible(false);
    await workspaceRef.current?.saveLayout();
    Alert.alert("Guardado", "Posiciones guardadas correctamente.");
  };

  const clearMeasurements = () => {
    setOptionsVisible(false);
    workspaceRef.current?.clearPoints();
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  const isPlacement = viewMode === "placement";
  const isRuler     = viewMode === "ruler";

  return (
    <View style={styles.root}>
      {/* Full-screen AR camera + 3D scene */}
      <ARCameraWorkspace
        ref={workspaceRef}
        furniture={furniture}
        selectedFurniture={selectedFurniture}
        selectedItemId={selectedModelId}
        onSelectItem={handleSelectItem}
        viewMode={viewMode}
        onLayoutChange={setFurniture}
        onSaveLayout={handleSave}
      />

      {/* Floating UI — box-none lets taps pass through to AR scene */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">

        {/* ── Top bar ── */}
        <View
          style={[styles.topBar, { paddingTop: insets.top + 8 }]}
          pointerEvents="box-none"
        >
          <TouchableOpacity
            style={styles.floatBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <MaterialIcons name="arrow-back-ios" size={18} color="#fff" />
          </TouchableOpacity>

          {project && (
            <View style={styles.projectPill} pointerEvents="none">
              <Text style={styles.projectPillText} numberOfLines={1}>
                {project.name}
              </Text>
            </View>
          )}

          <View style={{ width: 44 }} />
        </View>

        {/* ── Mode toggle — segmented pill ── */}
        <View style={styles.modeToggleRow} pointerEvents="box-none">
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[styles.modeTab, isPlacement && styles.modeTabActive]}
              onPress={() => { setViewMode("placement"); setSelectedModelId(null); }}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="view-in-ar"
                size={14}
                color={isPlacement ? "#fff" : "rgba(255,255,255,0.55)"}
              />
              <Text style={[styles.modeTabText, isPlacement && styles.modeTabTextActive]}>
                Colocación
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeTab, isRuler && styles.modeTabActive]}
              onPress={() => { setViewMode("ruler"); setSelectedModelId(null); }}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="straighten"
                size={14}
                color={isRuler ? "#fff" : "rgba(255,255,255,0.55)"}
              />
              <Text style={[styles.modeTabText, isRuler && styles.modeTabTextActive]}>
                Regla
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Catalog selection badge ── */}
        {isPlacement && selectedFurniture && !selectedModelId && (
          <View style={styles.catalogBadge} pointerEvents="none">
            <MaterialIcons name="inventory-2" size={13} color="rgba(255,255,255,0.8)" />
            <Text style={styles.catalogBadgeText} numberOfLines={1}>
              {selectedFurniture.name}
            </Text>
          </View>
        )}

        {/* ── Selected model — context bar + directional pad ── */}
        {selectedModelId && isPlacement && (
          <View
            style={[styles.selectionPanel, { bottom: insets.bottom + 110 }]}
            pointerEvents="box-none"
          >
            {/* Name + delete row */}
            <View style={styles.selectionBarContent}>
              <View style={styles.selectionInfo}>
                <View style={styles.selectionDot} />
                <Text style={styles.selectionName} numberOfLines={1}>
                  {selectedModelName}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDeleteSelectedModel}
                activeOpacity={0.8}
              >
                <MaterialIcons name="delete" size={18} color="#fff" />
                <Text style={styles.deleteBtnText}>Eliminar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.selectionClose}
                onPress={() => setSelectedModelId(null)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="close" size={16} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>

            {/* Directional pad — nudges model in world-space X / Z */}
            <View style={styles.dpadRow}>
              <View style={styles.dpadHint} pointerEvents="none">
                <MaterialIcons name="drag-indicator" size={13} color="rgba(255,255,255,0.4)" />
                <Text style={styles.dpadHintText}>Arrastra el modelo o usa las flechas</Text>
              </View>
              <DPad onNudge={handleNudge} />
            </View>
          </View>
        )}

        {/* ── Bottom controls ── */}
        <View
          style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}
          pointerEvents="box-none"
        >
          {isPlacement ? (
            <>
              <TouchableOpacity
                style={[
                  styles.mainBtn,
                  { backgroundColor: selectedFurniture ? colors.primary : "rgba(0,0,0,0.45)" },
                ]}
                onPress={handlePlace}
                activeOpacity={selectedFurniture ? 0.85 : 1}
              >
                <MaterialIcons
                  name="add-location-alt"
                  size={28}
                  color={selectedFurniture ? "#fff" : "rgba(255,255,255,0.35)"}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.sideBtn, { backgroundColor: colors.primary }]}
                onPress={() => setSelectorVisible(true)}
                activeOpacity={0.85}
              >
                <MaterialIcons name="view-in-ar" size={24} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.sideBtn, optionsVisible && { backgroundColor: colors.primary }]}
                onPress={() => setOptionsVisible((o) => !o)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="more-horiz" size={24} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.mainBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddRulerPoint}
                activeOpacity={0.85}
              >
                <MaterialIcons name="add-location" size={28} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.sideBtn}
                onPress={() => workspaceRef.current?.clearPoints()}
                activeOpacity={0.8}
              >
                <MaterialIcons name="delete-outline" size={22} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.sideBtn, optionsVisible && { backgroundColor: colors.primary }]}
                onPress={() => setOptionsVisible((o) => !o)}
                activeOpacity={0.8}
              >
                <MaterialIcons name="more-horiz" size={24} color="#fff" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* ── Options popup ── */}
      {optionsVisible && (
        <View
          style={[
            styles.optionsPopup,
            {
              bottom: insets.bottom + 96,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity style={styles.optionRow} onPress={takeScreenshot}>
            <MaterialIcons name="photo-camera" size={18} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Captura de escena</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionRow} onPress={savePositions}>
            <MaterialIcons name="save-alt" size={18} color={colors.text} />
            <Text style={[styles.optionText, { color: colors.text }]}>Guardar posiciones</Text>
          </TouchableOpacity>
          {isRuler && (
            <TouchableOpacity style={styles.optionRow} onPress={clearMeasurements}>
              <MaterialIcons name="delete-outline" size={18} color={colors.error} />
              <Text style={[styles.optionText, { color: colors.error }]}>Limpiar mediciones</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ── Furniture selector ── */}
      <ARSelectorModal
        visible={selectorVisible}
        items={selectorItems}
        onClose={() => setSelectorVisible(false)}
        onSelect={(it) => {
          setSelectedFurnitureId(it.id);
          setSelectedModelId(null); // clear scene selection when picking from catalog
          setSelectorVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  loadingScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },

  topBar: {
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
  projectPill: {
    flex: 1,
    marginHorizontal: 10,
    backgroundColor: "rgba(0,0,0,0.42)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  projectPillText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: -0.2,
  },

  modeToggleRow: {
    alignItems: "center",
    marginTop: 10,
  },
  modeToggle: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.50)",
    borderRadius: 999,
    padding: 3,
  },
  modeTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  modeTabActive:     { backgroundColor: "#6366f1" },
  modeTabText:       { color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: "600" },
  modeTabTextActive: { color: "#fff" },

  // Small badge below mode toggle showing which catalog item is selected
  catalogBadge: {
    marginTop: 8,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(15,15,15,0.62)",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 14,
    maxWidth: "65%",
  },
  catalogBadgeText: {
    color: "rgba(255,255,255,0.85)",
    fontWeight: "600",
    fontSize: 12,
  },

  // Context panel: name row + dpad, appears when a model is tapped in placement mode
  selectionPanel: {
    position: "absolute",
    left: 20,
    right: 20,
    gap: 8,
  },
  selectionBarContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10,10,10,0.82)",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.4)",
  },
  selectionInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6366f1",
  },
  selectionName: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  deleteBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  selectionClose: {
    padding: 4,
  },
  // Dpad row: hint text left, dpad right
  dpadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  dpadHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  dpadHintText: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 11,
    fontWeight: "500",
    flexShrink: 1,
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  mainBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },
  sideBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.52)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },

  optionsPopup: {
    position: "absolute",
    right: 24,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
    minWidth: 215,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 100,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  optionText: { fontSize: 14, fontWeight: "600" },
});
