import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createOptimizedRenderer, scheduleAfterDraw } from '../utils/webglUtils';

gsap.registerPlugin(ScrollTrigger);

interface BrushPortal1995Props {
  title: string;
  body: string;
}

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// GLSL Polar-Coordinate Hand-Painted Cobalt Brushstroke Vortex Shader (00:20 - 00:23)
const fragmentShader = `
  precision highp float;
  uniform float uProgress;
  uniform float uTime;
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Paint bristle texture in polar space
    float rot = angle + uProgress * 1.35 + uTime * 0.08;
    float bristle = fbm(vec2(r * 16.0 - uProgress * 4.0, rot * 3.5));
    float rough = fbm(vec2(r * 7.0, rot * 2.0 + 3.1));

    // Core expanding cobalt flood portal
    float coreRadius = mix(0.11, 1.45, smoothstep(0.08, 0.92, uProgress));
    float coreEdge = r + (rough - 0.5) * 0.055;
    float coreMask = smoothstep(coreRadius + 0.012, coreRadius - 0.012, coreEdge);

    // Concentric swirling hand-painted brushstroke rings around the core (00:20 - 00:21)
    float ringScale = mix(1.0, 2.75, uProgress);
    float rScaled = r / ringScale;

    float ring1Dist = abs(rScaled - 0.21 + (rough - 0.5) * 0.025);
    float ring1Gap = smoothstep(0.24, 0.42, fbm(vec2(rot * 1.8, 1.0)));
    float ring1 = smoothstep(0.026, 0.010, ring1Dist) * ring1Gap;

    float ring2Dist = abs(rScaled - 0.30 + (bristle - 0.5) * 0.03);
    float ring2Gap = smoothstep(0.22, 0.40, fbm(vec2(rot * 2.2 + 4.0, 2.0)));
    float ring2 = smoothstep(0.032, 0.012, ring2Dist) * ring2Gap;

    float ring3Dist = abs(rScaled - 0.39 + (rough - 0.5) * 0.035);
    float ring3Gap = smoothstep(0.26, 0.44, fbm(vec2(rot * 1.5 + 8.0, 3.0)));
    float ring3 = smoothstep(0.024, 0.008, ring3Dist) * ring3Gap;

    float paintAlpha = clamp(max(coreMask, max(ring1, max(ring2, ring3))), 0.0, 1.0);

    // Subtle brush highlight variation in Cobalt Blue (#23509E)
    vec3 cobalt = vec3(0.137, 0.314, 0.620);
    vec3 deepCobalt = vec3(0.105, 0.255, 0.535);
    vec3 paintCol = mix(deepCobalt, cobalt, 0.55 + 0.45 * bristle);

    gl_FragColor = vec4(paintCol, paintAlpha);
  }
`;

export const BrushPortal1995: React.FC<BrushPortal1995Props> = ({ title, body }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const portalMaskRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<number>(0);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const { renderer, isSoftwareGl } = createOptimizedRenderer(host, true);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uProgress: { value: 0 },
      uTime: { value: 0 },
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

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    });
    resizeObserver.observe(host);

    let disposed = false;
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
    io.observe(host);

    const tick = () => {
      if (disposed || !isVisible) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      uniforms.uTime.value += delta;
      uniforms.uProgress.value = THREE.MathUtils.lerp(
        uniforms.uProgress.value,
        progressRef.current,
        0.22
      );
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

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top top',
          end: '+=200%',
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      // Clip the white text tightly inside the expanding central cobalt brushstroke portal
      tl.fromTo(
        portalMaskRef.current,
        { clipPath: 'circle(10% at 50% 50%)' },
        { clipPath: 'circle(110% at 50% 50%)', duration: 1.0, ease: 'power2.inOut' },
        0.05
      )
        .fromTo(
          wordRef.current,
          { scale: 0.24, opacity: 0.85 },
          { scale: 1, opacity: 1, duration: 1.0, ease: 'power2.out' },
          0.05
        )
        .fromTo(
          bodyRef.current,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
          0.62
        );
    }, wrapperRef);

    return () => {
      disposed = true;
      ctx.revert();
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      io.disconnect();
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const titleWords = title.split(' ');

  return (
    <section
      ref={wrapperRef}
      data-header-theme="light"
      className="relative w-full h-screen bg-[#ECE8DE] overflow-hidden select-none"
    >
      {/* Flanking "19   95" digits behind the expanding cobalt vortex */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <div
          className="font-display text-[#0C2F70] tracking-tight flex items-center gap-[26vw] sm:gap-[22vw]"
          style={{ fontSize: 'clamp(5rem, 14vw, 13.5rem)' }}
        >
          <span>19</span>
          <span>95</span>
        </div>
      </div>

      {/* Real-time Three.js GLSL Polar Brushstroke Vortex Canvas */}
      <div ref={canvasHostRef} className="absolute inset-0 z-10 pointer-events-none" />

      {/* Masked White Typography expanding cleanly inside the cobalt portal */}
      <div
        ref={portalMaskRef}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pointer-events-none"
      >
        <div ref={wordRef} className="text-center flex flex-col items-center">
          <div className="text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#E8EC26] mb-2 tabular-nums">
            1995
          </div>
          <h2
            className="font-display text-white tracking-tight uppercase leading-[0.82] flex flex-col items-center"
            style={{ fontSize: 'clamp(5.5rem, 20vw, 18rem)' }}
          >
            {titleWords.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </h2>
          <p
            ref={bodyRef}
            className="mt-6 sm:mt-8 max-w-xl text-base sm:text-xl leading-relaxed text-white/95 font-normal"
          >
            {body}
          </p>
        </div>
      </div>
    </section>
  );
};
