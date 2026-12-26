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
import { triggerJarFeedback } from "@/lib/feedback";
import { createSmartRenderer, detectGraphicsProfile } from "@/lib/gpu";
import { markJarReady, waitForHeroReady } from "@/lib/sceneReady";

function linearVec(r: number, g: number, b: number) {
  const c = new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
  return vec3(c.r, c.g, c.b);
}

function createJarShadowMaterial() {
  const uPulse = uniform(0.0);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });

  const shadowTint = linearVec(0.24, 0.14, 0.1);
  const warmTint = linearVec(0.76, 0.32, 0.46);

  const evalFloor = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const d = length(p);
    const falloff = smoothstep(0.18, 0.78, d).oneMinus();
    const shadow = exp(d.mul(d).mul(-8.5)).mul(0.25).mul(falloff);
    const glow = exp(d.mul(d).mul(-5.0)).mul(uPulse).mul(0.16).mul(falloff);
    const col = mix(shadowTint, warmTint, clamp(glow.mul(2.8), 0.0, 1.0));
    const alpha = clamp(shadow.add(glow), 0.0, 0.32);
    return vec4(col, alpha);
  });

  const node = evalFloor();
  mat.colorNode = node.xyz;
  mat.opacityNode = node.w;

  return { mat, uPulse };
}

function createLabelTexture(onLoaded?: () => void): THREE.CanvasTexture | null {
  // Exact 1:1 undistorted wrap aspect ratio matching the oval jar label:
  // (2 * pi * 0.975 * 1.06) / 0.98 = 6.626  ->  2650 / 400 = 6.625
  const w = 2650;
  const h = 400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const drawFrame = (bgColor: string) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Subtle top and bottom border bands
    ctx.fillStyle = "#e6d8d0";
    ctx.fillRect(0, 14, w, 3);
    ctx.fillRect(0, h - 17, w, 3);
  };

  // Immediate crisp fallback wordmark so frame 1 is never blank
  const cx = w * 0.5;
  drawFrame("#ffffff");
  ctx.textBaseline = "middle";
  ctx.font = "800 128px 'Plus Jakarta Sans', system-ui, sans-serif";
  const leftText = "b";
  const restText = "erry";
  const leftW = ctx.measureText(leftText).width;
  const restW = ctx.measureText(restText).width;
  const startX = cx - (leftW + restW) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = "#14100f";
  ctx.fillText(leftText, startX, h * 0.5);
  ctx.fillStyle = "#c81d38";
  ctx.fillText(restText, startX + leftW, h * 0.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  // Asynchronously composite studio-quality front label graphic without distortion
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      // Sample corner pixel RGB so the 360 wrap band matches seamlessly
      let bgColor = "#ffffff";
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = 4;
      sampleCanvas.height = 4;
      const sampleCtx = sampleCanvas.getContext("2d");
      if (sampleCtx) {
        sampleCtx.drawImage(img, 0, 0, 4, 4);
        const px = sampleCtx.getImageData(0, 0, 1, 1).data;
        bgColor = `rgb(${px[0]}, ${px[1]}, ${px[2]})`;
      }

      drawFrame(bgColor);

      const maxW = 720;
      const maxH = 360;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      ctx.drawImage(img, cx - drawW / 2, (h - drawH) / 2, drawW, drawH);

      tex.needsUpdate = true;
      onLoaded?.();
    } catch {
      // Keep clean fallback wordmark
    }
  };
  img.src = "/images/jar-label.jpg";

  return tex;
}

function CocoaJarFallback({ popping = false }: { popping?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className="h-full w-full max-w-[230px] overflow-visible"
      aria-hidden="true"
    >
      <ellipse cx="110" cy="196" rx="56" ry="9" fill="#dfd2cb" />
      <g
        style={{
          transformOrigin: "110px 48px",
          transform: popping
            ? "translateY(-18px) rotate(-9deg)"
            : "translateY(0px) rotate(0deg)",
          transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <rect
          x="66"
          y="34"
          width="88"
          height="28"
          rx="7"
          fill="#fffcf9"
          stroke="#dfd2cb"
          strokeWidth="2"
        />
      </g>
      <path
        d="M58 70 C58 60, 162 60, 162 70 L166 174 C166 188, 54 188, 54 174 Z"
        fill="#4e2e22"
      />
      <rect x="55" y="96" width="110" height="62" rx="4" fill="#fffcf9" />
      <text
        x="110"
        y="131"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontWeight="800"
        fontSize="28"
        fill="#1a1211"
      >
        b<tspan fill="#c41e4a">erry</tspan>
      </text>
      <text
        x="110"
        y="149"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontSize="8"
        fill="#6d5f5b"
        letterSpacing="1.5"
      >
        HAZELNUT · BERRY
      </text>
    </svg>
  );
}

type Props = {
  immediate?: boolean;
  interactive?: boolean;
  className?: string;
};

/**
 * Lightweight procedural Three.js + TSL Hazelnut Cocoa Jar sculpture
 * inspired by the Sketchfab Nutella jar aesthetic with smooth oval profile
 * and a centered front-facing label.
 */
export function CocoaJar3D({
  immediate = false,
  interactive = true,
  className = "h-[250px] w-full max-w-[340px] sm:h-[310px]",
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const popRef = useRef<(() => void) | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [svgPopping, setSvgPopping] = useState(false);

  const handleTap = () => {
    if (!interactive) return;
    triggerJarFeedback();
    popRef.current?.();
    setSvgPopping(true);
    if (popTimerRef.current !== null) {
      window.clearTimeout(popTimerRef.current);
    }
    popTimerRef.current = window.setTimeout(() => {
      setSvgPopping(false);
      popTimerRef.current = null;
    }, 260);
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let disposed = false;
    let raf = 0;
    let inView = immediate;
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
        if (!immediate) {
          await waitForHeroReady(1800);
          if (disposed) return;
        }

        const profile = await detectGraphicsProfile();
        if (disposed) return;
        if (profile.backend === "none") {
          setFailed(true);
          markJarReady();
          return;
        }

        const init = await createSmartRenderer(canvas, profile);
        if (disposed) {
          init?.renderer.dispose();
          return;
        }
        if (!init) {
          setFailed(true);
          markJarReady();
          return;
        }

        const { renderer } = init;
        rendererRef = renderer;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
        camera.position.set(0, 0.48, 5.85);
        camera.lookAt(0, 0.08, 0);

        const hemi = new THREE.HemisphereLight("#fff7f2", "#ccb7ae", 1.9);
        const key = new THREE.DirectionalLight("#fff3eb", 2.25);
        key.position.set(2.8, 4.0, 4.2);
        const rim = new THREE.DirectionalLight("#f9c9df", 1.35);
        rim.position.set(-3.4, 1.8, -2.2);
        scene.add(hemi, key, rim);

        const geometries: THREE.BufferGeometry[] = [];
        const materials: THREE.Material[] = [];
        const textures: THREE.Texture[] = [];

        // Soft floor shadow
        const shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
        const shadow = createJarShadowMaterial();
        const shadowMesh = new THREE.Mesh(shadowGeo, shadow.mat);
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = -1.24;
        scene.add(shadowMesh);
        geometries.push(shadowGeo);
        materials.push(shadow.mat);

        const root = new THREE.Group();
        scene.add(root);

        const bodyGroup = new THREE.Group();
        root.add(bodyGroup);

        // Smooth iconic rounded-shoulder jar profile (SplineCurve -> LatheGeometry)
        const jarControlPoints = [
          new THREE.Vector2(0.0, -1.1),
          new THREE.Vector2(0.72, -1.1),
          new THREE.Vector2(0.9, -0.98),
          new THREE.Vector2(0.96, -0.72),
          new THREE.Vector2(0.96, -0.15),
          new THREE.Vector2(0.96, 0.28),
          new THREE.Vector2(0.88, 0.56),
          new THREE.Vector2(0.68, 0.72),
          new THREE.Vector2(0.64, 0.86),
          new THREE.Vector2(0.0, 0.86),
        ];
        const smoothCurve = new THREE.SplineCurve(jarControlPoints);
        const smoothPoints = smoothCurve.getPoints(48);
        const jarGeo = new THREE.LatheGeometry(smoothPoints, 64);

        const cocoaMat = new THREE.MeshStandardNodeMaterial({
          color: new THREE.Color("#49291e"),
          roughness: 0.22,
          metalness: 0.06,
        });
        const uSheen = uniform(0.32);
        const cocoaRim = linearVec(0.88, 0.56, 0.44);
        cocoaMat.emissiveNode = Fn(() => {
          const ndotv = clamp(
            dot(normalize(normalView), normalize(positionViewDirection)),
            0.0,
            1.0,
          );
          const f = pow(float(1.0).sub(ndotv), 3.0);
          return cocoaRim.mul(f).mul(uSheen);
        })();

        const jarMesh = new THREE.Mesh(jarGeo, cocoaMat);
        jarMesh.scale.set(1.06, 1.0, 0.8);
        bodyGroup.add(jarMesh);
        geometries.push(jarGeo);
        materials.push(cocoaMat);

        // Wrapped satin ivory label facing dead-center (+Z camera at rotation.y = Math.PI)
        let redrawOnce: (() => void) | null = null;
        const labelTex = createLabelTexture(() => {
          redrawOnce?.();
        });
        if (labelTex) textures.push(labelTex);
        const labelGeo = new THREE.CylinderGeometry(
          0.975,
          0.975,
          0.98,
          64,
          1,
          true,
        );
        const labelMat = new THREE.MeshStandardNodeMaterial({
          color: new THREE.Color("#ffffff"),
          map: labelTex ?? null,
          roughness: 0.62,
          metalness: 0.0,
        });
        const labelMesh = new THREE.Mesh(labelGeo, labelMat);
        labelMesh.position.y = -0.18;
        labelMesh.rotation.y = Math.PI;
        labelMesh.scale.set(1.06, 1.0, 0.8);
        bodyGroup.add(labelMesh);
        geometries.push(labelGeo);
        materials.push(labelMat);

        // Porcelain-cream screw cap with molded ribs
        const capGroup = new THREE.Group();
        capGroup.position.y = 0.96;
        capGroup.scale.set(1.02, 1.0, 0.86);
        const capGeo = new THREE.CylinderGeometry(0.7, 0.72, 0.34, 48);
        const capMat = new THREE.MeshStandardNodeMaterial({
          color: new THREE.Color("#faf4ef"),
          roughness: 0.4,
          metalness: 0.02,
        });
        const capMesh = new THREE.Mesh(capGeo, capMat);
        capGroup.add(capMesh);

        const ribGeo = new THREE.BoxGeometry(0.032, 0.28, 0.05);
        const ribCount = 32;
        const ribs = new THREE.InstancedMesh(ribGeo, capMat, ribCount);
        const ribDummy = new THREE.Object3D();
        for (let i = 0; i < ribCount; i++) {
          const angle = (i / ribCount) * Math.PI * 2;
          ribDummy.position.set(
            Math.cos(angle) * 0.7,
            0,
            Math.sin(angle) * 0.7,
          );
          ribDummy.rotation.y = -angle;
          ribDummy.updateMatrix();
          ribs.setMatrixAt(i, ribDummy.matrix);
        }
        ribs.instanceMatrix.needsUpdate = true;
        capGroup.add(ribs);
        root.add(capGroup);
        geometries.push(capGeo, ribGeo);
        materials.push(capMat);

        let targetRotY = 0;
        let targetRotX = 0;
        let popEnergy = 0;
        let capJumpY = 0;
        let capVelY = 0;
        let capSpinAngle = 0;
        let capSpinVel = 0;
        let capTiltDir = 1;
        let bodySquash = 0;
        let bodySquashVel = 0;
        let bodyTwist = 0;
        let bodyTwistVel = 0;
        const GRAVITY = 13.5;

        popRef.current = () => {
          popEnergy = 1.0;
          capTiltDir = -capTiltDir;
          capVelY = Math.min(4.6, Math.max(3.4, capVelY * 0.35 + 3.55));
          capSpinVel = capTiltDir * 9.5;
          bodySquashVel = -2.4;
          bodyTwistVel = -capTiltDir * 3.8;
        };

        const onPointerMove = (e: PointerEvent) => {
          const rect = wrap.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          targetRotY = nx * 0.65;
          targetRotX = ny * 0.28;
        };
        const onPointerLeave = () => {
          targetRotX = 0;
          targetRotY = 0;
        };
        wrap.addEventListener("pointermove", onPointerMove, { passive: true });
        wrap.addEventListener("pointerleave", onPointerLeave, {
          passive: true,
        });

        const resize = () => {
          const w = wrap.clientWidth || 300;
          const h = wrap.clientHeight || 280;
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

        const reducedMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        )?.matches;

        let prevFrameMs = performance.now();

        const renderFrame = (elapsed: number, nowMs = performance.now()) => {
          const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevFrameMs) / 1000));
          prevFrameMs = nowMs;

          if (popEnergy > 0.001) {
            popEnergy *= Math.exp(-5.2 * dt);
          } else {
            popEnergy = 0;
          }

          // Cap vertical jump + gravity + soft rim landing bounce
          capVelY -= GRAVITY * dt;
          capJumpY += capVelY * dt;
          if (capJumpY > 0.6) {
            capJumpY = 0.6;
            if (capVelY > 0) capVelY = 0;
          }
          if (capJumpY <= 0) {
            capJumpY = 0;
            if (capVelY < -0.65) {
              capVelY = -capVelY * 0.28;
              bodySquashVel -= 1.0;
            } else {
              capVelY = 0;
            }
          }

          // Cap spin damping
          capSpinAngle += capSpinVel * dt;
          capSpinVel *= Math.exp(-4.5 * dt);
          if (Math.abs(capSpinVel) < 0.01) capSpinVel = 0;

          // Jar body squash-and-stretch and twist springs
          bodySquashVel += (-85 * bodySquash - 11 * bodySquashVel) * dt;
          bodySquash = Math.max(
            -0.14,
            Math.min(0.14, bodySquash + bodySquashVel * dt),
          );
          bodyTwistVel += (-65 * bodyTwist - 10 * bodyTwistVel) * dt;
          bodyTwist += bodyTwistVel * dt;

          const sway = reducedMotion
            ? 0
            : immediate
              ? Math.sin(elapsed * 1.45) * 0.28
              : Math.sin(elapsed * 1.1) * 0.12;
          root.rotation.y += (sway + targetRotY - root.rotation.y) * 0.08;
          root.rotation.x += (targetRotX - root.rotation.x) * 0.08;
          root.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.05;

          bodyGroup.scale.set(
            1 - bodySquash * 0.45,
            1 + bodySquash,
            1 - bodySquash * 0.45,
          );
          bodyGroup.rotation.y = bodyTwist;

          // Playful lid jump, spin & tilt (gentle idle bob when resting in loader)
          const loaderLidBob =
            immediate && !reducedMotion && capJumpY === 0
              ? Math.max(0, Math.sin(elapsed * 2.4)) * 0.045
              : 0;
          capGroup.position.y =
            0.96 + capJumpY + loaderLidBob + Math.max(0, bodySquash * 0.35);
          capGroup.rotation.y = capSpinAngle;
          capGroup.rotation.z =
            capTiltDir * Math.sin(popEnergy * Math.PI * 2.5) * popEnergy * 0.24;
          capGroup.rotation.x =
            Math.sin(popEnergy * Math.PI * 2.0) * popEnergy * 0.12;

          uSheen.value = 0.32 + popEnergy * 0.65;
          shadow.uPulse.value = popEnergy;

          renderer.render(scene, camera);
        };

        renderFrame(0, prevFrameMs);
        markJarReady();

        const startTime = performance.now();
        redrawOnce = () => {
          if (!disposed) {
            const now = performance.now();
            renderFrame((now - startTime) / 1000, now);
          }
        };
        const loop = () => {
          if (disposed || !inView || !tabVisible) {
            raf = 0;
            return;
          }
          const now = performance.now();
          renderFrame((now - startTime) / 1000, now);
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
          textures.forEach((t) => t.dispose());
        };
      } catch {
        if (!disposed) setFailed(true);
        markJarReady();
      }
    })();

    return () => {
      disposed = true;
      popRef.current = null;
      if (popTimerRef.current !== null) {
        window.clearTimeout(popTimerRef.current);
        popTimerRef.current = null;
      }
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
  }, [immediate]);

  if (!interactive) {
    return (
      <div
        ref={wrapRef}
        className={`relative mx-auto flex select-none items-center justify-center ${className}`}
        aria-hidden="true"
      >
        {failed ? (
          <CocoaJarFallback />
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full" />
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      role="button"
      tabIndex={0}
      data-feedback="custom"
      aria-label="Interactive 3D hazelnut cocoa jar — tap for pop"
      onClick={handleTap}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleTap();
        }
      }}
      className={`relative mx-auto flex cursor-pointer touch-manipulation select-none items-center justify-center focus:outline-none ${className}`}
    >
      {failed ? (
        <CocoaJarFallback popping={svgPopping} />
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
