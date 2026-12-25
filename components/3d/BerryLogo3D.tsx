"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three/webgpu";
import {
  Fn,
  clamp,
  dot,
  float,
  normalView,
  normalize,
  positionViewDirection,
  pow,
  uniform,
  vec3,
} from "three/tsl";

import { createSmartRenderer, detectGraphicsProfile } from "@/lib/gpu";

function linearVec(r: number, g: number, b: number) {
  const c = new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
  return vec3(c.r, c.g, c.b);
}

function createFresnelMat(
  baseHex: string,
  rimRGB: [number, number, number],
  roughness: number,
  metalness = 0.05,
) {
  const uGlow = uniform(0.42);
  const mat = new THREE.MeshStandardNodeMaterial({
    color: new THREE.Color(baseHex),
    roughness,
    metalness,
  });

  const rimColor = linearVec(rimRGB[0], rimRGB[1], rimRGB[2]);
  mat.emissiveNode = Fn(() => {
    const ndotv = clamp(
      dot(normalize(normalView), normalize(positionViewDirection)),
      0.0,
      1.0,
    );
    const fresnel = pow(float(1.0).sub(ndotv), 2.6);
    return rimColor.mul(fresnel).mul(uGlow);
  })();

  return mat;
}

/**
 * Glossy 3D-shaded inline SVG fallback matching BerryCluster3D & app/icon.svg.
 * Used during dynamic import and when WebGPU/WebGL2 is unavailable.
 */
export function Berry3DMarkSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="b-logo-ruby" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f46a99" />
          <stop offset="52%" stopColor="#c1265d" />
          <stop offset="100%" stopColor="#7a1237" />
        </radialGradient>
        <radialGradient id="b-logo-ruby-d" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#de4d80" />
          <stop offset="58%" stopColor="#a31c4e" />
          <stop offset="100%" stopColor="#650e2e" />
        </radialGradient>
        <radialGradient id="b-logo-blue" cx="34%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#7e89c9" />
          <stop offset="55%" stopColor="#424b7f" />
          <stop offset="100%" stopColor="#262c52" />
        </radialGradient>
        <radialGradient id="b-logo-leaf" cx="30%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#7cc097" />
          <stop offset="55%" stopColor="#4e8765" />
          <stop offset="100%" stopColor="#2f5a40" />
        </radialGradient>
      </defs>

      <ellipse cx="32" cy="56" rx="18" ry="4" fill="#d8c7c0" opacity="0.55" />

      <path
        d="M32 19 C25 10, 14 10, 12 20 C20 22, 28 22, 32 19Z"
        fill="url(#b-logo-leaf)"
      />
      <path
        d="M32 19 C39 10, 50 10, 52 20 C44 22, 36 22, 32 19Z"
        fill="url(#b-logo-leaf)"
      />

      <circle cx="15" cy="41" r="9.5" fill="url(#b-logo-blue)" />
      <circle cx="12.5" cy="37.5" r="2.2" fill="#ffffff" opacity="0.42" />

      <circle cx="49" cy="40" r="10.2" fill="url(#b-logo-blue)" />
      <circle cx="46" cy="36.2" r="2.4" fill="#ffffff" opacity="0.42" />

      <circle cx="24.5" cy="27" r="9.2" fill="url(#b-logo-ruby)" />
      <circle cx="39.5" cy="27" r="9.2" fill="url(#b-logo-ruby-d)" />
      <circle cx="32" cy="23.5" r="8.6" fill="url(#b-logo-ruby)" />
      <circle cx="22.5" cy="37.5" r="9.4" fill="url(#b-logo-ruby-d)" />
      <circle cx="41.5" cy="37.5" r="9.4" fill="url(#b-logo-ruby-d)" />
      <circle cx="32" cy="34.5" r="10.2" fill="url(#b-logo-ruby)" />
      <circle cx="27" cy="46.5" r="8.2" fill="url(#b-logo-ruby-d)" />
      <circle cx="37" cy="46.5" r="8.2" fill="url(#b-logo-ruby-d)" />
      <circle cx="32" cy="49.2" r="7.4" fill="url(#b-logo-ruby)" />

      <circle cx="29" cy="30.5" r="2.6" fill="#ffffff" opacity="0.58" />
      <circle cx="22" cy="23.8" r="1.9" fill="#ffffff" opacity="0.46" />
      <circle cx="37.2" cy="24.2" r="1.7" fill="#ffffff" opacity="0.38" />
    </svg>
  );
}

/**
 * Compact, ultra-lightweight 3D berry cluster used as the BerryJob navbar logo.
 * Never calls markHeroReady() and pauses automatically when hidden.
 */
export function BerryLogo3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let disposed = false;
    let raf = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let rendererRef: THREE.WebGPURenderer | null = null;
    let io: IntersectionObserver | null = null;
    let cleanupScene: (() => void) | null = null;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    (async () => {
      try {
        const profile = await detectGraphicsProfile();
        if (disposed) return;
        if (profile.backend === "none") {
          setFailed(true);
          return;
        }

        const init = await createSmartRenderer(canvas, profile);
        if (disposed) {
          init?.renderer.dispose();
          return;
        }
        if (!init) {
          setFailed(true);
          return;
        }

        const { renderer } = init;
        rendererRef = renderer;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
        camera.position.set(0, 0.35, 4.3);
        camera.lookAt(0, 0.04, 0);

        const hemi = new THREE.HemisphereLight("#fff7f2", "#d8c4be", 1.85);
        const key = new THREE.DirectionalLight("#fff2e8", 2.5);
        key.position.set(2.8, 4.0, 3.6);
        const rim = new THREE.DirectionalLight("#f9c6dc", 1.7);
        rim.position.set(-3.0, 1.8, -2.2);
        scene.add(hemi, key, rim);

        const geometries: THREE.BufferGeometry[] = [];
        const materials: THREE.Material[] = [];

        const root = new THREE.Group();
        scene.add(root);

        // Low-poly glossy raspberry drupelets
        const drupGeo = new THREE.SphereGeometry(0.28, 10, 8);
        const berryMat = createFresnelMat("#c1265d", [1.0, 0.54, 0.74], 0.24, 0.05);
        const berryDarkMat = createFresnelMat("#9d1d4b", [0.96, 0.44, 0.66], 0.28, 0.05);
        geometries.push(drupGeo);
        materials.push(berryMat, berryDarkMat);

        const raspberry = new THREE.Group();
        const rings = [
          { y: 0.58, r: 0.22, count: 5 },
          { y: 0.28, r: 0.42, count: 6 },
          { y: -0.02, r: 0.44, count: 7 },
          { y: -0.32, r: 0.36, count: 6 },
          { y: -0.56, r: 0.2, count: 4 },
        ];
        rings.forEach((ring, ri) => {
          for (let i = 0; i < ring.count; i++) {
            const angle = (i / ring.count) * Math.PI * 2 + ri * 0.45;
            const m = new THREE.Mesh(
              drupGeo,
              (i + ri) % 2 === 0 ? berryMat : berryDarkMat,
            );
            m.position.set(
              Math.cos(angle) * ring.r,
              ring.y,
              Math.sin(angle) * ring.r,
            );
            m.scale.setScalar(0.95);
            raspberry.add(m);
          }
        });
        const tip = new THREE.Mesh(drupGeo, berryDarkMat);
        tip.position.set(0, -0.7, 0);
        tip.scale.setScalar(0.78);
        raspberry.add(tip);
        root.add(raspberry);

        // Two plump blueberries nestled beside the raspberry
        const blueGeo = new THREE.SphereGeometry(0.42, 12, 10);
        const blueMat = createFresnelMat("#424b7f", [0.7, 0.76, 1.0], 0.36, 0.04);
        geometries.push(blueGeo);
        materials.push(blueMat);

        const b1 = new THREE.Mesh(blueGeo, blueMat);
        b1.position.set(0.8, -0.46, -0.1);
        b1.scale.set(1.0, 0.9, 1.0);
        const b2 = new THREE.Mesh(blueGeo, blueMat);
        b2.position.set(-0.76, -0.5, 0.2);
        b2.scale.set(0.88, 0.8, 0.88);
        root.add(b1, b2);

        // Two simple mint leaves
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.28, 0.26, 0.14, 0.76);
        leafShape.quadraticCurveTo(0, 0.92, -0.14, 0.76);
        leafShape.quadraticCurveTo(-0.28, 0.26, 0, 0);
        const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
          depth: 0.04,
          bevelEnabled: false,
        });
        leafGeo.center();
        const leafMat = createFresnelMat("#4e8765", [0.7, 0.96, 0.78], 0.46, 0.02);
        geometries.push(leafGeo);
        materials.push(leafMat);

        const leafL = new THREE.Mesh(leafGeo, leafMat);
        leafL.rotation.set(-0.92, 0.24, 0.85);
        leafL.position.set(-0.42, 0.82, 0.02);
        leafL.scale.setScalar(0.88);

        const leafR = new THREE.Mesh(leafGeo, leafMat);
        leafR.rotation.set(-0.88, -0.24, -0.82);
        leafR.position.set(0.45, 0.84, -0.02);
        leafR.scale.setScalar(0.84);
        root.add(leafL, leafR);

        const size = 40;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(size, size, false);

        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        )?.matches;

        const renderFrame = (elapsed: number) => {
          root.rotation.y = reducedMotion ? 0.25 : elapsed * 0.55;
          root.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.9) * 0.07;
          renderer.render(scene, camera);
        };

        renderFrame(0);

        const startTime = performance.now();
        const loop = () => {
          if (disposed || !inView || !tabVisible) {
            raf = 0;
            return;
          }
          renderFrame((performance.now() - startTime) / 1000);
          raf = window.requestAnimationFrame(loop);
        };

        const ensureLoop = () => {
          if (!raf && !disposed && inView && tabVisible) {
            raf = window.requestAnimationFrame(loop);
          }
        };

        io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            ensureLoop();
          },
          { threshold: 0.05 },
        );
        io.observe(wrap);

        const onVis = () => {
          tabVisible = !document.hidden;
          ensureLoop();
        };
        document.addEventListener("visibilitychange", onVis);

        ensureLoop();

        cleanupScene = () => {
          document.removeEventListener("visibilitychange", onVis);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      if (raf) window.cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      io?.disconnect();
      cleanupScene?.();
      try {
        rendererRef?.dispose();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none relative flex h-10 w-10 items-center justify-center"
      aria-hidden="true"
    >
      {failed ? (
        <Berry3DMarkSvg className="h-10 w-10" />
      ) : (
        <canvas ref={canvasRef} className="block h-10 w-10" />
      )}
    </div>
  );
}
