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

function createSparkNodeMaterial() {
  const uBurst = uniform(0.0);
  const mat = new THREE.MeshBasicNodeMaterial({
    toneMapped: false,
  });

  // Pure TSL faceted jewel-spark multiplier across WebGPU & WebGL2.
  // NodeMaterial multiplies colorNode by each instance's berry-ruby / berry-gold /
  // violet-plum color, preserving vivid chroma on both light and dark themes.
  mat.colorNode = Fn(() => {
    const ndotv = clamp(
      dot(normalize(normalView), normalize(positionViewDirection)),
      0.0,
      1.0,
    );
    const facetRim = pow(float(1.0).sub(ndotv), 2.1);
    const facetGlint = pow(ndotv, 4.5);
    const energy = float(0.96)
      .add(facetRim.mul(0.42))
      .add(facetGlint.mul(0.28))
      .add(uBurst.mul(0.65));
    return vec3(energy);
  })();

  return { mat, uBurst };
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

        // FlowGen-inspired TSL diamond/pixel spark particle system
        // (ambient upward-drifting orbital sparks + radial shatter burst on tap & mount reveal)
        const sparkCount =
          profile.tier === "high" ? 90 : profile.tier === "medium" ? 60 : 36;
        const ambientCount =
          profile.tier === "high" ? 38 : profile.tier === "medium" ? 26 : 16;
        const tapBurstCount =
          profile.tier === "high" ? 58 : profile.tier === "medium" ? 40 : 24;
        const revealBurstCount =
          profile.tier === "high" ? 32 : profile.tier === "medium" ? 22 : 14;

        const sparkGeo = new THREE.OctahedronGeometry(1, 0);
        const sparkShader = createSparkNodeMaterial();
        const sparksMesh = new THREE.InstancedMesh(
          sparkGeo,
          sparkShader.mat,
          sparkCount,
        );
        sparksMesh.frustumCulled = false;
        geometries.push(sparkGeo);
        materials.push(sparkShader.mat);

        const rubyDeep = new THREE.Color("#e0457b");
        const rubyBright = new THREE.Color("#ff6fa3");
        const berryGold = new THREE.Color("#f5a962");
        const warmGold = new THREE.Color("#ffcf87");
        const violetPlum = new THREE.Color("#8b5cf6");
        const softViolet = new THREE.Color("#a78bfa");
        const tmpCol = new THREE.Color();
        const dummy = new THREE.Object3D();

        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();

        // Crisp diamond shard & pixel-spark proportions
        const sparkShapes = Array.from({ length: sparkCount }, (_, i) => {
          const isPixelDiamond = i % 3 === 0;
          return isPixelDiamond
            ? { ax: 0.92, ay: 0.96, az: 0.92 }
            : { ax: 0.68, ay: 1.34, az: 0.68 };
        });

        for (let i = 0; i < sparkCount; i++) {
          sparksMesh.setMatrixAt(i, dummy.matrix);
          const bucket = (i * 11) % 20;
          if (bucket < 4) {
            tmpCol.copy(violetPlum).lerp(softViolet, ((i * 7) % 10) / 10);
          } else if (bucket < 10) {
            tmpCol.copy(berryGold).lerp(warmGold, ((i * 5) % 10) / 10);
          } else {
            tmpCol.copy(rubyDeep).lerp(rubyBright, ((i * 3) % 10) / 10);
          }
          sparksMesh.setColorAt(i, tmpCol);
        }
        sparksMesh.instanceMatrix.needsUpdate = true;
        if (sparksMesh.instanceColor) {
          sparksMesh.instanceColor.needsUpdate = true;
        }
        scene.add(sparksMesh);

        const ambientSeeds = Array.from({ length: ambientCount }, (_, i) => ({
          angle: (i / ambientCount) * Math.PI * 2 + (i % 3) * 0.35,
          radius: 1.06 + (i % 5) * 0.145,
          phase: ((i * 0.61803398875) % 1 + 1) % 1,
          riseSpeed: 0.085 + (i % 4) * 0.022,
          orbitSpeed: 0.24 + (i % 5) * 0.055,
          baseScale: 0.024 + (i % 4) * 0.0065,
          twinkleSpeed: 2.1 + (i % 5) * 0.45,
          tiltX: (i % 7) * 0.45,
          tiltZ: ((i + 2) % 5) * 0.38,
          spinX: (i % 2 === 0 ? 1 : -1) * (0.9 + (i % 4) * 0.35),
          spinY: (i % 3 === 0 ? -1 : 1) * (1.2 + (i % 3) * 0.45),
        }));

        const sparkMode = new Uint8Array(sparkCount); // 0 = ambient/idle, 1 = shatter burst
        const sparkPos = new Float32Array(sparkCount * 3);
        const sparkVel = new Float32Array(sparkCount * 3);
        const sparkRot = new Float32Array(sparkCount * 3);
        const sparkRotVel = new Float32Array(sparkCount * 3);
        const sparkLife = new Float32Array(sparkCount);
        const sparkLifeRate = new Float32Array(sparkCount);
        const sparkBurstScale = new Float32Array(sparkCount);
        const sparkReenter = new Float32Array(sparkCount).fill(1);
        let burstCursor = ambientCount % sparkCount;

        let targetRotX = 0;
        let targetRotY = 0;
        let bounceEnergy = 0;
        let burstFlash = 0;
        let twistImpulse = 0;

        const reducedMotion = Boolean(
          window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
        );

        const triggerShatter = (kind: "tap" | "reveal") => {
          if (reducedMotion) {
            if (kind === "tap") {
              bounceEnergy = 0.28;
              burstFlash = 0.5;
            }
            return;
          }

          const isReveal = kind === "reveal";
          const count = isReveal ? revealBurstCount : tapBurstCount;
          const speedMult = isReveal ? 0.64 : 1.0;

          bounceEnergy = isReveal ? Math.max(bounceEnergy, 0.36) : 1.0;
          burstFlash = isReveal ? Math.max(burstFlash, 0.65) : 1.0;
          if (!isReveal) {
            twistImpulse = (Math.random() > 0.5 ? 1 : -1) * 0.42;
          }

          const originY = root.position.y + 0.04;

          for (let k = 0; k < count; k++) {
            const idx = burstCursor;
            burstCursor = (idx + 1) % sparkCount;
            const i3 = idx * 3;

            const theta = Math.random() * Math.PI * 2;
            const elev = -0.32 + Math.random() * 1.24;
            const clampedY = Math.max(-0.4, Math.min(0.92, elev));
            const ring = Math.sqrt(Math.max(0.06, 1 - clampedY * clampedY));
            const dx = Math.cos(theta) * ring;
            const dy = clampedY;
            const dz = Math.sin(theta) * ring;

            const spawnR = 0.14 + Math.random() * 0.32;
            sparkPos[i3] = dx * spawnR;
            sparkPos[i3 + 1] = originY + dy * spawnR;
            sparkPos[i3 + 2] = 0.06 + dz * spawnR;

            const speed = (2.05 + Math.random() * 2.15) * speedMult;
            sparkVel[i3] = dx * speed;
            sparkVel[i3 + 1] =
              (dy * speed + 0.9 + Math.random() * 1.25) * speedMult;
            sparkVel[i3 + 2] = dz * speed;

            sparkRot[i3] = Math.random() * Math.PI * 2;
            sparkRot[i3 + 1] = Math.random() * Math.PI * 2;
            sparkRot[i3 + 2] = Math.random() * Math.PI * 2;

            sparkRotVel[i3] = (Math.random() - 0.5) * 14;
            sparkRotVel[i3 + 1] = (Math.random() - 0.5) * 14;
            sparkRotVel[i3 + 2] = (Math.random() - 0.5) * 14;

            sparkLife[idx] = 0;
            sparkLifeRate[idx] = isReveal
              ? 0.8 + Math.random() * 0.32
              : 0.72 + Math.random() * 0.42;
            sparkBurstScale[idx] =
              (0.032 + Math.random() * 0.026) * (isReveal ? 0.88 : 1.0);
            sparkMode[idx] = 1;
            sparkReenter[idx] = 0;
          }
        };

        bounceRef.current = () => {
          triggerShatter("tap");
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
          const w = Math.max(wrap.clientWidth || 320, 1);
          const h = Math.max(wrap.clientHeight || 280, 1);
          renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, profile.maxDpr),
          );
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(wrap);

        const renderFrame = (elapsed: number, dt: number): boolean => {
          if (bounceEnergy > 0.001) {
            bounceEnergy *= Math.exp(-5.8 * dt);
          } else {
            bounceEnergy = 0;
          }

          if (burstFlash > 0.001) {
            burstFlash *= Math.exp(-3.4 * dt);
          } else {
            burstFlash = 0;
          }

          if (Math.abs(twistImpulse) > 0.001) {
            twistImpulse *= Math.exp(-6.5 * dt);
          } else {
            twistImpulse = 0;
          }

          const squash = reducedMotion
            ? 0
            : Math.sin(bounceEnergy * Math.PI * 3.0) * bounceEnergy * 0.14;
          root.scale.set(1 + squash, 1 - squash * 0.85, 1 + squash);

          const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.65) * 0.08;
          root.position.y =
            floatY + (reducedMotion ? 0 : bounceEnergy * 0.18);

          const idleSpin = reducedMotion ? 0.25 : elapsed * 0.28;
          const rotLerp = dt > 0 ? 1 - Math.exp(-5.0 * dt) : 1;
          root.rotation.y +=
            (idleSpin + targetRotY + twistImpulse - root.rotation.y) * rotLerp;
          root.rotation.x += (targetRotX - root.rotation.x) * rotLerp;

          berryMat.uGlow.value = 0.35 + bounceEnergy * 0.65;
          berryDarkMat.uGlow.value = 0.32 + bounceEnergy * 0.55;
          blueMat.uGlow.value = 0.3 + bounceEnergy * 0.45;
          shadow.uPulse.value = Math.max(bounceEnergy, burstFlash * 0.7);
          sparkShader.uBurst.value = burstFlash;

          const drag = dt > 0 ? Math.exp(-1.95 * dt) : 1;

          for (let i = 0; i < sparkCount; i++) {
            const shape = sparkShapes[i];

            if (sparkMode[i] === 1) {
              const i3 = i * 3;
              if (dt > 0) {
                sparkVel[i3] *= drag;
                sparkVel[i3 + 1] = sparkVel[i3 + 1] * drag - 5.4 * dt;
                sparkVel[i3 + 2] *= drag;

                sparkPos[i3] += sparkVel[i3] * dt;
                sparkPos[i3 + 1] += sparkVel[i3 + 1] * dt;
                sparkPos[i3 + 2] += sparkVel[i3 + 2] * dt;

                if (sparkPos[i3 + 1] < -1.12) {
                  sparkPos[i3 + 1] = -1.12;
                  sparkVel[i3] *= 0.86;
                  sparkVel[i3 + 1] *= -0.42;
                  sparkVel[i3 + 2] *= 0.86;
                  sparkRotVel[i3] *= 0.75;
                  sparkRotVel[i3 + 1] *= 0.75;
                  sparkRotVel[i3 + 2] *= 0.75;
                }

                sparkRot[i3] += sparkRotVel[i3] * dt;
                sparkRot[i3 + 1] += sparkRotVel[i3 + 1] * dt;
                sparkRot[i3 + 2] += sparkRotVel[i3 + 2] * dt;
              }

              const nextLife = sparkLife[i] + dt * sparkLifeRate[i];
              sparkLife[i] = nextLife;

              if (nextLife >= 1.0) {
                sparkMode[i] = 0;
                sparkReenter[i] = 0;
                dummy.position.set(0, -10, 0);
                dummy.scale.setScalar(0.0001);
                dummy.updateMatrix();
                sparksMesh.setMatrixAt(i, dummy.matrix);
                continue;
              }

              const popIn = THREE.MathUtils.smoothstep(nextLife, 0.0, 0.08);
              const fadeOut =
                1 - THREE.MathUtils.smoothstep(nextLife, 0.52, 1.0);
              const sc = Math.max(
                0.0001,
                sparkBurstScale[i] * popIn * fadeOut,
              );

              dummy.position.set(
                sparkPos[i3],
                sparkPos[i3 + 1],
                sparkPos[i3 + 2],
              );
              dummy.rotation.set(
                sparkRot[i3],
                sparkRot[i3 + 1],
                sparkRot[i3 + 2],
              );
              dummy.scale.set(sc * shape.ax, sc * shape.ay, sc * shape.az);
              dummy.updateMatrix();
              sparksMesh.setMatrixAt(i, dummy.matrix);
            } else if (i < ambientCount) {
              const s = ambientSeeds[i];
              if (sparkReenter[i] < 1) {
                sparkReenter[i] = Math.min(1, sparkReenter[i] + dt * 1.55);
              }
              const reenterEase = THREE.MathUtils.smoothstep(
                sparkReenter[i],
                0.0,
                1.0,
              );

              const riseT = reducedMotion
                ? s.phase
                : (s.phase + elapsed * s.riseSpeed) % 1;
              const yOffset = -0.88 + riseT * 2.04;
              const angle =
                s.angle + (reducedMotion ? 0 : elapsed * s.orbitSpeed);
              const breathe = reducedMotion
                ? 0
                : Math.sin(elapsed * 1.35 + i) * 0.08;
              const radius =
                s.radius + breathe + (reducedMotion ? 0 : bounceEnergy * 0.16);

              const edgeFade = reducedMotion
                ? 1
                : THREE.MathUtils.smoothstep(riseT, 0.0, 0.18) *
                  (1 - THREE.MathUtils.smoothstep(riseT, 0.78, 1.0));
              const twinkle = reducedMotion
                ? 1
                : 0.88 + 0.18 * Math.sin(elapsed * s.twinkleSpeed + i * 1.7);
              const sc = Math.max(
                0.0001,
                s.baseScale * edgeFade * reenterEase * twinkle,
              );

              dummy.position.set(
                Math.cos(angle) * radius,
                floatY + yOffset,
                Math.sin(angle) * radius,
              );
              dummy.rotation.set(
                s.tiltX + (reducedMotion ? 0 : elapsed * s.spinX),
                angle * 0.8 + (reducedMotion ? 0 : elapsed * s.spinY),
                s.tiltZ,
              );
              dummy.scale.set(sc * shape.ax, sc * shape.ay, sc * shape.az);
              dummy.updateMatrix();
              sparksMesh.setMatrixAt(i, dummy.matrix);
            }
          }
          sparksMesh.instanceMatrix.needsUpdate = true;

          try {
            renderer.render(scene, camera);
            return true;
          } catch {
            if (!disposed) setFailed(true);
            return false;
          }
        };

        let elapsed = 0;
        let lastNow = performance.now();

        const stopLoop = () => {
          if (raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
          }
        };

        const loop = (now: number) => {
          if (disposed || !inView || !tabVisible) {
            raf = 0;
            return;
          }
          const dt = Math.max(0, Math.min((now - lastNow) / 1000, 1 / 30));
          lastNow = Math.max(lastNow, now);
          elapsed += dt;

          if (!renderFrame(elapsed, dt)) {
            raf = 0;
            return;
          }
          raf = window.requestAnimationFrame(loop);
        };

        const ensureLoop = () => {
          if (!raf && !disposed && inView && tabVisible) {
            lastNow = performance.now();
            raf = window.requestAnimationFrame(loop);
          }
        };

        const onVis = () => {
          tabVisible = !document.hidden;
          if (tabVisible) ensureLoop();
          else stopLoop();
        };

        let sceneCleaned = false;
        cleanupScene = () => {
          if (sceneCleaned) return;
          sceneCleaned = true;
          stopLoop();
          wrap.removeEventListener("pointermove", onPointerMove);
          wrap.removeEventListener("pointerleave", onPointerLeave);
          document.removeEventListener("visibilitychange", onVis);
          sparksMesh.dispose();
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
        };

        // Paint frame 1 immediately and signal loader readiness
        const firstFrameOk = renderFrame(0, 0);
        markHeroReady();
        if (!firstFrameOk) {
          cleanupScene();
          return;
        }

        // Gentle reveal burst on mount (skipped under prefers-reduced-motion)
        triggerShatter("reveal");

        io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            if (inView) ensureLoop();
            else stopLoop();
          },
          { threshold: 0.02 },
        );
        io.observe(wrap);

        document.addEventListener("visibilitychange", onVis);

        ensureLoop();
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
