/**
 * ICE3 三维立方体组件：使用 ICE3 引擎在舞台容器内渲染可拖动旋转 / 自动旋转的六面彩色正方体，
 * 并处理尺寸变化、主题切换（棱线深/浅色）与动画生命周期。
 * 六个面各用一个 ICEIndexedGeometry（4 顶点 2 三角形 + 4 条棱线）配独立 ICEBasicMaterial，
 * 闭合后与原先 Three.js 版本的配色、棱线、拖动与转速保持一致。
 */
import { useEffect, useRef } from "react";
import {
  ICE3,
  ICEBasicMaterial,
  ICEIndexedGeometry,
  ICEMesh,
  ICENode,
  ICEPerspectiveCamera,
  ICEScene
} from "ice3";
import type { ICEMatrix4Tuple } from "ice3";
import { useTheme } from "./ThemeProvider";

interface SpatialCubeProps {
  readonly autoRotate: boolean;
}

const HALF = 1.125;

type Vec3 = readonly [number, number, number];

interface CubeFace {
  readonly id: string;
  readonly color: string;
  /** 从立方体外侧看逆时针排列的 4 个顶点。 */
  readonly verts: readonly [Vec3, Vec3, Vec3, Vec3];
}

/** 面顺序与原 Three.js BoxGeometry 材质顺序一致：+X / -X / +Y / -Y / +Z / -Z。 */
const CUBE_FACES: readonly CubeFace[] = [
  {
    id: "px",
    color: "#3157d5",
    verts: [
      [HALF, -HALF, HALF],
      [HALF, -HALF, -HALF],
      [HALF, HALF, -HALF],
      [HALF, HALF, HALF]
    ]
  },
  {
    id: "nx",
    color: "#ff7452",
    verts: [
      [-HALF, -HALF, -HALF],
      [-HALF, -HALF, HALF],
      [-HALF, HALF, HALF],
      [-HALF, HALF, -HALF]
    ]
  },
  {
    id: "py",
    color: "#22a884",
    verts: [
      [-HALF, HALF, HALF],
      [HALF, HALF, HALF],
      [HALF, HALF, -HALF],
      [-HALF, HALF, -HALF]
    ]
  },
  {
    id: "ny",
    color: "#f2b84b",
    verts: [
      [-HALF, -HALF, -HALF],
      [HALF, -HALF, -HALF],
      [HALF, -HALF, HALF],
      [-HALF, -HALF, HALF]
    ]
  },
  {
    id: "pz",
    color: "#7657c8",
    verts: [
      [-HALF, -HALF, HALF],
      [HALF, -HALF, HALF],
      [HALF, HALF, HALF],
      [-HALF, HALF, HALF]
    ]
  },
  {
    id: "nz",
    color: "#2b8297",
    verts: [
      [HALF, -HALF, -HALF],
      [-HALF, -HALF, -HALF],
      [-HALF, HALF, -HALF],
      [HALF, HALF, -HALF]
    ]
  }
];

const FACE_INDICES = [0, 1, 2, 0, 2, 3] as const;
const FACE_EDGE_INDICES = [0, 1, 1, 2, 2, 3, 3, 0] as const;

const INITIAL_ROTATION = { x: -0.28, y: 0.62, z: 0.05 } as const;
/** 自转速度（弧度/秒），约等于原版每帧 0.006 rad、60fps 的观感。 */
const AUTO_ROTATE_SPEED = 0.36;

/**
 * 列主序 4×4 旋转矩阵（与 Three.js Euler XYZ 一致）。
 * ICE3 的节点 rotation 是只读/冻结对象，逐帧旋转只能通过 setLocalMatrix 更新。
 */
function rotationMatrix(x: number, y: number, z: number): ICEMatrix4Tuple {
  const cx = Math.cos(x);
  const sx = Math.sin(x);
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const cz = Math.cos(z);
  const sz = Math.sin(z);
  return [
    cy * cz,
    sx * sy * cz + cx * sz,
    -cx * sy * cz + sx * sz,
    0,
    -cy * sz,
    -sx * sy * sz + cx * cz,
    cx * sy * sz + sx * cz,
    0,
    sy,
    -sx * cy,
    cx * cy,
    0,
    0,
    0,
    0,
    1
  ];
}

function clampPitch(value: number): number {
  return Math.min(1.15, Math.max(-1.15, value));
}

export function SpatialCube({ autoRotate }: SpatialCubeProps) {
  const { mode } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef(autoRotate);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 引擎实例：WebGL2 后端，画布由 ICE3 自己挂到 .cube-stage 容器里（scene + overlay 两层 canvas）
    const engine = new ICE3({ renderer: "webgl2" }).init(container);
    engine.setBackgroundColor("#00000000");
    engine.setMaxPixelRatio(2);

    const scene = new ICEScene({ id: "cube-scene" });
    const camera = new ICEPerspectiveCamera({
      id: "cube-camera",
      fov: 34,
      near: 0.1,
      far: 100,
      position: [4.6, 3.7, 5.6],
      target: [0, 0, 0]
    });

    const edgeColor = mode === "dark" ? "#e4ecfa" : "#193047";
    const model = new ICENode({ id: "cube-model" });
    for (const face of CUBE_FACES) {
      const positions = new Float32Array(face.verts.flatMap(vertex => [vertex[0], vertex[1], vertex[2]]));
      const geometry = new ICEIndexedGeometry({
        id: `cube-face-${face.id}`,
        positions,
        indices: new Uint16Array(FACE_INDICES),
        edgeIndices: new Uint16Array(FACE_EDGE_INDICES)
      });
      const material = new ICEBasicMaterial({
        color: face.color,
        edgeColor,
        shading: "directional"
      });
      model.addChild(
        new ICEMesh({
          id: `cube-mesh-${face.id}`,
          geometry,
          material
        })
      );
    }
    scene.addChild(model);

    let rotX: number = INITIAL_ROTATION.x;
    let rotY: number = INITIAL_ROTATION.y;
    const rotZ: number = INITIAL_ROTATION.z;
    let dirty = true;
    const syncModel = () => {
      model.setLocalMatrix(rotationMatrix(rotX, rotY, rotZ));
    };

    const resize = () => {
      if (!container.isConnected) return;
      engine.resize();
      engine.requestRender("cube-resize");
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    const pointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      try {
        container.setPointerCapture(event.pointerId);
      } catch {
        // 少数环境不支持 pointer capture，不影响拖动
      }
      container.classList.add("dragging");
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;
      previousX = event.clientX;
      previousY = event.clientY;
      rotY += deltaX * 0.01;
      rotX = clampPitch(rotX + deltaY * 0.01);
      dirty = true;
    };
    const pointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId);
      } catch {
        // ignore
      }
      container.classList.remove("dragging");
    };

    container.addEventListener("pointerdown", pointerDown);
    container.addEventListener("pointermove", pointerMove);
    container.addEventListener("pointerup", pointerUp);
    container.addEventListener("pointercancel", pointerUp);

    engine.setScene(scene).setCamera(camera).start();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let previousTime = performance.now();
    const draw = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - previousTime) / 1000));
      previousTime = now;
      if (autoRotateRef.current && !reducedMotion && !dragging) {
        rotY += delta * AUTO_ROTATE_SPEED;
        dirty = true;
      }
      if (dirty) {
        dirty = false;
        syncModel();
        engine.requestRender("cube");
      }
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      container.removeEventListener("pointerdown", pointerDown);
      container.removeEventListener("pointermove", pointerMove);
      container.removeEventListener("pointerup", pointerUp);
      container.removeEventListener("pointercancel", pointerUp);
      container.classList.remove("dragging");
      model.dispose();
      engine.destroy();
    };
  }, [mode]);

  return (
    <div
      className="cube-stage"
      ref={containerRef}
      role="img"
      aria-label="可用鼠标或手指拖动的彩色正方体，用来观察立体图形的面、棱和顶点"
    />
  );
}
