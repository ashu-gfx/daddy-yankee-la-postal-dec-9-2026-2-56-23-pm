import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ASSETS, COPY, Lang } from '../data/timelineData';
import { DYMonogram } from './DYMonogram';
import { createOptimizedRenderer, scheduleAfterDraw } from '../utils/webglUtils';

interface EntryGateProps {
  lang: Lang;
  onEnter: () => void;
}

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uOrigin;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.06;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float prog = clamp(uProgress, 0.0, 1.0);
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Aspect-corrected distance from the ENTER click origin
    vec2 p = (vUv - uOrigin) * vec2(aspect, 1.0);
    float dist = length(p);

    // Multi-octave curl-style flow distortion
    vec2 q = vec2(
      fbm(vUv * 4.5 + vec2(0.0, uTime * 0.2)),
      fbm(vUv * 4.5 + vec2(4.3, 1.7 - uTime * 0.18))
    );
    float n = fbm(vUv * 6.0 + q * 1.45 - vec2(0.0, prog * 1.6));

    // Radial shockwave crest & upward cloud sweep
    float radius = mix(-0.08, 1.95, smoothstep(0.0, 0.96, prog));
    float waveField = dist + (n - 0.5) * 0.34 - vUv.y * 0.18;
    float waveFront = smoothstep(radius - 0.14, radius + 0.14, waveField);

    // Outward liquid UV warp peaking during active dissolve
    float bell = sin(prog * 3.14159265);
    float ringPulse = exp(-pow((waveField - radius) * 7.5, 2.0)) * bell;
    vec2 dir = normalize(p + vec2(0.0001));
    vec2 warp = dir * ringPulse * 0.065 + (q - 0.5) * bell * 0.085;
    vec2 sampleUv = clamp(vUv - warp, 0.002, 0.998);

    // Subtle RGB chromatic dispersion along the expanding wavefront
    float ca = ringPulse * 0.016 + bell * 0.004;
    vec3 col = vec3(
      texture2D(uTexture, clamp(sampleUv + vec2(ca, 0.0), 0.002, 0.998)).r,
      texture2D(uTexture, sampleUv).g,
      texture2D(uTexture, clamp(sampleUv - vec2(ca, 0.0), 0.002, 0.998)).b
    );

    // Billowing bright cloud-mist bloom along the active transition edge (bridges into La Postal clouds)
    float mistBand = smoothstep(0.28, 0.0, abs(waveField - radius)) * smoothstep(0.02, 0.25, prog) * (1.0 - smoothstep(0.82, 1.0, prog));
    vec3 mistColor = mix(vec3(0.92, 0.95, 1.0), vec3(0.91, 0.93, 0.15), n * 0.18);
    col = mix(col, mistColor, mistBand * 0.55);

    float alpha = waveFront * (1.0 - smoothstep(0.90, 1.0, prog));
    gl_FragColor = vec4(col, alpha);
  }
`;

function drawCompositeEntryTexture(
  portraitImg: HTMLImageElement | null,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(512, Math.min(width, 1600));
  canvas.height = Math.max(512, Math.min(height, 1200));
  const ctx = canvas.getContext('2d')!;
  const cw = canvas.width;
  const ch = canvas.height;

  // 1. Cobalt Blue Background (#23509E)
  ctx.fillStyle = '#23509E';
  ctx.fillRect(0, 0, cw, ch);

  // 2. Centered White DY Monogram SVG Path
  ctx.save();
  const logoSize = Math.min(cw * 0.78, 780 * (cw / Math.max(width, 1)));
  const scale = logoSize / 120;
  ctx.translate(cw / 2 - logoSize / 2, ch / 2 - logoSize / 2 + ch * 0.04);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#FFFFFF';
  const p1 = new Path2D(
    'M22 18H58C76 18 86 28 84 46L78 72L102 18H116L84 86L72 106H56L66 84L44 84L38 102H22L36 58H18L22 18ZM46 34L40 58H58C64 58 68 54 70 46C72 38 68 34 60 34H46Z'
  );
  const p2 = new Path2D('M12 68H48L44 80H8L12 68Z');
  ctx.fill(p1);
  ctx.fill(p2);
  ctx.restore();

  // 3. Cutout / Feathered Portrait centered bottom
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const targetH = ch * 0.88;
    const aspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
    const targetW = targetH * aspect;
    const drawX = (cw - targetW) / 2;
    const drawY = ch - targetH;

    const pCanvas = document.createElement('canvas');
    pCanvas.width = cw;
    pCanvas.height = ch;
    const pCtx = pCanvas.getContext('2d')!;
    pCtx.drawImage(portraitImg, drawX, drawY, targetW, targetH);

    // Radial & bottom-up soft feather matching the DOM mask
    pCtx.globalCompositeOperation = 'destination-in';
    const radGrad = pCtx.createRadialGradient(
      cw / 2,
      ch * 0.58,
      Math.min(targetW, targetH) * 0.25,
      cw / 2,
      ch * 0.58,
      Math.max(targetW, targetH) * 0.56
    );
    radGrad.addColorStop(0, 'rgba(0,0,0,1)');
    radGrad.addColorStop(0.72, 'rgba(0,0,0,0.95)');
    radGrad.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = radGrad;
    pCtx.fillRect(0, 0, cw, ch);

    ctx.drawImage(pCanvas, 0, 0);
  }

  return canvas;
}

export const EntryGate: React.FC<EntryGateProps> = ({ lang, onEnter }) => {
  const gateRef = useRef<HTMLDivElement>(null);
  const webglHostRef = useRef<HTMLDivElement>(null);
  const domLayerRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const shaderStateRef = useRef<{
    active: boolean;
    progress: number;
    originX: number;
    originY: number;
    rebuildTexture: () => void;
  }>({
    active: false,
    progress: 0,
    originX: 0.5,
    originY: 0.16,
    rebuildTexture: () => {},
  });

  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const host = webglHostRef.current;
    if (!host) return;

    const { renderer, isSoftwareGl } = createOptimizedRenderer(host, true);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const initialCanvas = drawCompositeEntryTexture(
      portraitImgRef.current,
      host.clientWidth || window.innerWidth,
      host.clientHeight || window.innerHeight
    );
    const texture = new THREE.CanvasTexture(initialCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const uniforms = {
      uTexture: { value: texture },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uOrigin: { value: new THREE.Vector2(0.5, 0.16) },
      uResolution: { value: new THREE.Vector2(host.clientWidth || 1, host.clientHeight || 1) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const rebuildTexture = () => {
      if (disposed) return;
      const updated = drawCompositeEntryTexture(
        portraitImgRef.current,
        host.clientWidth || window.innerWidth,
        host.clientHeight || window.innerHeight
      );
      texture.image = updated;
      texture.needsUpdate = true;
    };
    shaderStateRef.current.rebuildTexture = rebuildTexture;

    const imgEl = portraitImgRef.current;
    if (imgEl && !imgEl.complete) {
      imgEl.addEventListener('load', rebuildTexture, { once: true });
    } else if (imgEl && imgEl.complete) {
      rebuildTexture();
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!host || disposed) return;
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      rebuildTexture();
    });
    resizeObserver.observe(host);

    const tick = () => {
      if (disposed) return;
      if (shaderStateRef.current.active) {
        const delta = Math.min(clock.getDelta(), 0.1);
        uniforms.uTime.value += delta;
        uniforms.uProgress.value = shaderStateRef.current.progress;
        uniforms.uOrigin.value.set(
          shaderStateRef.current.originX,
          shaderStateRef.current.originY
        );
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      if (imgEl) {
        imgEl.removeEventListener('load', rebuildTexture);
      }
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (exiting) return;
    setExiting(true);

    const rect = gateRef.current?.getBoundingClientRect();
    const originX = rect ? e.clientX / Math.max(rect.width, 1) : 0.5;
    const originY = rect ? 1.0 - e.clientY / Math.max(rect.height, 1) : 0.16;

    shaderStateRef.current.originX = originX;
    shaderStateRef.current.originY = originY;
    shaderStateRef.current.rebuildTexture();
    shaderStateRef.current.active = true;

    const tweenState = { progress: 0 };

    const tl = gsap.timeline({
      onComplete: onEnter,
    });

    // Cross-hand off cleanly from crisp DOM gate to the WebGL shader plane
    tl.to(
      domLayerRef.current,
      {
        opacity: 0,
        duration: 0.12,
        ease: 'none',
      },
      0
    ).to(
      tweenState,
      {
        progress: 1,
        duration: 2.2,
        ease: 'power2.inOut',
        onUpdate: () => {
          shaderStateRef.current.progress = tweenState.progress;
        },
      },
      0
    );
  };

  return (
    <div
      ref={gateRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-end overflow-hidden select-none"
      role="dialog"
      aria-label="Welcome"
    >
      {/* Three.js WebGL Shader Transition Plane (covers viewport seamlessly during exit) */}
      <div
        ref={webglHostRef}
        className={`absolute inset-0 z-30 pointer-events-none transition-opacity duration-75 ${
          exiting ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Interactive Entry Gate DOM Layer */}
      <div
        ref={domLayerRef}
        className="absolute inset-0 bg-[#23509E] flex flex-col items-center justify-end overflow-hidden"
      >
        {/* Giant White Stencil DY Emblem behind portrait */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <DYMonogram
            className="w-[78vw] max-w-[780px] h-auto opacity-95 translate-y-[4%]"
            color="#FFFFFF"
          />
        </div>

        {/* Cutout / Studio Portrait on Cobalt Blue */}
        <div className="relative z-10 w-full max-w-[540px] h-[88vh] flex items-end justify-center pointer-events-none">
          <img
            ref={portraitImgRef}
            src={ASSETS.entryPortrait}
            alt="Daddy Yankee Portrait"
            referrerPolicy="no-referrer"
            className="h-full w-auto max-w-none object-cover object-top"
            style={{
              maskImage:
                'linear-gradient(to top, black 75%, transparent 100%), radial-gradient(ellipse 68% 85% at 50% 58%, black 58%, transparent 100%)',
              WebkitMaskComposite: 'source-in',
              maskComposite: 'intersect',
            }}
          />
        </div>

        {/* Acid Yellow ENTER CTA */}
        <div className="absolute bottom-[13vh] left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={handleEnter}
            className="cta-flank-btn text-[#E8EC26] font-display text-2xl sm:text-3xl tracking-wider px-4 py-2 focus-visible:outline-2 focus-visible:outline-[#E8EC26]"
          >
            <span className="flank-line bg-[#E8EC26]" aria-hidden="true" />
            <span>{COPY.entry.enter[lang]}</span>
            <span className="flank-line bg-[#E8EC26]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
