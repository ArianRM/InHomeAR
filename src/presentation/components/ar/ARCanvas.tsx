import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  PanResponder,
  GestureResponderEvent,
  Dimensions,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { generateId } from "../../../shared/utils/idGenerator";
import type { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";

type ARCanvasProps = {
  width?: number;
  height?: number;
  initialFurniture?: ProjectFurniture[];
  onSaveLayout?: (items: ProjectFurniture[]) => Promise<void> | void;
};

const { width: screenW } = Dimensions.get("window");

export function ARCanvas({
  width = screenW - 48,
  height = 360,
  initialFurniture = [],
  onSaveLayout,
}: ARCanvasProps) {
  const { colors } = useTheme();

  const [measureMode, setMeasureMode] = useState(false);
  const [points, setPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [furniture, setFurniture] =
    useState<ProjectFurniture[]>(initialFurniture);

  useEffect(() => {
    setFurniture(initialFurniture);
  }, [initialFurniture]);

  // simple scale: pixels per meter (default 100 px = 1m)
  const pixelsPerMeter = useRef(100);

  const addPoint = (x: number, y: number) => {
    setPoints((p) => [...p, { x, y }]);
  };

  const clearPoints = () => setPoints([]);

  const finishPolygon = () => {
    // close polygon and compute area
    if (points.length < 3) return 0;
    const areaPx = Math.abs(
      points.reduce((acc, cur, i) => {
        const next = points[(i + 1) % points.length];
        return acc + cur.x * next.y - next.x * cur.y;
      }, 0) / 2,
    );
    const areaM2 = areaPx / pixelsPerMeter.current ** 2 || 0;
    return areaM2;
  };

  const handleCanvasPress = (evt: GestureResponderEvent) => {
    const { locationX, locationY } = evt.nativeEvent;
    if (measureMode) addPoint(locationX, locationY);
  };

  // simple drag handling for furniture
  const makePanResponder = (id: string) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {},
      onPanResponderMove: (_e, gestureState) => {
        setFurniture((prev) =>
          prev.map((it) =>
            it.id === id
              ? {
                  ...it,
                  position: {
                    x: it.position.x + gestureState.dx,
                    y: it.position.y + gestureState.dy,
                    z: it.position.z,
                  },
                }
              : it,
          ),
        );
      },
      onPanResponderRelease: () => {},
    });

  const panResponders = useRef<Record<string, any>>({});
  furniture.forEach((it) => {
    if (!panResponders.current[it.id])
      panResponders.current[it.id] = makePanResponder(it.id);
  });

  const addFurniture = (name = "Sofá", category = "Sofá") => {
    const id = generateId("instance");
    const newItem: ProjectFurniture = {
      id,
      projectId: "",
      furnitureId: id,
      furnitureName: name,
      category,
      position: { x: width / 2, y: height / 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      isLocked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setFurniture((f) => [...f, newItem]);
  };

  const saveLayout = async () => {
    if (onSaveLayout) await onSaveLayout(furniture);
  };

  const area = useMemo(() => finishPolygon(), [points]);

  return (
    <View style={{ width, alignSelf: "center" }}>
      <View
        style={[
          styles.canvas,
          {
            width,
            height,
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
        onStartShouldSetResponder={() => true}
        onResponderRelease={handleCanvasPress}
      >
        {/* draw points */}
        {points.map((pt, i) => (
          <View
            key={`pt-${i}`}
            style={[
              styles.point,
              {
                left: pt.x - 6,
                top: pt.y - 6,
                backgroundColor: colors.primary,
              },
            ]}
          />
        ))}

        {/* draw lines between points */}
        {points.map((pt, i) => {
          const next = points[i + 1];
          if (!next) return null;
          const dx = next.x - pt.x;
          const dy = next.y - pt.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <View
              key={`ln-${i}`}
              style={[
                styles.line,
                {
                  left: pt.x,
                  top: pt.y,
                  width: length,
                  transform: [{ rotate: `${angle}deg` }],
                  backgroundColor: colors.primary,
                },
              ]}
            />
          );
        })}

        {/* furniture items as draggable boxes */}
        {furniture.map((it) => (
          <View
            key={it.id}
            {...(panResponders.current[it.id]?.panHandlers || {})}
            style={[
              styles.furniture,
              {
                left: it.position.x - 40,
                top: it.position.y - 30,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              {it.furnitureName}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.toolbar}>
        <TouchableOpacity
          style={[
            styles.toolButton,
            { backgroundColor: measureMode ? colors.primary : colors.surface },
          ]}
          onPress={() => setMeasureMode((s) => !s)}
        >
          <Text style={{ color: measureMode ? "#fff" : colors.text }}>
            Medir
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toolButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => addFurniture()}
        >
          <Text style={{ color: colors.text }}>Agregar mueble</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toolButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => clearPoints()}
        >
          <Text style={{ color: colors.text }}>Limpiar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toolButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => saveLayout()}
        >
          <Text style={{ color: colors.text }}>Guardar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoRow}>
        <Text style={{ color: colors.textSecondary }}>
          Puntos: {points.length}
        </Text>
        <Text style={{ color: colors.textSecondary }}>
          Área estimada: {area.toFixed(2)} m²
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginVertical: 12,
    height: 360,
  },
  point: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  line: {
    position: "absolute",
    height: 3,
    borderRadius: 2,
  },
  furniture: {
    position: "absolute",
    width: 80,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  toolButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
});
