import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, PixelRatio } from "react-native";
import {
  ViroARScene,
  ViroAmbientLight,
  ViroDirectionalLight,
  ViroNode,
  Viro3DObject,
  ViroPolyline,
  ViroSphere,
  ViroText,
  ViroBox,
  ViroMaterials,
} from "@reactvision/react-viro";
import type { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";

// performARHitTestWithPoint takes PHYSICAL pixel coordinates (not logical dp).
const { width: SCREEN_W_DP, height: SCREEN_H_DP } = Dimensions.get("window");
const PX_RATIO = PixelRatio.get();
const CENTER_X = (SCREEN_W_DP / 2) * PX_RATIO;
const CENTER_Y = (SCREEN_H_DP / 2) * PX_RATIO;

ViroMaterials.createMaterials({
  rulerDot:     { diffuseColor: "#f97316", lightingModel: "Constant" },
  rulerLine:    { diffuseColor: "#fbbf24", lightingModel: "Constant" },
  crosshairArm: { diffuseColor: "#ffffff", lightingModel: "Constant" },
  crosshairDot: { diffuseColor: "#818cf8", lightingModel: "Constant" },
  selectionRing:{ diffuseColor: "#6366f1", lightingModel: "Constant" },
});

const MESA_GLB_SOURCE = require("../../../../assets/furniture/mesa.glb");

const BASE_SCALE = 0.5;
const MIN_SCALE  = BASE_SCALE * 0.3;
const MAX_SCALE  = BASE_SCALE * 3.0;

const THROTTLE = { placement: 250, ruler: 500 };

// ─── Types ────────────────────────────────────────────────────────────────────
export type ViroWorldPoint = [number, number, number];

export type ARViroAppProps = {
  items: ProjectFurniture[];
  rulerPoints: ViroWorldPoint[];
  onSetSceneRef: (ref: any) => void;
  viewMode: "placement" | "ruler";
  onCrosshairUpdate: (pos: ViroWorldPoint | null) => void;
  onPlaneStatus: (detected: boolean) => void;
  onPositionChange: (id: string, pos: ViroWorldPoint) => void;
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
};

// ─── Per-item furniture node ──────────────────────────────────────────────────
function ARFurnitureNode({
  item,
  isSelected,
  onSelect,
  onPositionChange,
}: {
  item: ProjectFurniture;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onPositionChange: (id: string, pos: ViroWorldPoint) => void;
}) {
  const [pos, setPos]         = useState<ViroWorldPoint>([item.position.x, item.position.y, item.position.z]);
  const [rotationY, setRotationY] = useState<number>(item.rotation.y ?? 0);
  const [scale, setScale]         = useState<number>(item.scale?.x ?? BASE_SCALE);

  const isDragging           = useRef(false);
  const debounceRef          = useRef<any>(null);
  const onPositionChangeRef  = useRef(onPositionChange);
  useEffect(() => { onPositionChangeRef.current = onPositionChange; }, [onPositionChange]);

  // Sync position from parent when changed externally (nudge / undo),
  // but ignore updates that arrive while the user is actively dragging.
  useEffect(() => {
    if (isDragging.current) return;
    setPos([item.position.x, item.position.y, item.position.z]);
  }, [item.position.x, item.position.y, item.position.z]);

  const handleDrag = useCallback((dragToPos: number[]) => {
    const newPos = dragToPos as ViroWorldPoint;
    isDragging.current = true;
    setPos(newPos);
    // Notify parent after drag settles (300 ms silence = drag ended)
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      isDragging.current = false;
      onPositionChangeRef.current(item.id, newPos);
    }, 300);
  }, [item.id]);

  const handleRotate = useCallback((_s: number, f: number) => {
    setRotationY((p) => p - f);
  }, []);

  const handlePinch = useCallback((_s: number, f: number) => {
    setScale((p) => Math.min(Math.max(p * f, MIN_SCALE), MAX_SCALE));
  }, []);

  const handleClick = useCallback(() => onSelect(item.id), [item.id, onSelect]);

  return (
    <ViroNode
      position={pos}
      rotation={[0, rotationY, 0]}
      // Constrain drag to the horizontal plane where the model was placed
      dragType="FixedToPlane"
      dragPlane={{
        planePoint:  [0, item.position.y, 0],
        planeNormal: [0, 1, 0],
        maxDistance: 15,
      }}
      onDrag={handleDrag}
      onRotate={handleRotate}
      onPinch={handlePinch}
      onClick={handleClick}
    >
      {isSelected && (
        <ViroBox
          scale={[scale + 0.08, scale + 0.08, scale + 0.08]}
          opacity={0.22}
          materials={["selectionRing"]}
        />
      )}
      <Viro3DObject
        source={item.modelUrl ? { uri: item.modelUrl } : MESA_GLB_SOURCE}
        type="GLB"
        scale={[scale, scale, scale]}
        onError={(e: any) => console.warn("[ARViro] model error:", e)}
      />
    </ViroNode>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────
export function ARViroScene({ arSceneNavigator }: { arSceneNavigator: any }) {
  const sceneRef = useRef<any>(null);
  const {
    items,
    rulerPoints,
    onSetSceneRef,
    viewMode,
    onCrosshairUpdate,
    onPlaneStatus,
    onPositionChange,
    selectedItemId,
    onSelectItem,
  } = arSceneNavigator.viroAppProps as ARViroAppProps;

  const [crosshairPos, setCrosshairPos] = useState<ViroWorldPoint | null>(null);

  const onCrosshairUpdateRef = useRef(onCrosshairUpdate);
  const onPlaneStatusRef     = useRef(onPlaneStatus);
  const onPositionChangeRef  = useRef(onPositionChange);
  useEffect(() => { onCrosshairUpdateRef.current = onCrosshairUpdate; }, [onCrosshairUpdate]);
  useEffect(() => { onPlaneStatusRef.current     = onPlaneStatus;     }, [onPlaneStatus]);
  useEffect(() => { onPositionChangeRef.current  = onPositionChange;  }, [onPositionChange]);

  const captureRef = useCallback((ref: any) => {
    sceneRef.current = ref;
    if (ref) onSetSceneRef(ref);
  }, [onSetSceneRef]);

  useEffect(() => {
    const throttle = THROTTLE[viewMode] ?? 250;
    const id = setInterval(async () => {
      const scene = sceneRef.current;
      if (!scene) return;
      try {
        const results: any[] = await scene.performARHitTestWithPoint(CENTER_X, CENTER_Y);
        if (!results?.length) {
          setCrosshairPos(null);
          onCrosshairUpdateRef.current(null);
          onPlaneStatusRef.current(false);
          return;
        }
        const preferred =
          results.find((r) => r.type === "ExistingPlaneUsingExtent" || r.type === "ExistingPlaneUsingGeometry") ??
          results.find((r) => r.type === "EstimatedHorizontalPlane") ??
          results[0];
        const pos = preferred.transform.position as ViroWorldPoint;
        const confirmed =
          preferred.type === "ExistingPlaneUsingExtent" ||
          preferred.type === "ExistingPlaneUsingGeometry" ||
          preferred.type === "EstimatedHorizontalPlane";
        setCrosshairPos(pos);
        onCrosshairUpdateRef.current(pos);
        onPlaneStatusRef.current(confirmed);
      } catch {
        onPlaneStatusRef.current(false);
      }
    }, throttle);
    return () => clearInterval(id);
  }, [viewMode]);

  const rulerSegments = rulerPoints.slice(1).map((pt, i) => {
    const prev = rulerPoints[i];
    const dx = pt[0] - prev[0], dy = pt[1] - prev[1], dz = pt[2] - prev[2];
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const mid: ViroWorldPoint = [
      (prev[0] + pt[0]) / 2,
      (prev[1] + pt[1]) / 2 + 0.18,
      (prev[2] + pt[2]) / 2,
    ];
    return { points: [prev, pt] as ViroWorldPoint[], dist, mid };
  });

  const stableOnPositionChange = useCallback((id: string, pos: ViroWorldPoint) => {
    onPositionChangeRef.current(id, pos);
  }, []);

  return (
    <ViroARScene ref={captureRef}>
      <ViroAmbientLight color="#ffffff" intensity={150} />
      <ViroDirectionalLight color="#ffffff" direction={[-0.5, -1, -0.3]} intensity={200} />

      {/* Adaptive 3D crosshair — placement mode only */}
      {viewMode === "placement" && crosshairPos && (
        <ViroNode
          position={[crosshairPos[0], crosshairPos[1] + 0.001, crosshairPos[2]]}
          opacity={0.72}
        >
          <ViroBox scale={[0.3, 0.003, 0.007]} materials={["crosshairArm"]} />
          <ViroBox scale={[0.007, 0.003, 0.3]} materials={["crosshairArm"]} />
          <ViroBox scale={[0.024, 0.004, 0.024]} materials={["crosshairDot"]} />
        </ViroNode>
      )}

      {items.map((item) => (
        <ARFurnitureNode
          key={item.id}
          item={item}
          isSelected={selectedItemId === item.id}
          onSelect={onSelectItem}
          onPositionChange={stableOnPositionChange}
        />
      ))}

      {rulerPoints.map((pt, i) => (
        <ViroSphere
          key={`rp-${i}`}
          position={[pt[0], pt[1] + 0.002, pt[2]]}
          radius={0.045}
          materials={["rulerDot"]}
        />
      ))}

      {rulerSegments.map((seg, i) => (
        <ViroNode key={`rs-${i}`} position={[0, 0, 0]}>
          <ViroPolyline
            position={[0, 0, 0]}
            points={seg.points}
            thickness={0.012}
            materials={["rulerLine"]}
          />
          <ViroText
            text={`${seg.dist.toFixed(2)} m`}
            position={seg.mid}
            scale={[0.32, 0.32, 0.32]}
            style={{ fontFamily: "Arial", fontSize: 22, color: "#fbbf24", fontWeight: "700" }}
            transformBehaviors={["billboard"]}
          />
        </ViroNode>
      ))}
    </ViroARScene>
  );
}
