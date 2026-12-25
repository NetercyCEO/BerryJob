"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three/webgpu";
import {
  Fn,
  clamp,
  dot,
  exp,
  float,
  length,
  mix,
  normalView,
  normalize,
  positionViewDirection,
  pow,
  smoothstep,
  uniform,
  uv,
  vec3,
  vec4,
} from "three/tsl";

import { IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { triggerBerryFeedback } from "@/lib/feedback";
import { createSmartRenderer, detectGraphicsProfile } from "@/lib/gpu";
import { markHeroReady } from "@/lib/sceneReady";

function linearVec(r: number, g: number, b: number) {
  const c = new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
  return vec3(c.r, c.g, c.b);
}

function createBerryShadowMaterial() {
  const uPulse = uniform(0.0);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });

  const shadowTint = linearVec(0.32, 0.14, 0.22);
  const blushTint = linearVec(0.84, 0.36, 0.56);

  const evalFloor = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const d = length(p);
    const falloff = smoothstep(0.18, 0.78, d).oneMinus();
    const shadow = exp(d.mul(d).mul(-8.5)).mul(0.24).mul(falloff);
    const glow = exp(d.mul(d).mul(-5.0)).mul(uPulse).mul(0.18).mul(falloff);
    const col = mix(shadowTint, blushTint, clamp(glow.mul(3.0), 0.0, 1.0));
    const alpha = clamp(shadow.add(glow), 0.0, 0.32);
    return vec4(col, alpha);
  });

  const node = evalFloor();
  mat.colorNode = node.xyz;
  mat.opacityNode = node.w;

  return { mat, uPulse };
}

function createFresnelMat(
  baseHex: string,
  rimRGB: [number, number, number],
  roughness: number,
  metalness = 0.04,
) {
  const uGlow = uniform(0.35);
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
    const fresnel = pow(float(1.0).sub(ndotv), 2.8);
    return rimColor.mul(fresnel).mul(uGlow);
  })();

  return { mat, uGlow };
}

function BerryClusterFallback() {
  return (
    <svg
      viewBox="0 0 240 200"
      className="h-full w-full max-w-[260px]"
      aria-hidden="true"
    >
      <ellipse cx="120" cy="176" rx="58" ry="9" fill="#dfd2cb" />
      <path d="M120 56 C100 32, 72 36, 70 60 C90 66, 112 66, 120 56Z" fill="#4f8564" />
      <path d="M120 56 C140 32, 168 36, 170 60 C150 66, 128 66, 120 56Z" fill="#5e9874" />
      <circle cx="96" cy="94" r="21" fill="#c42b62" />
      <circle cx="144" cy="94" r="21" fill="#b8295e" />
      <circle cx="120" cy="116" r="24" fill="#d1366e" />
      <circle cx="96" cy="134" r="20" fill="#a82052" />
      <circle cx="144" cy="134" r="20" fill="#a82052" />
      <circle cx="120" cy="150" r="18" fill="#8c1b46" />
      <circle cx="164" cy="144" r="22" fill="#434b7a" />
      <circle cx="76" cy="146" r="19" fill="#4f598d" />
    </svg>
  );
}

type BerryClusterProps = {
  className?: string;
};

/**
 * Ultra-lightweight procedural Three.js + TSL Berry Cluster sculpture.
 * Renders via WebGPU when available, falling back cleanly to WebGL2 on iOS/mobile
 * or an inline SVG if neither is supported.
 */
export function BerryCluster3D({
  className = "h-[clamp(160px,32dvh,290px)] w-[min(92vw,360px)]",
}: BerryClusterProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bounceRef = useRef<(() => void) | null>(null);
  const [failed, setFailed] = useState(false);

  const handleTap = () => {
    triggerBerryFeedback();
    bounceRef.current?.();
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let disposed = false;
    let raf = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let rendererRef: THREE.WebGPURenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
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
          markHeroReady();
          return;
        }

        const init = await createSmartRenderer(canvas, profile);
        if (disposed) {
          init?.renderer.dispose();
          return;
        }
        if (!init) {
          setFailed(true);
          markHeroReady();
          return;
        }

        const { renderer } = init;
        rendererRef = renderer;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
        camera.position.set(0, 0.55, 5.4);
        camera.lookAt(0, 0.08, 0);

        const hemi = new THREE.HemisphereLight("#fff7f2", "#d8c4be", 1.75);
        const key = new THREE.DirectionalLight("#fff2e8", 2.4);
        key.position.set(3.2, 4.4, 3.8);
        const rim = new THREE.DirectionalLight("#f9c6dc", 1.6);
        rim.position.set(-3.4, 1.8, -2.5);
        scene.add(hemi, key, rim);

        const geometries: THREE.BufferGeometry[] = [];
        const materials: THREE.Material[] = [];

        const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
        const shadow = createBerryShadowMaterial();
        const shadowMesh = new THREE.Mesh(shadowGeo, shadow.mat);
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = -1.18;
        scene.add(shadowMesh);
        geometries.push(shadowGeo);
        materials.push(shadow.mat);

        const root = new THREE.Group();
        scene.add(root);

        // Central raspberry cluster (glossy layered drupelets)
        const drupGeo = new THREE.SphereGeometry(0.28, 18, 16);
        const berryMat = createFresnelMat("#c1265d", [1.0, 0.52, 0.72], 0.24, 0.05);
        const berryDarkMat = createFresnelMat("#9d1d4b", [0.95, 0.42, 0.65], 0.28, 0.05);
        geometries.push(drupGeo);
        materials.push(berryMat.mat, berryDarkMat.mat);

        const raspberry = new THREE.Group();
        const rings = [
          { y: 0.62, r: 0.22, count: 5 },
          { y: 0.34, r: 0.42, count: 7 },
          { y: 0.02, r: 0.46, count: 8 },
          { y: -0.3, r: 0.38, count: 7 },
          { y: -0.58, r: 0.2, count: 5 },
        ];
        rings.forEach((ring, ri) => {
          for (let i = 0; i < ring.count; i++) {
            const angle = (i / ring.count) * Math.PI * 2 + ri * 0.45;
            const m = new THREE.Mesh(
              drupGeo,
              (i + ri) % 2 === 0 ? berryMat.mat : berryDarkMat.mat,
            );
            m.position.set(
              Math.cos(angle) * ring.r,
              ring.y,
              Math.sin(angle) * ring.r,
            );
            const s = 0.88 + (ri === 2 ? 0.12 : 0.0);
            m.scale.set(s, s * 0.96, s);
            raspberry.add(m);
          }
        });
        const tip = new THREE.Mesh(drupGeo, berryDarkMat.mat);
        tip.position.set(0, -0.74, 0);
        tip.scale.setScalar(0.76);
        raspberry.add(tip);
        raspberry.position.set(0, 0.05, 0.1);
        root.add(raspberry);

        // Two plump blueberries nestled beside the raspberry
        const blueGeo = new THREE.SphereGeometry(0.42, 24, 20);
        const blueMat = createFresnelMat("#424b7f", [0.68, 0.74, 1.0], 0.38, 0.04);
        const crownGeo = new THREE.TorusGeometry(0.11, 0.035, 8, 12);
        geometries.push(blueGeo, crownGeo);
        materials.push(blueMat.mat);

        const blue1 = new THREE.Group();
        const b1Mesh = new THREE.Mesh(blueGeo, blueMat.mat);
        b1Mesh.scale.set(1.0, 0.9, 1.0);
        const c1 = new THREE.Mesh(crownGeo, blueMat.mat);
        c1.rotation.x = Math.PI / 2;
        c1.position.y = 0.36;
        blue1.add(b1Mesh, c1);
        blue1.position.set(0.84, -0.52, -0.1);
        blue1.rotation.z = -0.25;
        root.add(blue1);

        const blue2 = new THREE.Group();
        const b2Mesh = new THREE.Mesh(blueGeo, blueMat.mat);
        b2Mesh.scale.set(0.86, 0.78, 0.86);
        const c2 = new THREE.Mesh(crownGeo, blueMat.mat);
        c2.rotation.x = Math.PI / 2;
        c2.position.y = 0.31;
        c2.scale.setScalar(0.82);
        blue2.add(b2Mesh, c2);
        blue2.position.set(-0.8, -0.56, 0.24);
        blue2.rotation.z = 0.28;
        root.add(blue2);

        // Botanical curved mint leaves
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.28, 0.26, 0.14, 0.78);
        leafShape.quadraticCurveTo(0, 0.96, -0.14, 0.78);
        leafShape.quadraticCurveTo(-0.28, 0.26, 0, 0);
        const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
          depth: 0.035,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.015,
          bevelSegments: 2,
        });
        leafGeo.center();
        const leafMat = createFresnelMat("#4e8765", [0.68, 0.94, 0.76], 0.48, 0.02);
        geometries.push(leafGeo);
        materials.push(leafMat.mat);

        const leafConfigs = [
          { rot: [-0.95, 0.25, 0.85], pos: [-0.42, 0.86, 0.02], s: 0.86 },
          { rot: [-0.9, -0.25, -0.82], pos: [0.46, 0.88, -0.04], s: 0.82 },
          { rot: [-1.15, 0.0, 0.05], pos: [0.02, 0.92, -0.35], s: 0.72 },
        ];
        leafConfigs.forEach((cfg) => {
          const leaf = new THREE.Mesh(leafGeo, leafMat.mat);
          leaf.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
          leaf.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
          leaf.scale.setScalar(cfg.s);
          root.add(leaf);
        });

        // Subtle floating blush dew motes
        const moteCount =
          profile.tier === "high" ? 28 : profile.tier === "medium" ? 18 : 10;
        const moteGeo = new THREE.SphereGeometry(0.036, 10, 8);
        const moteMat = new THREE.MeshBasicNodeMaterial({
          color: new THREE.Color("#f3a7c2"),
          transparent: true,
          opacity: 0.72,
        });
        const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
        geometries.push(moteGeo);
        materials.push(moteMat);
        root.add(motes);

        const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
          angle: (i / moteCount) * Math.PI * 2,
          radius: 1.25 + (i % 4) * 0.22,
          height: -0.7 + ((i * 37) % 100) * 0.016,
          speed: 0.28 + (i % 5) * 0.07,
          scale: 0.6 + (i % 3) * 0.35,
        }));
        const dummy = new THREE.Object3D();

        let targetRotX = 0;
        let targetRotY = 0;
        let bounceEnergy = 0;

        bounceRef.current = () => {
          bounceEnergy = 1.0;
        };

        const onPointerMove = (e: PointerEvent) => {
          const rect = wrap.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          targetRotY = nx * 0.65;
          targetRotX = ny * 0.38;
        };
        const onPointerLeave = () => {
          targetRotX = 0;
          targetRotY = 0;
        };
        wrap.addEventListener("pointermove", onPointerMove, { passive: true });
        wrap.addEventListener("pointerleave", onPointerLeave, { passive: true });

        const resize = () => {
          const w = wrap.clientWidth || 320;
          const h = wrap.clientHeight || 280;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.maxDpr));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(wrap);

        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        )?.matches;

        const renderFrame = (elapsed: number) => {
          if (bounceEnergy > 0.001) {
            bounceEnergy *= 0.9;
          } else {
            bounceEnergy = 0;
          }

          const squash = Math.sin(bounceEnergy * Math.PI * 3.0) * bounceEnergy * 0.14;
          root.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash);

          const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.65) * 0.08;
          root.position.y = floatY + bounceEnergy * 0.18;
          const idleSpin = reducedMotion ? 0.25 : elapsed * 0.28;
          root.rotation.y += (idleSpin + targetRotY - root.rotation.y) * 0.08;
          root.rotation.x += (targetRotX - root.rotation.x) * 0.08;

          berryMat.uGlow.value = 0.35 + bounceEnergy * 0.65;
          berryDarkMat.uGlow.value = 0.32 + bounceEnergy * 0.55;
          blueMat.uGlow.value = 0.3 + bounceEnergy * 0.45;
          shadow.uPulse.value = bounceEnergy;

          for (let i = 0; i < moteCount; i++) {
            const s = moteSeeds[i];
            const a = s.angle + (reducedMotion ? 0 : elapsed * s.speed);
            const r = s.radius + bounceEnergy * 0.38;
            dummy.position.set(
              Math.cos(a) * r,
              s.height + (reducedMotion ? 0 : Math.sin(elapsed * 1.4 + i) * 0.09),
              Math.sin(a) * r,
            );
            dummy.scale.setScalar(s.scale * (1 + bounceEnergy * 0.35));
            dummy.updateMatrix();
            motes.setMatrixAt(i, dummy.matrix);
          }
          motes.instanceMatrix.needsUpdate = true;

          renderer.render(scene, camera);
        };

        // Paint frame 1 immediately and signal loader readiness
        renderFrame(0);
        markHeroReady();

        const startTime = performance.now();
        const loop = () => {
          if (disposed || !inView || !tabVisible) {
            raf = 0;
            return;
          }
          const elapsed = (performance.now() - startTime) / 1000;
          renderFrame(elapsed);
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
          { threshold: 0.02 },
        );
        io.observe(wrap);

        const onVis = () => {
          tabVisible = !document.hidden;
          ensureLoop();
        };
        document.addEventListener("visibilitychange", onVis);

        ensureLoop();

        cleanupScene = () => {
          wrap.removeEventListener("pointermove", onPointerMove);
          wrap.removeEventListener("pointerleave", onPointerLeave);
          document.removeEventListener("visibilitychange", onVis);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
        };
      } catch {
        if (!disposed) setFailed(true);
        markHeroReady();
      }
    })();

    return () => {
      disposed = true;
      bounceRef.current = null;
      if (raf) window.cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      resizeObserver?.disconnect();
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
      role="button"
      tabIndex={0}
      data-feedback="custom"
      aria-label="Interactive 3D berry cluster — tap for chime"
      onClick={handleTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleTap();
        }
      }}
      className={`relative mx-auto flex cursor-pointer select-none items-center justify-center focus:outline-none ${className}`}
    >
      {failed ? (
        <BerryClusterFallback />
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-hidden="true"
        />
      )}
      <IOSHapticOverlay stopPropagation onTap={handleTap} />
    </div>
  );
}
