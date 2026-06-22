import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ViroARSceneNavigator } from "@reactvision/react-viro";
import { useCameraPermissions } from "expo-camera";
import { useTheme } from "../../hooks/useTheme";
import type { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";
import { ARViroScene, type ARViroAppProps, type ViroWorldPoint } from "./ARViroScene";

type FurnitureSelection = {
  id: string;
  name: string;
  category?: string;
  modelUrl?: string;
};

type ARCameraWorkspaceProps = {
  furniture?: ProjectFurniture[];
  selectedFurniture?: FurnitureSelection | null;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
  viewMode?: "placement" | "ruler";
  onSaveLayout?: (items: ProjectFurniture[]) => Promise<void> | void;
  onLayoutChange?: (items: ProjectFurniture[]) => void;
};

export type ARCameraWorkspaceRef = {
  takePhoto: () => Promise<string | null>;
  clearPoints: () => void;
  saveLayout: () => Promise<void>;
  placeAtCrosshair: () => void;
  addPointAtCrosshair: () => void;
  nudgeSelected: (dx: number, dz: number) => void;
};

const INITIAL_AR_SCENE = { scene: ARViroScene as any };

export const ARCameraWorkspace = forwardRef<
  ARCameraWorkspaceRef,
  ARCameraWorkspaceProps
>(function ARCameraWorkspace(
  {
    furniture = [],
    selectedFurniture = null,
    selectedItemId = null,
    onSelectItem,
    viewMode = "placement",
    onLayoutChange,
    onSaveLayout,
  },
  ref,
) {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [items, setItems]                 = useState<ProjectFurniture[]>(furniture);
  const [rulerPoints, setRulerPoints]     = useState<ViroWorldPoint[]>([]);
  const [planeDetected, setPlaneDetected] = useState(false);

  const navigatorRef     = useRef<any>(null);
  const viroSceneRef     = useRef<any>(null);
  const crosshairPosRef  = useRef<ViroWorldPoint | null>(null);
  const planeDetectedRef = useRef(false);
  const selectedItemIdRef = useRef(selectedItemId);
  selectedItemIdRef.current = selectedItemId;

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onLayoutChangeRef = useRef(onLayoutChange);
  onLayoutChangeRef.current = onLayoutChange;

  useEffect(() => { setItems(furniture); }, [furniture]);
  useEffect(() => { if (!permission) void requestPermission(); }, [permission]);

  // ── Place furniture at a world position ──────────────────────────────────────
  const placeFurnitureAt = useCallback((worldPos: ViroWorldPoint) => {
    if (!selectedFurniture) return;
    const newItem: ProjectFurniture = {
      id: `ar-${Date.now()}`,
      projectId: "",
      furnitureId: selectedFurniture.id,
      furnitureName: selectedFurniture.name,
      category: selectedFurniture.category || selectedFurniture.name,
      position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
      rotation: { x: 0, y: 0, z: 0 },
      scale:    { x: 1, y: 1, z: 1 },
      isLocked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      modelUrl: selectedFurniture.modelUrl,
    };
    const next = [...itemsRef.current, newItem];
    setItems(next);
    onLayoutChangeRef.current?.(next);
  }, [selectedFurniture]);

  // ── Callbacks passed to ARViroScene via viroAppProps ─────────────────────────
  const onCrosshairUpdate = useCallback((pos: ViroWorldPoint | null) => {
    crosshairPosRef.current = pos;
  }, []);

  const onPlaneStatus = useCallback((detected: boolean) => {
    if (detected === planeDetectedRef.current) return;
    planeDetectedRef.current = detected;
    setPlaneDetected(detected);
  }, []);

  const onPositionChange = useCallback((id: string, pos: ViroWorldPoint) => {
    setItems((prev) => {
      const next = prev.map((it) =>
        it.id === id
          ? { ...it, position: { x: pos[0], y: pos[1], z: pos[2] } }
          : it,
      );
      onLayoutChangeRef.current?.(next);
      return next;
    });
  }, []);

  const onSetSceneRef = useCallback((r: any) => { viroSceneRef.current = r; }, []);

  const stableOnSelectItem = useCallback((id: string | null) => {
    onSelectItem?.(id);
  }, [onSelectItem]);

  const viroAppProps = useMemo<ARViroAppProps>(
    () => ({
      items,
      rulerPoints,
      onSetSceneRef,
      viewMode,
      onCrosshairUpdate,
      onPlaneStatus,
      onPositionChange,
      selectedItemId,
      onSelectItem: stableOnSelectItem,
    }),
    [items, rulerPoints, onSetSceneRef, viewMode, onCrosshairUpdate, onPlaneStatus, onPositionChange, selectedItemId, stableOnSelectItem],
  );

  // ── Ruler distance summary ────────────────────────────────────────────────────
  const totalRulerDist = rulerPoints.slice(1).reduce((sum, pt, i) => {
    const prev = rulerPoints[i];
    const dx = pt[0] - prev[0], dy = pt[1] - prev[1], dz = pt[2] - prev[2];
    return sum + Math.sqrt(dx * dx + dy * dy + dz * dz);
  }, 0);

  // ── Imperative API ────────────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    takePhoto: async () => {
      const result = await navigatorRef.current?._takeScreenshot("ar-capture", false);
      return result?.url ?? null;
    },
    clearPoints:  () => setRulerPoints([]),
    saveLayout:   async () => { if (onSaveLayout) await onSaveLayout(items); },
    placeAtCrosshair: () => {
      const pos = crosshairPosRef.current;
      if (pos) placeFurnitureAt(pos);
    },
    addPointAtCrosshair: () => {
      const pos = crosshairPosRef.current;
      if (pos) setRulerPoints((prev) => [...prev, pos]);
    },
    nudgeSelected: (dx: number, dz: number) => {
      const id = selectedItemIdRef.current;
      if (!id) return;
      setItems((prev) => {
        const next = prev.map((it) =>
          it.id === id
            ? { ...it, position: { x: it.position.x + dx, y: it.position.y, z: it.position.z + dz } }
            : it,
        );
        onLayoutChangeRef.current?.(next);
        return next;
      });
    },
  }), [placeFurnitureAt, items, onSaveLayout]);

  // ── Permissions ───────────────────────────────────────────────────────────────
  if (!permission) return <View style={[styles.fill, { backgroundColor: "#000" }]} />;
  if (!permission.granted) {
    return (
      <View style={[styles.fill, styles.center, { backgroundColor: "#000" }]}>
        <Text style={styles.permTitle}>Acceso a la cámara</Text>
        <Text style={styles.permText}>Necesitamos permiso de cámara para abrir el modo AR.</Text>
        <TouchableOpacity style={[styles.permBtn, { backgroundColor: colors.primary }]} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Conceder permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const showSelectHint  = viewMode === "placement" && !selectedFurniture && items.length === 0 && !planeDetected;
  const showMeasureHint = viewMode === "ruler" && rulerPoints.length === 0;
  const rulerCount      = rulerPoints.length;

  return (
    <View style={styles.fill}>
      <ViroARSceneNavigator
        ref={navigatorRef}
        style={StyleSheet.absoluteFill}
        initialScene={INITIAL_AR_SCENE}
        viroAppProps={viroAppProps}
        worldAlignment="Gravity"
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">

        {/* 2D fixed crosshair — ruler mode only */}
        {viewMode === "ruler" && (
          <View style={styles.crosshair2D} pointerEvents="none">
            <View style={styles.c2dHLine} />
            <View style={styles.c2dVLine} />
            <View style={styles.c2dDot} />
          </View>
        )}

        {/* Plane detection status */}
        <View style={styles.planePill} pointerEvents="none">
          <View style={[styles.planeDot, { backgroundColor: planeDetected ? "#22c55e" : "#f97316" }]} />
          <Text style={styles.planePillText}>
            {planeDetected ? "Plano detectado" : "Mueve lentamente la cámara para detectar el plano"}
          </Text>
        </View>

        {showSelectHint && (
          <View style={styles.hintCard} pointerEvents="none">
            <Text style={styles.hintIcon}>🏠</Text>
            <Text style={styles.hintTitle}>Detectando entorno</Text>
            <Text style={styles.hintSub}>
              Apunta lentamente al suelo o paredes hasta que el indicador se vuelva verde.
            </Text>
          </View>
        )}

        {showMeasureHint && (
          <View style={styles.measurePill} pointerEvents="none">
            <Text style={styles.measurePillText}>📏  Apunta al suelo y presiona "Agregar punto"</Text>
          </View>
        )}

        {viewMode === "ruler" && rulerCount > 0 && (
          <View style={styles.rulerBadge} pointerEvents="none">
            <Text style={styles.rulerBadgeText}>
              {rulerCount} {rulerCount === 1 ? "punto" : "puntos"}
              {rulerCount > 1 ? `  •  ${totalRulerDist.toFixed(2)} m` : ""}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  fill:   { flex: 1 },
  center: { justifyContent: "center", alignItems: "center", padding: 32 },

  permTitle:   { color: "#fff", fontSize: 20, fontWeight: "700", marginBottom: 10, textAlign: "center" },
  permText:    { color: "rgba(255,255,255,0.72)", textAlign: "center", lineHeight: 22, marginBottom: 24 },
  permBtn:     { paddingVertical: 12, paddingHorizontal: 28, borderRadius: 14 },
  permBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  crosshair2D: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  c2dHLine: { position: "absolute", width: 32, height: 2, backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 1 },
  c2dVLine: { position: "absolute", width: 2, height: 32, backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 1 },
  c2dDot:   { position: "absolute", width: 6, height: 6, borderRadius: 3, backgroundColor: "#818cf8" },

  planePill: {
    position: "absolute",
    bottom: 130,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(10,10,10,0.62)",
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  planeDot:      { width: 7, height: 7, borderRadius: 4 },
  planePillText: { color: "rgba(255,255,255,0.88)", fontSize: 12, fontWeight: "600", maxWidth: 240 },

  hintCard: {
    position: "absolute",
    top: "30%",
    left: 36, right: 36,
    backgroundColor: "rgba(20,20,20,0.78)",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
  },
  hintIcon:  { fontSize: 40, marginBottom: 12 },
  hintTitle: { color: "#fff", fontSize: 18, fontWeight: "700", marginBottom: 8, textAlign: "center" },
  hintSub:   { color: "rgba(255,255,255,0.7)", fontSize: 13, textAlign: "center", lineHeight: 18 },

  measurePill: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    backgroundColor: "rgba(20,20,20,0.72)",
    borderRadius: 999,
    paddingVertical: 10, paddingHorizontal: 18,
  },
  measurePillText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  rulerBadge: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    backgroundColor: "rgba(99,102,241,0.75)",
    borderRadius: 999,
    paddingVertical: 8, paddingHorizontal: 16,
  },
  rulerBadgeText: { color: "#fff", fontWeight: "700", fontSize: 13 },
});
