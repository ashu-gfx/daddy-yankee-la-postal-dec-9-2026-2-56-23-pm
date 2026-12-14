import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ASSETS } from '../../data/timelineData';
import { createOptimizedRenderer, scheduleAfterDraw } from '../../utils/webglUtils';

interface PortraitMorphCanvasProps {
  progressRef: React.MutableRefObject<number>;
  className?: string;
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
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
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
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Curl-like multi-octave fluid ink displacement matching 00:09 - 00:12 morph
    vec2 q = vec2(
      fbm(vUv * 4.2 + vec2(0.0, uTime * 0.14)),
      fbm(vUv * 4.2 + vec2(5.2, 1.3 - uTime * 0.12))
    );
    float n = fbm(vUv * 5.0 + q * 1.4);

    float distToMouse = distance(vUv, uMouse);
    float ripple = sin(distToMouse * 30.0 - uTime * 5.5) * exp(-distToMouse * 4.2) * 0.028 * uHover;

    float prog = smoothstep(0.05, 0.95, clamp(uProgress, 0.0, 1.0));
    float bell = sin(prog * 3.14159265);

    // Liquid shear & RGB dispersion peak mid-morph
    vec2 flow = (q - 0.5) * bell * 0.28 + ripple;
    vec2 uvA = clamp(vUv + flow, 0.002, 0.998);
    vec2 uvB = clamp(vUv - flow * 0.85, 0.002, 0.998);

    // Subtle chromatic dispersion on morph crest
    float ca = bell * 0.012;
    vec3 colA = vec3(
      texture2D(uTexA, clamp(uvA + vec2(ca, 0.0), 0.002, 0.998)).r,
      texture2D(uTexA, uvA).g,
      texture2D(uTexA, clamp(uvA - vec2(ca, 0.0), 0.002, 0.998)).b
    );
    vec3 colB = vec3(
      texture2D(uTexB, clamp(uvB + vec2(ca, 0.0), 0.002, 0.998)).r,
      texture2D(uTexB, uvB).g,
      texture2D(uTexB, clamp(uvB - vec2(ca, 0.0), 0.002, 0.998)).b
    );

    // Radial + FBM ink wash mask
    float radial = length(vUv - 0.5) * 0.45;
    float field = n * 0.68 + radial * 0.32;
    float mask = smoothstep(prog - 0.20, prog + 0.20, field);

    vec3 mixed = mix(colB, colA, mask);

    // Subtle vermilion ink bloom along active dissolve front
    float edgeBand = bell * smoothstep(0.24, 0.0, abs(mask - 0.5));
    mixed += vec3(0.85, 0.18, 0.14) * edgeBand * 0.22;

    gl_FragColor = vec4(mixed, 1.0);
  }
`;

export const PortraitMorphCanvas: React.FC<PortraitMorphCanvasProps> = ({
  progressRef,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { renderer, isSoftwareGl } = createOptimizedRenderer(container, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexA: { value: new THREE.Texture() },
      uTexB: { value: new THREE.Texture() },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    const loader = new THREE.TextureLoader();
    const texA = loader.load(ASSETS.laPostalBeach, (t) => {
      if (disposed) return;
      t.colorSpace = THREE.SRGBColorSpace;
      uniforms.uTexA.value = t;
    });
    const texB = loader.load(ASSETS.barrioPortrait, (t) => {
      if (disposed) return;
      t.colorSpace = THREE.SRGBColorSpace;
      uniforms.uTexB.value = t;
    });

    let hoverTarget = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      uniforms.uMouse.value.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      uniforms.uMouse.value.y = 1.0 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      hoverTarget = 1;
    };
    const onPointerLeave = () => {
      hoverTarget = 0;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    });
    resizeObserver.observe(container);

    let isVisible = true;
    let rafId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const io = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        if (nowVisible && !isVisible) {
          isVisible = true;
          clock.getDelta();
          tick();
        } else {
          isVisible = nowVisible;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const tick = () => {
      if (disposed || !isVisible) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      uniforms.uTime.value += delta;
      uniforms.uProgress.value = THREE.MathUtils.lerp(uniforms.uProgress.value, progressRef.current, 0.18);
      uniforms.uHover.value = THREE.MathUtils.lerp(uniforms.uHover.value, hoverTarget, 0.1);
      renderer.render(scene, camera);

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
      io.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      geometry.dispose();
      material.dispose();
      texA.dispose();
      texB.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return <div ref={containerRef} className={`w-full h-full cursor-pointer ${className}`} />;
};
