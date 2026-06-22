import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { StyleSheet, PixelRatio, Image } from "react-native";
import { GLView } from "expo-gl";
import { Renderer } from "expo-three";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as FileSystem from "expo-file-system";
import type { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";

// ─── React Native / Three.js compatibility patches ───────────────────────────
;(function applyRNPatches() {
  const g = globalThis as any;
  if (g.Blob && !g.Blob.__rnPatched) {
    const Native: typeof Blob = g.Blob;
    function PatchedBlob(this: unknown, parts?: BlobPart[], opts?: BlobPropertyBag) {
      const hasBinary = (parts ?? []).some(
        (p) => p instanceof ArrayBuffer || ArrayBuffer.isView(p),
      );
      // @ts-ignore
      return new Native(hasBinary ? [""] : (parts ?? []), opts);
    }
    PatchedBlob.prototype = Native.prototype;
    (PatchedBlob as any).__rnPatched = true;
    g.Blob = PatchedBlob;
  }
  const GIF1x1 =
    "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  if (g.URL) {
    g.URL.createObjectURL = (_b: Blob) => GIF1x1;
    g.URL.revokeObjectURL = () => {};
  } else {
    g.URL = { createObjectURL: () => GIF1x1, revokeObjectURL: () => {} };
  }
})();
// ─────────────────────────────────────────────────────────────────────────────

const MESA_GLB_MODULE = require("../../../../assets/furniture/mesa.glb");
const PIXEL_RATIO = PixelRatio.get();

const FOV = 60;           // camera field of view (degrees) — approximates phone camera
const FLOOR_Y = -1.5;     // virtual floor: 1.5 m below camera origin
const MODEL_SIZE = 0.9;   // longest model axis scaled to 0.9 m in world space

const WOOD = new THREE.MeshLambertMaterial({ color: 0xa07850 });

// ─── Quaternion constant for portrait mode ────────────────────────────────────
// Rotates Three.js camera from landscape (default) → portrait orientation.
// Equiv. to -90° around X. Computed once, reused every frame.
const Q_PORTRAIT = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));

export type WorldPoint = { x: number; y: number; z: number };

export type AR3DSceneRef = {
  /** Normalized screen coords [0,1]. Returns world-space hit on virtual floor, or null. */
  hitTestAtNorm: (nx: number, ny: number) => WorldPoint | null;
};

type Props = {
  items: ProjectFurniture[];
  rulerPoints: WorldPoint[];
  /** Mutable ref updated ~60fps by DeviceMotion — no re-renders. */
  deviceRotationRef: React.RefObject<{ alpha: number; beta: number; gamma: number } | null>;
};

export const AR3DScene = forwardRef<AR3DSceneRef, Props>(function AR3DScene(
  { items, rulerPoints, deviceRotationRef },
  ref,
) {
  const cameraRef     = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef      = useRef<THREE.Scene | null>(null);
  const templateRef   = useRef<THREE.Group | null>(null);
  const placedRef     = useRef<Map<string, THREE.Group>>(new Map());
  const sphereGrpRef  = useRef<THREE.Group | null>(null);
  const lineGrpRef    = useRef<THREE.Group | null>(null);
  const gridMatRef    = useRef<THREE.LineBasicMaterial | null>(null);
  const animRef       = useRef(0);
  const tRef          = useRef(0);
  const itemsRef      = useRef(items);
  itemsRef.current    = items;

  // ── Imperative API ──────────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    hitTestAtNorm: (nx: number, ny: number) => {
      const camera = cameraRef.current;
      if (!camera) return null;

      // Apply current device rotation so the ray direction is correct
      const rot = deviceRotationRef.current;
      if (rot) {
        const a = rot.alpha * (Math.PI / 180);
        const b = rot.beta  * (Math.PI / 180);
        const g = rot.gamma * (Math.PI / 180);
        camera.quaternion.setFromEuler(new THREE.Euler(b, a, -g, "YXZ"));
        camera.quaternion.multiply(Q_PORTRAIT);
      }

      // NDC: x ∈ [-1, 1], y ∈ [-1, 1] (Three.js Y is up)
      const ndcX =  nx * 2 - 1;
      const ndcY = -(ny * 2 - 1);

      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      // Floor plane: y = FLOOR_Y  →  normal (0,1,0), constant −FLOOR_Y
      const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y);
      const hit   = new THREE.Vector3();
      if (ray.ray.intersectPlane(floor, hit)) {
        return { x: hit.x, y: hit.y, z: hit.z };
      }
      return null;
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []); // ← ) closes the arrow fn, [] is the deps array

  // ── Sync Three.js scene when items change ───────────────────────────────────
  useEffect(() => {
    const scene    = sceneRef.current;
    const template = templateRef.current;
    if (!scene || !template) return;

    const active = new Set(items.map((i) => i.id));

    // Remove items no longer in list
    const stale: string[] = [];
    for (const [id] of placedRef.current) {
      if (!active.has(id)) stale.push(id);
    }
    stale.forEach((id) => {
      scene.remove(placedRef.current.get(id)!);
      placedRef.current.delete(id);
    });

    // Add new items
    for (const item of items) {
      if (!placedRef.current.has(item.id)) {
        const clone = template.clone(true);
        clone.position.set(item.position.x, item.position.y, item.position.z);
        scene.add(clone);
        placedRef.current.set(item.id, clone);
      }
    }
  }, [items]);

  // ── Sync ruler points ───────────────────────────────────────────────────────
  useEffect(() => {
    const sg = sphereGrpRef.current;
    const lg = lineGrpRef.current;
    if (!sg || !lg) return;

    sg.clear();
    lg.clear();

    const sphereGeo = new THREE.SphereGeometry(0.025, 8, 6);
    const sphereMat = new THREE.MeshLambertMaterial({ color: 0x6366f1 });
    rulerPoints.forEach((pt) => {
      const m = new THREE.Mesh(sphereGeo, sphereMat);
      m.position.set(pt.x, pt.y, pt.z);
      sg.add(m);
    });

    const lineMat = new THREE.LineBasicMaterial({ color: 0x818cf8 });
    for (let i = 1; i < rulerPoints.length; i++) {
      const a = rulerPoints[i - 1];
      const b = rulerPoints[i];
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(a.x, a.y, a.z),
        new THREE.Vector3(b.x, b.y, b.z),
      ]);
      lg.add(new THREE.Line(geo, lineMat));
    }
  }, [rulerPoints]);

  // ── GL context setup ────────────────────────────────────────────────────────
  const onContextCreate = useCallback(async (gl: any) => {
    const physW: number = gl.drawingBufferWidth;
    const physH: number = gl.drawingBufferHeight;

    const renderer = new Renderer({ gl, alpha: true } as any);
    renderer.setSize(physW, physH);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Ruler groups — add to scene before items so they draw on top
    const sg = new THREE.Group();
    const lg = new THREE.Group();
    sphereGrpRef.current = sg;
    lineGrpRef.current   = lg;
    scene.add(lg);
    scene.add(sg);

    // Perspective camera — FOV matches a typical phone camera
    const camera = new THREE.PerspectiveCamera(FOV, physW / physH, 0.01, 100);
    camera.position.set(0, 0, 0);
    cameraRef.current = camera;

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const dir = new THREE.DirectionalLight(0xffffff, 2);
    dir.position.set(2, 5, 3);
    scene.add(dir);

    // Floor grid in world space
    const { group: gridGrp, mat: gridMat } = buildFloorGrid();
    scene.add(gridGrp);
    gridMatRef.current = gridMat;

    // Load GLB model template
    const template = await loadMesaTemplate();
    templateRef.current = template;

    // Place items that arrived before GL context was ready
    for (const item of itemsRef.current) {
      if (!placedRef.current.has(item.id)) {
        const clone = template.clone(true);
        clone.position.set(item.position.x, item.position.y, item.position.z);
        scene.add(clone);
        placedRef.current.set(item.id, clone);
      }
    }

    // Reused each frame to avoid allocations in the hot path
    const _euler = new THREE.Euler(0, 0, 0, "YXZ");

    // Render loop
    const animate = () => {
      animRef.current = requestAnimationFrame(animate);
      tRef.current += 0.018;

      // Update camera orientation from DeviceMotion (mutated by sensor listener)
      const rot = deviceRotationRef.current;
      if (rot) {
        const DEG = Math.PI / 180;
        _euler.set(rot.beta * DEG, rot.alpha * DEG, -rot.gamma * DEG);
        camera.quaternion.setFromEuler(_euler);
        camera.quaternion.multiply(Q_PORTRAIT);
      }

      // Pulse the floor grid opacity
      if (gridMatRef.current) {
        gridMatRef.current.opacity = 0.22 + 0.16 * Math.sin(tRef.current * 0.65);
      }

      renderer.render(scene, camera);
      (gl as any).endFrameEXP();
    };
    animate();
  }, [deviceRotationRef]); // stable — ref identity never changes

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  return (
    <GLView
      style={[StyleSheet.absoluteFill, { backgroundColor: "transparent" }]}
      onContextCreate={onContextCreate}
    />
  );
});

// ─── Floor grid in 3D world space ────────────────────────────────────────────
function buildFloorGrid(): { group: THREE.Group; mat: THREE.LineBasicMaterial } {
  const group = new THREE.Group();
  const HALF  = 5;   // grid extends 5 m in each direction
  const STEP  = 0.5; // line every 0.5 m

  const positions: number[] = [];
  for (let i = -HALF; i <= HALF; i += STEP) {
    // Lines parallel to X axis
    positions.push(-HALF, FLOOR_Y, i,   HALF, FLOOR_Y, i);
    // Lines parallel to Z axis
    positions.push(i, FLOOR_Y, -HALF,   i, FLOOR_Y,  HALF);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

  const mat = new THREE.LineBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.3,
  });
  group.add(new THREE.LineSegments(geo, mat));

  // Corner brackets on the floor plane
  const brackets = buildCornerBrackets();
  group.add(brackets);

  return { group, mat };
}

function buildCornerBrackets(): THREE.LineSegments {
  const L = 0.5; // arm length 0.5 m
  const E = 5;   // distance from center (edge of grid)
  const Y = FLOOR_Y + 0.001; // slightly above floor to avoid z-fight

  const pts: number[] = [
    // Front-left corner  (-E, Y, E)
    -E,   Y,  E,  -E+L, Y,  E,
    -E,   Y,  E,  -E,   Y,  E-L,
    // Front-right corner (E, Y, E)
     E,   Y,  E,   E-L, Y,  E,
     E,   Y,  E,   E,   Y,  E-L,
    // Back-left  (-E, Y, -E)
    -E,   Y, -E,  -E+L, Y, -E,
    -E,   Y, -E,  -E,   Y, -E+L,
    // Back-right (E, Y, -E)
     E,   Y, -E,   E-L, Y, -E,
     E,   Y, -E,   E,   Y, -E+L,
  ];

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: 0xa5b4fc, transparent: true, opacity: 0.9 }),
  );
}

// ─── GLB loading ─────────────────────────────────────────────────────────────
async function loadMesaTemplate(): Promise<THREE.Group> {
  try {
    const src = Image.resolveAssetSource(MESA_GLB_MODULE);
    const uri: string = src.uri;

    let buffer: ArrayBuffer;
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
      buffer = await fetch(uri).then((r) => r.arrayBuffer());
    } else {
      const b64 = await FileSystem.readAsStringAsync(uri, {
        encoding: "base64",
      });
      buffer = base64ToArrayBuffer(b64);
    }

    const model = await parseGLB(buffer);

    // Scale longest axis to MODEL_SIZE metres
    const box = new THREE.Box3().setFromObject(model);
    const sz  = box.getSize(new THREE.Vector3());
    const max = Math.max(sz.x, sz.y, sz.z);
    if (max > 0) model.scale.setScalar(MODEL_SIZE / max);

    // Center horizontally, sit on the floor
    const box2   = new THREE.Box3().setFromObject(model);
    const center = box2.getCenter(new THREE.Vector3());
    const minY   = box2.min.y;
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= minY; // shift so bottom is at Y=0 locally

    const group = new THREE.Group();
    group.add(model);
    return group;
  } catch (err) {
    console.warn("[AR3DScene] GLB load failed, using fallback:", err);
    return buildFallbackTable();
  }
}

function parseGLB(buffer: ArrayBuffer): Promise<THREE.Object3D> {
  return new Promise((resolve, reject) => {
    new GLTFLoader().parse(buffer, "", (gltf) => {
      gltf.scene.traverse((node) => {
        if ((node as THREE.Mesh).isMesh) {
          (node as THREE.Mesh).material = WOOD;
        }
      });
      resolve(gltf.scene);
    }, reject);
  });
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const buf    = new ArrayBuffer(binary.length);
  const view   = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i++) view[i] = binary.charCodeAt(i);
  return buf;
}

// ─── Fallback geometry ────────────────────────────────────────────────────────
function buildFallbackTable(): THREE.Group {
  const group = new THREE.Group();
  group.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.7), WOOD), {
    position: new THREE.Vector3(0, 0.72, 0),
  }));
  const legGeo = new THREE.BoxGeometry(0.06, 0.7, 0.06);
  ([ [-0.55, 0.35, -0.3], [0.55, 0.35, -0.3], [-0.55, 0.35, 0.3], [0.55, 0.35, 0.3] ] as [number,number,number][])
    .forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, WOOD);
      leg.position.set(x, y, z);
      group.add(leg);
    });
  return group;
}
