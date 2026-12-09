import { useEffect, useRef } from 'react';
import './Dither.css';

export type DitherMode = 'bayer' | 'bayer4' | 'noise' | 'none';
export type MouseEffect = 'ripple' | 'none';

export interface DitherProps {
  waveColor?: string | [number, number, number];
  backgroundColor?: string;
  ditherMode?: DitherMode;
  colorNum?: number;
  pixelSize?: number;
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  contrast?: number;
  brightness?: number;
  enableMouseInteraction?: boolean;
  mouseEffect?: MouseEffect;
  mouseRadius?: number;
  mouseStrength?: number;
  trail?: number;
  clickRipple?: boolean;
  disableAnimation?: boolean;
  paused?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

// React Bits Dither shader: Classic 2D Perlin FBM wave + 8x8 Bayer ordered dithering + smooth cursor ripple & click waves
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uWaveSpeed;
  uniform float uWaveFrequency;
  uniform float uWaveAmplitude;
  uniform vec3 uWaveColor;
  uniform vec3 uBgColor;
  uniform float uTransparentBg;
  uniform float uColorNum;
  uniform float uPixelSize;
  uniform float uContrast;
  uniform float uBrightness;
  uniform int uDitherMode;

  uniform vec2 uMousePos;
  uniform float uEnableMouse;
  uniform float uMouseRadius;
  uniform float uMouseStrength;
  uniform float uMouseActivity;

  // Up to 4 simultaneous click ripples: (x_px, y_px, age_sec, active_flag)
  uniform vec4 uRipples[4];

  // Classic 2D Perlin Noise (Stefan Gustavson)
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  float cnoise(vec2 P) {
    vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
    vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
    Pi = mod289(Pi);
    vec4 ix = Pi.xzxz;
    vec4 iy = Pi.yyww;
    vec4 fx = Pf.xzxz;
    vec4 fy = Pf.yyww;
    vec4 i = permute(permute(ix) + iy);
    vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
    vec4 gy = abs(gx) - 0.5;
    vec4 tx = floor(gx + 0.5);
    gx = gx - tx;
    vec2 g00 = vec2(gx.x, gy.x);
    vec2 g10 = vec2(gx.y, gy.y);
    vec2 g01 = vec2(gx.z, gy.z);
    vec2 g11 = vec2(gx.w, gy.w);
    vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
    g00 *= norm.x;
    g01 *= norm.y;
    g10 *= norm.z;
    g11 *= norm.w;
    float n00 = dot(g00, vec2(fx.x, fy.x));
    float n10 = dot(g10, vec2(fx.y, fy.y));
    float n01 = dot(g01, vec2(fx.z, fy.z));
    float n11 = dot(g11, vec2(fx.w, fy.w));
    vec2 fade_xy = fade(Pf.xy);
    vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
    float n_xy = mix(n_x.x, n_x.y, fade_xy.y);
    return 2.3 * n_xy;
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 1.0;
    float freq = uWaveFrequency;
    for (int i = 0; i < 4; i++) {
      value += amp * abs(cnoise(p));
      p *= freq;
      amp *= uWaveAmplitude;
    }
    return value;
  }

  float pattern(vec2 p) {
    vec2 p2 = p - uTime * uWaveSpeed;
    return fbm(p + fbm(p2));
  }

  // 8x8 Bayer Matrix lookup
  float bayer8x8(vec2 cell) {
    int x = int(mod(cell.x, 8.0));
    int y = int(mod(cell.y, 8.0));
    int index = y * 8 + x;

    float val = 0.0;
    if (index == 0) val = 0.0; else if (index == 1) val = 48.0; else if (index == 2) val = 12.0; else if (index == 3) val = 60.0;
    else if (index == 4) val = 3.0; else if (index == 5) val = 51.0; else if (index == 6) val = 15.0; else if (index == 7) val = 63.0;
    else if (index == 8) val = 32.0; else if (index == 9) val = 16.0; else if (index == 10) val = 44.0; else if (index == 11) val = 28.0;
    else if (index == 12) val = 35.0; else if (index == 13) val = 19.0; else if (index == 14) val = 47.0; else if (index == 15) val = 31.0;
    else if (index == 16) val = 8.0; else if (index == 17) val = 56.0; else if (index == 18) val = 4.0; else if (index == 19) val = 52.0;
    else if (index == 20) val = 11.0; else if (index == 21) val = 59.0; else if (index == 22) val = 7.0; else if (index == 23) val = 55.0;
    else if (index == 24) val = 40.0; else if (index == 25) val = 24.0; else if (index == 26) val = 36.0; else if (index == 27) val = 20.0;
    else if (index == 28) val = 43.0; else if (index == 29) val = 27.0; else if (index == 30) val = 39.0; else if (index == 31) val = 23.0;
    else if (index == 32) val = 2.0; else if (index == 33) val = 50.0; else if (index == 34) val = 14.0; else if (index == 35) val = 62.0;
    else if (index == 36) val = 1.0; else if (index == 37) val = 49.0; else if (index == 38) val = 13.0; else if (index == 39) val = 61.0;
    else if (index == 40) val = 34.0; else if (index == 41) val = 18.0; else if (index == 42) val = 46.0; else if (index == 43) val = 30.0;
    else if (index == 44) val = 33.0; else if (index == 45) val = 17.0; else if (index == 46) val = 45.0; else if (index == 47) val = 29.0;
    else if (index == 48) val = 10.0; else if (index == 49) val = 58.0; else if (index == 50) val = 6.0; else if (index == 51) val = 54.0;
    else if (index == 52) val = 9.0; else if (index == 53) val = 57.0; else if (index == 54) val = 5.0; else if (index == 55) val = 53.0;
    else if (index == 56) val = 42.0; else if (index == 57) val = 26.0; else if (index == 58) val = 38.0; else if (index == 59) val = 22.0;
    else if (index == 60) val = 41.0; else if (index == 61) val = 25.0; else if (index == 62) val = 37.0; else val = 21.0;

    return val / 64.0;
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 cellCoord = floor(gl_FragCoord.xy / max(uPixelSize, 1.0));
    vec2 snappedFrag = cellCoord * max(uPixelSize, 1.0) + 0.5 * max(uPixelSize, 1.0);
    vec2 uv = snappedFrag / uResolution.xy - 0.5;
    uv.x *= aspect;

    vec2 sampleUv = uv;
    float rippleBoost = 0.0;

    // Cursor hover / touch trail ripple distortion
    if (uEnableMouse > 0.5 && uMouseActivity > 0.001) {
      vec2 mouseUV = uMousePos / uResolution.xy - 0.5;
      mouseUV.x *= aspect;
      vec2 delta = uv - mouseUV;
      float dist = length(delta);
      if (dist < uMouseRadius) {
        float falloff = pow(1.0 - smoothstep(0.0, uMouseRadius, dist), 1.45);
        float wave = sin(dist * 24.0 - uTime * 5.2);
        vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);
        sampleUv += dir * wave * 0.035 * uMouseStrength * uMouseActivity * falloff;
        rippleBoost += (wave * 0.5 + 0.5) * 0.38 * uMouseStrength * uMouseActivity * falloff;
      }
    }

    // Restrained expanding click / tap ripples
    for (int i = 0; i < 4; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.5) {
        vec2 clickUV = rp.xy / uResolution.xy - 0.5;
        clickUV.x *= aspect;
        vec2 delta = uv - clickUV;
        float dist = length(delta);
        float radius = rp.z * 0.52;
        float band = exp(-pow((dist - radius) / 0.065, 2.0));
        float decay = exp(-rp.z * 2.1);
        float ringWave = sin((dist - radius) * 38.0);
        vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);
        sampleUv += dir * ringWave * 0.025 * band * decay * uMouseStrength;
        rippleBoost += band * decay * 0.48 * uMouseStrength;
      }
    }

    float f = pattern(sampleUv) + rippleBoost;

    // Apply contrast and brightness before dithering
    float scalar = clamp((f - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0);

    // Ordered Bayer / noise dithering quantized to uColorNum shades
    float threshold = 0.0;
    if (uDitherMode == 0) {
      threshold = bayer8x8(cellCoord) - 0.5;
    } else if (uDitherMode == 1) {
      threshold = bayer8x8(mod(cellCoord, 4.0)) - 0.5;
    } else if (uDitherMode == 2) {
      threshold = hash12(cellCoord + fract(uTime * 0.1)) - 0.5;
    }

    float levels = max(uColorNum - 1.0, 1.0);
    float stepSize = 1.0 / levels;
    float dithered = clamp(floor((scalar + threshold * stepSize) * levels + 0.5) / levels, 0.0, 1.0);

    if (uTransparentBg > 0.5) {
      float a = dithered;
      gl_FragColor = vec4(uWaveColor * a, a);
    } else {
      vec3 col = mix(uBgColor, uWaveColor, dithered);
      gl_FragColor = vec4(col, 1.0);
    }
  }
`;

function parseColor(input: string | [number, number, number]): {
  rgb: [number, number, number];
  transparent: boolean;
} {
  if (Array.isArray(input)) {
    return { rgb: input, transparent: false };
  }
  const s = input.trim().toLowerCase();
  if (s === 'transparent') {
    return { rgb: [0, 0, 0], transparent: true };
  }
  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16) / 255;
      const g = parseInt(hex.slice(2, 4), 16) / 255;
      const b = parseInt(hex.slice(4, 6), 16) / 255;
      return { rgb: [r, g, b], transparent: false };
    }
  }
  return { rgb: [0.522, 0.522, 0.522], transparent: false };
}

function modeToInt(mode: DitherMode): number {
  if (mode === 'bayer') return 0;
  if (mode === 'bayer4') return 1;
  if (mode === 'noise') return 2;
  return 3;
}

export default function Dither({
  waveColor = '#858585',
  backgroundColor = 'transparent',
  ditherMode = 'bayer',
  colorNum = 5,
  pixelSize = 3,
  waveSpeed = 0.025,
  waveFrequency = 2.5,
  waveAmplitude = 0.2,
  contrast = 0.75,
  brightness = -0.03,
  enableMouseInteraction = true,
  mouseEffect = 'ripple',
  mouseRadius = 0.45,
  mouseStrength = 0.7,
  trail = 0.4,
  clickRipple = true,
  disableAnimation = false,
  paused = false,
  className = '',
}: DitherProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const propsRef = useRef({
    waveColor,
    backgroundColor,
    ditherMode,
    colorNum,
    pixelSize,
    waveSpeed,
    waveFrequency,
    waveAmplitude,
    contrast,
    brightness,
    enableMouseInteraction,
    mouseEffect,
    mouseRadius,
    mouseStrength,
    trail,
    clickRipple,
    disableAnimation,
  });
  propsRef.current = {
    waveColor,
    backgroundColor,
    ditherMode,
    colorNum,
    pixelSize,
    waveSpeed,
    waveFrequency,
    waveAmplitude,
    contrast,
    brightness,
    enableMouseInteraction,
    mouseEffect,
    mouseRadius,
    mouseStrength,
    trail,
    clickRipple,
    disableAnimation,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl =
      (canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'low-power',
      }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'low-power',
      }) as WebGLRenderingContext | null);

    if (!gl) return;

    const compileShader = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('Dither shader error:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Dither program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uWaveSpeed = gl.getUniformLocation(program, 'uWaveSpeed');
    const uWaveFrequency = gl.getUniformLocation(program, 'uWaveFrequency');
    const uWaveAmplitude = gl.getUniformLocation(program, 'uWaveAmplitude');
    const uWaveColor = gl.getUniformLocation(program, 'uWaveColor');
    const uBgColor = gl.getUniformLocation(program, 'uBgColor');
    const uTransparentBg = gl.getUniformLocation(program, 'uTransparentBg');
    const uColorNum = gl.getUniformLocation(program, 'uColorNum');
    const uPixelSize = gl.getUniformLocation(program, 'uPixelSize');
    const uContrast = gl.getUniformLocation(program, 'uContrast');
    const uBrightness = gl.getUniformLocation(program, 'uBrightness');
    const uDitherMode = gl.getUniformLocation(program, 'uDitherMode');
    const uMousePos = gl.getUniformLocation(program, 'uMousePos');
    const uEnableMouse = gl.getUniformLocation(program, 'uEnableMouse');
    const uMouseRadius = gl.getUniformLocation(program, 'uMouseRadius');
    const uMouseStrength = gl.getUniformLocation(program, 'uMouseStrength');
    const uMouseActivity = gl.getUniformLocation(program, 'uMouseActivity');
    const uRipples = gl.getUniformLocation(program, 'uRipples');

    const targetMouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };
    let mouseInitialized = false;
    let targetActivity = 0;
    let smoothActivity = 0;
    let idleTimeout: number | undefined;

    const ripples = [
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
    ];
    let rippleCursor = 0;

    const clientToCanvas = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      return {
        x: (clientX - rect.left) * dpr,
        y: (rect.height - (clientY - rect.top)) * dpr,
      };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!propsRef.current.enableMouseInteraction) return;
      const pt = clientToCanvas(e.clientX, e.clientY);
      targetMouse.x = pt.x;
      targetMouse.y = pt.y;
      if (!mouseInitialized) {
        smoothMouse.x = pt.x;
        smoothMouse.y = pt.y;
        mouseInitialized = true;
      }
      targetActivity = 1;
      if (idleTimeout) window.clearTimeout(idleTimeout);
      idleTimeout = window.setTimeout(() => {
        targetActivity = 0;
      }, 1400);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!propsRef.current.enableMouseInteraction || !propsRef.current.clickRipple) return;
      const pt = clientToCanvas(e.clientX, e.clientY);
      targetMouse.x = pt.x;
      targetMouse.y = pt.y;
      targetActivity = 1;
      ripples[rippleCursor] = { x: pt.x, y: pt.y, age: 0, active: 1 };
      rippleCursor = (rippleCursor + 1) % 4;
    };

    const handlePointerLeave = () => {
      targetActivity = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(container.clientWidth * dpr));
      const h = Math.max(1, Math.round(container.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      return { w, h, dpr };
    };

    const renderSingleFrame = (timeVal: number) => {
      const { w, h, dpr } = resize();
      const cfg = propsRef.current;
      const waveRgb = parseColor(cfg.waveColor).rgb;
      const bgParsed = parseColor(cfg.backgroundColor);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uResolution, w, h);
      gl.uniform1f(uTime, timeVal);
      gl.uniform1f(uWaveSpeed, cfg.waveSpeed);
      gl.uniform1f(uWaveFrequency, cfg.waveFrequency);
      gl.uniform1f(uWaveAmplitude, cfg.waveAmplitude);
      gl.uniform3f(uWaveColor, waveRgb[0], waveRgb[1], waveRgb[2]);
      gl.uniform3f(uBgColor, bgParsed.rgb[0], bgParsed.rgb[1], bgParsed.rgb[2]);
      gl.uniform1f(uTransparentBg, bgParsed.transparent ? 1.0 : 0.0);
      gl.uniform1f(uColorNum, cfg.colorNum);
      gl.uniform1f(uPixelSize, cfg.pixelSize * dpr);
      gl.uniform1f(uContrast, cfg.contrast);
      gl.uniform1f(uBrightness, cfg.brightness);
      gl.uniform1i(uDitherMode, modeToInt(cfg.ditherMode));
      gl.uniform2f(uMousePos, smoothMouse.x, smoothMouse.y);
      gl.uniform1f(
        uEnableMouse,
        cfg.enableMouseInteraction && cfg.mouseEffect === 'ripple' ? 1.0 : 0.0
      );
      gl.uniform1f(uMouseRadius, cfg.mouseRadius);
      gl.uniform1f(uMouseStrength, cfg.mouseStrength);
      gl.uniform1f(uMouseActivity, smoothActivity);

      const rippleFlat = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        rippleFlat[i * 4] = ripples[i].x;
        rippleFlat[i * 4 + 1] = ripples[i].y;
        rippleFlat[i * 4 + 2] = ripples[i].age;
        rippleFlat[i * 4 + 3] = ripples[i].active;
      }
      gl.uniform4fv(uRipples, rippleFlat);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const ro = new ResizeObserver(() => {
      renderSingleFrame(simTime);
    });
    ro.observe(container);

    let rafId = 0;
    let simTime = 0;
    let lastTimestamp = performance.now();
    let destroyed = false;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const cfg = propsRef.current;
      if (
        !cfg.disableAnimation &&
        !prefersReduced &&
        !paused &&
        !document.hidden
      ) {
        simTime += dt;

        // Smooth trail interpolation for cursor following + natural fade-out
        const followRate = Math.max(2, 14 * (1 - Math.min(0.88, cfg.trail)));
        const k = 1 - Math.exp(-dt * followRate);
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * k;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * k;
        smoothActivity += (targetActivity - smoothActivity) * (1 - Math.exp(-dt * 4.5));

        for (let i = 0; i < 4; i++) {
          if (ripples[i].active > 0.5) {
            ripples[i].age += dt;
            if (ripples[i].age > 2.2) {
              ripples[i].active = 0;
            }
          }
        }

        renderSingleFrame(simTime);
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startOrRenderStatic = () => {
      stopLoop();
      renderSingleFrame(simTime);
      if (
        !propsRef.current.disableAnimation &&
        !prefersReduced &&
        !paused &&
        !document.hidden
      ) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      startOrRenderStatic();
    };
    const handleVisibility = () => {
      startOrRenderStatic();
    };

    reducedMotionQuery.addEventListener('change', handleMotionChange);
    document.addEventListener('visibilitychange', handleVisibility);

    startOrRenderStatic();

    return () => {
      destroyed = true;
      stopLoop();
      if (idleTimeout) window.clearTimeout(idleTimeout);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [paused]);

  return (
    <div ref={containerRef} className={`dither-container ${className}`}>
      <canvas ref={canvasRef} className="dither-canvas" aria-hidden="true" />
    </div>
  );
}
