import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ASSETS } from '../../data/timelineData';
import { createOptimizedRenderer, scheduleAfterDraw } from '../../utils/webglUtils';

interface LaPostalHeroCanvasProps {
  className?: string;
}

const bgVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const bgFragmentShader = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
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
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
    float rs = res.x / max(res.y, 1.0);
    float is = img.x / max(img.y, 1.0);
    vec2 scale = rs < is ? vec2(img.x * res.y / img.y, res.y) : vec2(res.x, img.y * res.x / img.x);
    vec2 offset = (rs < is ? vec2((scale.x - res.x) * 0.5, 0.0) : vec2(0.0, (scale.y - res.y) * 0.5)) / scale;
    return uv * res / scale + offset;
  }

  void main() {
    vec2 uv = coverUv(vUv, uResolution, uImageSize);

    // Depth-layered pointer parallax (foreground shifts slightly more than sky)
    float depthFactor = mix(0.65, 1.35, 1.0 - vUv.y);
    vec2 parallax = (uMouse - 0.5) * vec2(0.022, 0.014) * depthFactor;
    vec2 sampleUv = clamp(uv + parallax, 0.002, 0.998);

    // Dynamic surf & ocean wave caustic ripple along shoreline
    float oceanMask = smoothstep(0.47, 0.16, sampleUv.y);
    float surfWave = sin(sampleUv.y * 85.0 - uTime * 2.5 + sampleUv.x * 10.0) * 0.0022 * oceanMask;
    float pointerWave = sin(distance(vUv, uMouse) * 32.0 - uTime * 4.5) * exp(-distance(vUv, uMouse) * 5.0) * 0.003 * oceanMask;
    sampleUv.x += surfWave + pointerWave;

    vec4 tex = texture2D(uTexture, sampleUv);

    // Directional crimson motion-blur & ember trail around the two running figures
    float redMask = smoothstep(0.16, 0.40, tex.r - max(tex.g, tex.b));
    float trailA = texture2D(uTexture, clamp(sampleUv - vec2(0.010, 0.0), 0.002, 0.998)).r;
    float trailB = texture2D(uTexture, clamp(sampleUv - vec2(0.022, 0.0), 0.002, 0.998)).r;
    float trailC = texture2D(uTexture, clamp(sampleUv - vec2(0.036, 0.0), 0.002, 0.998)).r;
    float trailEnergy = max(0.0, (trailA + trailB + trailC) / 3.0 - tex.r);

    float emberNoise = fbm(sampleUv * 22.0 - vec2(uTime * 1.15, 0.0));
    vec3 color = tex.rgb;
    color.r += redMask * emberNoise * 0.12 + trailEnergy * 0.35;
    color.g *= (1.0 - redMask * 0.06);

    // Volumetric cloud edge animation & sky keying so LA POSTAL shines cleanly behind the cloud crest
    float luminance = dot(color, vec3(0.299, 0.587, 0.114));
    float isSkyBlue = smoothstep(0.07, 0.24, tex.b - tex.r) * (1.0 - smoothstep(0.64, 0.84, luminance));

    float cloudDrift = fbm(vUv * 4.8 + vec2(uTime * 0.055, -uTime * 0.018));
    float cloudWisp = smoothstep(0.46, 0.85, luminance + (cloudDrift - 0.5) * 0.11);

    float topFade = smoothstep(0.96, 0.50, vUv.y);
    float skyAlpha = mix(1.0, 0.0, isSkyBlue * smoothstep(0.46, 0.86, vUv.y));
    float alpha = clamp(max(cloudWisp * topFade * 1.18, 1.0 - isSkyBlue) * smoothstep(1.0, 0.80, vUv.y), 0.0, 1.0);
    alpha = mix(1.0, alpha, smoothstep(0.36, 0.60, vUv.y));

    gl_FragColor = vec4(color, alpha * skyAlpha + (1.0 - skyAlpha) * cloudWisp * 0.92);
  }
`;

// GPU Particle Motion-Streak Shader for the crimson running silhouettes
const particleVertexShader = `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform vec2 uMouse;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    vec3 pos = position;

    // Horizontal motion-blur trail looping behind the two runners
    float life = fract(aSeed + uTime * (0.28 + aSeed * 0.25));
    pos.x -= life * 0.22;
    pos.y += sin(uTime * 2.2 + aSeed * 18.0) * 0.018 + (life * 0.035);

    // Subtle interactive pointer repulsion
    vec2 p2 = pos.xy * 0.5 + 0.5;
    float d = distance(p2, uMouse);
    pos.xy += normalize(p2 - uMouse + 0.0001) * exp(-d * 7.0) * 0.04;

    vAlpha = sin(life * 3.14159265) * (0.35 + 0.45 * fract(aSeed * 7.13));

    gl_Position = vec4(pos, 1.0);
    gl_PointSize = aSize * (1.0 - life * 0.45);
  }
`;

const particleFragmentShader = `
  precision mediump float;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    // Elongate horizontally to match directional motion blur
    c.x *= 0.48;
    float dist = length(c);
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, dist);
    vec3 crimson = mix(vec3(0.86, 0.14, 0.11), vec3(1.0, 0.32, 0.22), fract(vSeed * 13.7));
    gl_FragColor = vec4(crimson, soft * vAlpha * 0.65);
  }
`;

export const LaPostalHeroCanvas: React.FC<LaPostalHeroCanvasProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { renderer, isSoftwareGl } = createOptimizedRenderer(container, true);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexture: { value: new THREE.Texture() },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(container.clientWidth || 1, container.clientHeight || 1) },
      uImageSize: { value: new THREE.Vector2(1400, 1050) },
    };

    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: bgVertexShader,
      fragmentShader: bgFragmentShader,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const bgGeometry = new THREE.PlaneGeometry(2, 2);
    const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    scene.add(bgMesh);

    // GPU Crimson Ember / Motion-Streak Particles around the two runners (lower center-left & center)
    const particleCount = isSoftwareGl ? 180 : 420;
    const positions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Cluster around runner 1 (x ~ -0.18) and runner 2 (x ~ 0.12), y between -0.62 and -0.10
      const runnerCenter = i % 2 === 0 ? -0.16 : 0.12;
      positions[i * 3] = runnerCenter + (Math.random() - 0.5) * 0.24;
      positions[i * 3 + 1] = -0.58 + Math.random() * 0.46;
      positions[i * 3 + 2] = 0;
      seeds[i] = Math.random();
      sizes[i] = (isSoftwareGl ? 7 : 10) + Math.random() * 14;
    }

    const pGeometry = new THREE.BufferGeometry();
    pGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    pGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const pUniforms = {
      uTime: uniforms.uTime,
      uMouse: uniforms.uMouse,
    };

    const pMaterial = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: pUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const particles = new THREE.Points(pGeometry, pMaterial);
    scene.add(particles);

    let disposed = false;
    const loader = new THREE.TextureLoader();
    const loadedTex = loader.load(ASSETS.laPostalBeach, (tex) => {
      if (disposed) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      uniforms.uTexture.value = tex;
      if (tex.image) {
        uniforms.uImageSize.value.set(tex.image.width || 1400, tex.image.height || 1050);
      }
      renderer.render(scene, camera);
    });

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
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
      uniforms.uMouse.value.lerp(targetMouse, 0.08);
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
      window.removeEventListener('pointermove', onPointerMove);
      bgGeometry.dispose();
      bgMaterial.dispose();
      pGeometry.dispose();
      pMaterial.dispose();
      loadedTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className={`pointer-events-none ${className}`} />;
};
