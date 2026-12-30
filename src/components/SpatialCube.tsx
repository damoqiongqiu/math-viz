/**
 * Three.js 三维立方体组件：在舞台容器内渲染可旋转/自动旋转的正方体，并处理尺寸变化与动画生命周期。
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface SpatialCubeProps {
  autoRotate: boolean;
}

export function SpatialCube({ autoRotate }: SpatialCubeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef(autoRotate);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(4.6, 3.7, 5.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xffffff, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const colors = [0x3157d5, 0xff7452, 0x22a884, 0xf2b84b, 0x7657c8, 0x2b8297];
    const materials = colors.map(
      color =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.48,
          metalness: 0.04,
          transparent: true,
          opacity: 0.94
        })
    );
    const geometry = new THREE.BoxGeometry(2.25, 2.25, 2.25);
    const cube = new THREE.Mesh(geometry, materials);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({ color: 0x193047, transparent: true, opacity: 0.55 })
    );
    const model = new THREE.Group();
    model.add(cube, edges);
    model.rotation.set(-0.28, 0.62, 0.05);
    scene.add(model);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb5c1, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.4);
    keyLight.position.set(5, 7, 4);
    scene.add(keyLight);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let dragging = false;
    let previousX = 0;
    let previousY = 0;
    const canvas = renderer.domElement;
    canvas.className = "cube-canvas";

    const pointerDown = (event: PointerEvent) => {
      dragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;
      previousX = event.clientX;
      previousY = event.clientY;
      model.rotation.y += deltaX * 0.01;
      model.rotation.x = THREE.MathUtils.clamp(model.rotation.x + deltaY * 0.01, -1.15, 1.15);
    };
    const pointerUp = (event: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    };

    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = () => {
      if (autoRotateRef.current && !reducedMotion && !dragging) model.rotation.y += 0.006;
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      geometry.dispose();
      edges.geometry.dispose();
      materials.forEach(material => material.dispose());
      (edges.material as THREE.Material).dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div
      className="cube-stage"
      ref={containerRef}
      role="img"
      aria-label="可用鼠标或手指拖动的彩色正方体，用来观察立体图形的面、棱和顶点"
    />
  );
}
