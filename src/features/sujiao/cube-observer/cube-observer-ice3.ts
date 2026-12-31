/**
 * 苏教版三年级上册《观察物体（二）》ICE3 WebGL2 三维积木观察器。
 * 用真实三维立方体搭出前后两排三摞积木，支持拖拽自由旋转、视角按钮平滑转到
 * 斜着看 / 从前面看 / 从上面看 / 从右面看；WebGL 不可用时由调用方回退到 Canvas 观察器。
 */
import {
  ICE3,
  ICEBasicMaterial,
  ICEBoxGeometry,
  ICEMesh,
  ICENode,
  ICEPerspectiveCamera,
  ICEScene
} from "ice3";
import type { ICEMatrix4Tuple } from "ice3";

export type CubeViewKey = "corner" | "front" | "side" | "top";

export interface CubeObserverOptions {
  readonly rows: number;
  readonly cols: number;
  readonly heights: readonly number[];
  readonly onFreeRotate?: () => void;
  readonly onRotateEnd?: () => void;
}

export interface CubeObserverHandle {
  readonly setView: (view: CubeViewKey) => void;
  readonly getView: () => string;
  readonly destroy: () => void;
}

const VIEW_ANGLES: Record<CubeViewKey, { readonly rotX: number; readonly rotY: number }> = {
  corner: { rotX: 0.38, rotY: -0.58 },
  front: { rotX: 0, rotY: 0 },
  side: { rotX: 0, rotY: -Math.PI / 2 },
  top: { rotX: Math.PI / 2, rotY: 0 }
};

const LAYER_COLORS = ["#74a9c2", "#7fb291", "#d9ad5d"] as const;
const PIVOT_Y = 1.5;
const CAMERA_FOV = 22;
const EDGE_COLOR = "#1d3442";

function rotationMatrix(x: number, y: number): ICEMatrix4Tuple {
  const cx = Math.cos(x);
  const sx = Math.sin(x);
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  return [
    cy, 0, -sy, 0,
    sx * sy, cx, sx * cy, 0,
    cx * sy, -sx, cx * cy, 0,
    0, PIVOT_Y * (1 - cx), -PIVOT_Y * sx, 1
  ];
}

function isCanvas(el: HTMLElement): el is HTMLCanvasElement {
  return el.tagName === "CANVAS";
}

export function createCubeObserver(target: HTMLElement, options: CubeObserverOptions): CubeObserverHandle {
  const originalCanvas = isCanvas(target) ? target : null;
  const host = document.createElement("div");
  host.className = `${target.className} ice3-cube-host`;
  host.id = target.id;
  if (target.getAttribute("aria-label")) host.setAttribute("aria-label", target.getAttribute("aria-label") ?? "");
  host.setAttribute("role", "img");
  if (originalCanvas) originalCanvas.replaceWith(host);
  else target.appendChild(host);

  let engine: ICE3 | null = null;
  let frame = 0;
  let destroyed = false;
  try {
    engine = new ICE3({ renderer: "webgl2" }).init(host);
    engine.setBackgroundColor("#00000000");
    engine.setMaxPixelRatio(2);

    const scene = new ICEScene({ id: "observe-cubes" });
    const camera = new ICEPerspectiveCamera({
      id: "observe-camera",
      fov: CAMERA_FOV,
      near: 0.1,
      far: 100,
      position: [0, PIVOT_Y, 11],
      target: [0, PIVOT_Y, 0]
    });

    const model = new ICENode({ id: "observe-model" });
    const geometry = new ICEBoxGeometry({ width: 0.94, height: 0.94, depth: 0.94 });
    const heights = [...options.heights];
    let cubeIndex = 0;
    for (let index = 0; index < heights.length; index++) {
      const stack = heights[index] ?? 0;
      const col = index % options.cols;
      const row = Math.floor(index / options.cols);
      for (let layer = 0; layer < stack; layer++) {
        const material = new ICEBasicMaterial({
          color: LAYER_COLORS[Math.min(layer, LAYER_COLORS.length - 1)] ?? "#74a9c2",
          edgeColor: EDGE_COLOR,
          shading: "directional"
        });
        const cube = new ICEMesh({
          id: `observe-cube-${cubeIndex++}`,
          geometry,
          material,
          position: [col - (options.cols - 1) / 2, layer + 0.5, row === 0 ? -0.5 : 0.5]
        });
        model.addChild(cube);
      }
    }
    scene.addChild(model);
    engine.setScene(scene).setCamera(camera).start();

    let rotX = VIEW_ANGLES.corner.rotX;
    let rotY = VIEW_ANGLES.corner.rotY;
    let targetX = rotX;
    let targetY = rotY;
    let currentView: string = "corner";
    let animating = false;
    let zoom = 1;
    let dragging = false;
    let activePointer: number | null = null;
    let prevX = 0;
    let prevY = 0;
    let dirty = true;

    const fitCamera = () => {
      const rect = host.getBoundingClientRect();
      const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.2;
      const tanHalf = Math.tan((CAMERA_FOV * Math.PI) / 360);
      const halfHeight = 1.95 / tanHalf;
      const halfWidth = 1.85 / (tanHalf * aspect);
      const distance = Math.max(halfHeight, halfWidth) / zoom;
      camera.setPosition([0, PIVOT_Y, distance]);
    };

    const sync = () => {
      model.setLocalMatrix(rotationMatrix(rotX, rotY));
      dirty = false;
      engine?.requestRender("observe-cubes");
    };

    const tick = () => {
      if (destroyed) return;
      if (animating) {
        rotX += (targetX - rotX) * 0.18;
        rotY += (targetY - rotY) * 0.18;
        if (Math.abs(targetX - rotX) < 0.002 && Math.abs(targetY - rotY) < 0.002) {
          rotX = targetX;
          rotY = targetY;
          animating = false;
        }
        dirty = true;
      }
      if (dirty) sync();
      if (animating || dirty) frame = requestAnimationFrame(tick);
      else frame = 0;
    };
    const wake = () => {
      if (!frame && !destroyed) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      if (destroyed) return;
      engine?.resize();
      fitCamera();
      dirty = true;
      engine?.requestRender("observe-resize");
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    fitCamera();

    const pointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      activePointer = event.pointerId;
      prevX = event.clientX;
      prevY = event.clientY;
      targetX = rotX;
      targetY = rotY;
      animating = false;
      try {
        host.setPointerCapture(event.pointerId);
      } catch {
        /* 部分浏览器不支持 pointer capture，不影响拖动 */
      }
      host.classList.add("dragging");
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      const dx = event.clientX - prevX;
      const dy = event.clientY - prevY;
      prevX = event.clientX;
      prevY = event.clientY;
      rotY += dx * 0.012;
      rotX = Math.max(-0.35, Math.min(1.48, rotX + dy * 0.01));
      targetX = rotX;
      targetY = rotY;
      currentView = "free";
      dirty = true;
      wake();
      options.onFreeRotate?.();
    };
    const pointerUp = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== activePointer) return;
      dragging = false;
      activePointer = null;
      host.classList.remove("dragging");
      try {
        if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      if (event.type === "pointerup") options.onRotateEnd?.();
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom = Math.max(0.78, Math.min(1.3, zoom + (event.deltaY < 0 ? 0.06 : -0.06)));
      fitCamera();
      dirty = true;
      engine?.requestRender("observe-zoom");
    };
    host.addEventListener("pointerdown", pointerDown);
    host.addEventListener("pointermove", pointerMove);
    host.addEventListener("pointerup", pointerUp);
    host.addEventListener("pointercancel", pointerUp);
    host.addEventListener("wheel", wheel, { passive: false });

    sync();

    return {
      setView(view) {
        const angles = VIEW_ANGLES[view as CubeViewKey];
        if (!angles) return;
        currentView = view;
        targetX = angles.rotX;
        // 选择与当前角度最近的等价目标角，避免绕远路转一大圈
        const turns = Math.round((rotY - angles.rotY) / (Math.PI * 2));
        targetY = angles.rotY + turns * Math.PI * 2;
        animating = true;
        wake();
      },
      getView() {
        return currentView;
      },
      destroy() {
        destroyed = true;
        if (frame) cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        host.removeEventListener("pointerdown", pointerDown);
        host.removeEventListener("pointermove", pointerMove);
        host.removeEventListener("pointerup", pointerUp);
        host.removeEventListener("pointercancel", pointerUp);
        host.removeEventListener("wheel", wheel);
        model.dispose();
        engine?.destroy();
        engine = null;
      }
    };
  } catch (error) {
    engine?.destroy();
    if (originalCanvas && host.parentNode) host.replaceWith(originalCanvas);
    else host.remove();
    throw error;
  }
}
