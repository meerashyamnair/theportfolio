import { useEffect, useRef, useState } from 'react';

export interface CreationCanvasProps {
  progressRef: React.MutableRefObject<number>;
  onReady?: () => void;
}

const VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vScreenNorm;
  void main() {
    // vScreenNorm: x in [-0.5, 0.5], y in [-0.5, 0.5] (y increases downward to match image space)
    vScreenNorm = vec2(aPos.x * 0.5, -aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// 16-tap Catmull-Rom bicubic texture lookup + exact sub-pixel affine registration + smooth tone transition
// Compatible with both WebGL 2 and WebGL 1 (no extension required)
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vScreenNorm;

  uniform sampler2D uTexFull;
  uniform sampler2D uTexClose;
  uniform vec2 uFullSize;
  uniform vec2 uCloseSize;
  uniform vec2 uResolution;

  uniform float uProgress;      // Raw scroll progress 0..1
  uniform vec2 uCamCenter;      // Center in full-painting UV [0..1]
  uniform float uWorldSpanY;    // Height of viewport in full-painting UV units (1.0 = painting fills viewport height)
  uniform mat2 uCamDeform;      // Smoothly morphs closeup native orientation/aspect -> full native orientation/aspect
  uniform float uCloseupWeight; // 1.0 when zoomed in, smoothly -> 0.0 as full painting emerges
  uniform float uGradeMix;      // 0.0 = warm closeup grade, 1.0 = natural full painting grade
  uniform float uVignette;      // Subtle museum chiaroscuro vignette strength
  uniform float uEdgeFade;      // Painting outer border visibility (0 at deep zoom, 1 when full frame revealed)

  // Catmull-Rom bicubic weight helper
  vec4 cubicWeights(float v) {
    vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
    vec4 s = n * n * n;
    float x = s.x;
    float y = s.y - 4.0 * s.x;
    float z = s.z - 4.0 * s.y + 6.0 * s.x;
    float w = 6.0 - x - y - z;
    return vec4(x, y, z, w) * (1.0 / 6.0);
  }

  vec4 sampleBicubic(sampler2D tex, vec2 texCoords, vec2 texSize) {
    vec2 invTexSize = 1.0 / texSize;
    vec2 coords = texCoords * texSize - 0.5;
    vec2 fxy = fract(coords);
    coords -= fxy;

    vec4 xcubic = cubicWeights(fxy.x);
    vec4 ycubic = cubicWeights(fxy.y);

    vec4 c = coords.xxyy + vec2(-0.5, 1.5).xyxy;
    vec4 s = vec4(xcubic.xz + xcubic.yw, ycubic.xz + ycubic.yw);
    vec4 offset = c + vec4(xcubic.yw, ycubic.yw) / s;
    offset *= invTexSize.xxyy;

    vec4 sample0 = texture2D(tex, offset.xz);
    vec4 sample1 = texture2D(tex, offset.yz);
    vec4 sample2 = texture2D(tex, offset.xw);
    vec4 sample3 = texture2D(tex, offset.yw);

    float sx = s.x / (s.x + s.y);
    float sy = s.z / (s.z + s.w);

    return mix(
      mix(sample3, sample2, sx),
      mix(sample1, sample0, sx),
      sy
    );
  }

  // Tone-match full painting -> closeup warm museum palette (fitted via nonlinear optimization)
  vec3 matchFullToCloseup(vec3 c) {
    vec3 safeC = max(c, vec3(0.0001));
    float r = 0.9547 * pow(safeC.r, 0.6799) - 0.1132;
    float g = 0.7999 * pow(safeC.g, 0.9333) + 0.0342;
    float b = 0.8522 * pow(safeC.b, 0.7839) - 0.0567;
    return clamp(vec3(r, g, b), 0.0, 1.0);
  }

  // Tone-match closeup -> full painting luminous palette
  vec3 matchCloseupToFull(vec3 c) {
    vec3 safeC = max(c, vec3(0.0001));
    float r = 1.1907 * pow(safeC.r, 1.2092) + 0.0241;
    float g = 1.2576 * pow(safeC.g, 1.0156) - 0.0522;
    float b = 1.2464 * pow(safeC.b, 1.2162) + 0.0523;
    return clamp(vec3(r, g, b), 0.0, 1.0);
  }

  // Subtle organic fresco/film micro-grain
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float screenAspect = uResolution.x / max(uResolution.y, 1.0);
    float fullAspect = uFullSize.x / uFullSize.y;

    // Physical world offset from camera center (in full-painting height-normalized units)
    vec2 worldOffset = vec2(vScreenNorm.x * screenAspect, vScreenNorm.y) * uWorldSpanY;
    // Apply smooth orientation/aspect morph so closeup starts 1:1 upright and full ends 1:1 upright
    vec2 morphedOffset = uCamDeform * worldOffset;

    // Convert world offset into full-painting UV [0, 1]^2
    vec2 uvFull = uCamCenter + vec2(morphedOffset.x / fullAspect, morphedOffset.y);

    // Exact SIFT+RANSAC affine registration mapping full_uv -> closeup_uv:
    vec2 uvClose = vec2(
      5.02420368 * uvFull.x + 0.03692721 * uvFull.y - 1.44431608,
      -0.30321564 * uvFull.x + 3.66748612 * uvFull.y - 1.12051751
    );

    // Background gallery color (#0A0908)
    vec3 galleryBg = vec3(0.039, 0.035, 0.031);

    // Analytic pixel-width anti-aliasing for painting border (works in WebGL1 & WebGL2)
    float pxWorld = uWorldSpanY / max(uResolution.y, 1.0);
    vec2 aa = max(vec2(pxWorld / fullAspect, pxWorld) * 1.5, vec2(0.0004));
    float inX = smoothstep(0.001, 0.001 + aa.x, uvFull.x) * (1.0 - smoothstep(0.996 - aa.x, 0.996, uvFull.x));
    float inY = smoothstep(0.001, 0.001 + aa.y, uvFull.y) * (1.0 - smoothstep(0.998 - aa.y, 0.998, uvFull.y));
    float paintingMask = inX * inY;

    // Sample full painting (clamped UV inside mask)
    vec2 clampedFull = clamp(uvFull, 0.0, 1.0);
    vec3 rawFull = sampleBicubic(uTexFull, clampedFull, uFullSize).rgb;
    vec3 gradedFull = mix(matchFullToCloseup(rawFull), rawFull, uGradeMix);

    // Sample close-up only when within close-up bounds and weight > 0
    vec3 finalPainting = gradedFull;
    if (uCloseupWeight > 0.001 &&
        uvClose.x > 0.0 && uvClose.x < 1.0 &&
        uvClose.y > 0.0 && uvClose.y < 1.0) {
      vec3 rawClose = sampleBicubic(uTexClose, uvClose, uCloseSize).rgb;
      vec3 gradedClose = mix(rawClose, matchCloseupToFull(rawClose), uGradeMix);

      // Super-elliptical wide feather around the edges of the closeup frame
      vec2 distFromCenter = abs(uvClose * 2.0 - 1.0);
      float superR = pow(pow(distFromCenter.x, 3.2) + pow(distFromCenter.y, 3.2), 1.0 / 3.2);
      float feather = 1.0 - smoothstep(0.46, 0.98, superR);

      float blendAlpha = clamp(feather * uCloseupWeight, 0.0, 1.0);
      finalPainting = mix(gradedFull, gradedClose, blendAlpha);
    }

    // Museum shadow / ambient glow behind painting frame when zoomed out
    vec2 boxDist = max(abs(uvFull - 0.5) - vec2(0.498, 0.498), 0.0);
    float dropShadow = exp(-length(boxDist * vec2(fullAspect, 1.0)) * 22.0) * 0.28 * uEdgeFade;
    vec3 bgWithShadow = galleryBg + vec3(0.055, 0.045, 0.032) * dropShadow;

    vec3 color = mix(bgWithShadow, finalPainting, paintingMask);

    // Subtle museum chiaroscuro vignette (stronger at deep close-up, opens softly on full reveal)
    float radial = length(vScreenNorm * vec2(1.05, 1.15));
    float vig = 1.0 - smoothstep(0.32, 0.92, radial) * uVignette;
    color *= vig;

    // Ultra-subtle plaster/film micro-grain for museum print richness
    float grain = (hash12(gl_FragCoord.xy + fract(uProgress * 13.7)) - 0.5) * 0.014;
    color = clamp(color + grain * mix(1.0, 0.45, uEdgeFade), 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Camera calibration constants derived from exact SIFT+RANSAC affine alignment:
const GAP_CENTER_X = 0.3784;
const GAP_CENTER_Y = 0.4682;

const FULL_CENTER_X = 0.5;
const FULL_CENTER_Y = 0.515;

const FULL_W = 1024;
const FULL_H = 537;
const CLOSE_W = 1024;
const CLOSE_H = 576;

const FULL_ASPECT = FULL_W / FULL_H; // 1.90689

function isPowerOfTwo(v: number): boolean {
  return v > 0 && (v & (v - 1)) === 0;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeCamDeform(morph: number): [number, number, number, number] {
  const m00 = 0.99939271 + (1.0 - 0.99939271) * morph;
  const m01 = -0.01788923 * (1.0 - morph);
  const m10 = 0.04333049 * (1.0 - morph);
  const m11 = 1.27639983 + (1.0 - 1.27639983) * morph;
  return [m00, m10, m01, m11];
}

function computeCameraState(pRaw: number, screenAspect: number) {
  const p = Math.max(0, Math.min(1, pRaw));
  const zoomT = Math.max(0, Math.min(1, p / 0.84));
  const easedZoom =
    zoomT < 0.5
      ? 2 * zoomT * zoomT
      : 1 - Math.pow(-2 * zoomT + 2, 2) / 2;

  const targetCloseWidthFraction = screenAspect < 0.85 ? 0.64 : 0.72;
  const worldSpanXStart = targetCloseWidthFraction * 0.1988 * FULL_ASPECT;
  const worldSpanYStart = worldSpanXStart / screenAspect;

  const maxPaintWidth =
    screenAspect < 0.85 ? screenAspect * 0.92 : screenAspect * 0.82;
  const paintWidthWorld = Math.min(maxPaintWidth, 0.66 * FULL_ASPECT);
  const paintHeightFraction = paintWidthWorld / FULL_ASPECT;
  const worldSpanYEnd = 1.0 / paintHeightFraction;

  const worldSpanY =
    worldSpanYStart * Math.pow(worldSpanYEnd / worldSpanYStart, easedZoom);

  const panT = smoothstep(0.08, 0.86, zoomT);
  const camX = GAP_CENTER_X + (FULL_CENTER_X - GAP_CENTER_X) * panT;
  const camY = GAP_CENTER_Y + (FULL_CENTER_Y - GAP_CENTER_Y) * panT;

  const deformMorph = smoothstep(0.05, 0.65, zoomT);
  const camDeform = computeCamDeform(deformMorph);

  const closeupWeight = 1.0 - smoothstep(0.14, 0.52, zoomT);
  const gradeMix = smoothstep(0.10, 0.68, zoomT);
  const vignette = 0.24 * (1.0 - smoothstep(0.45, 0.92, zoomT)) + 0.06;
  const edgeFade = smoothstep(0.58, 0.92, zoomT);

  return {
    p,
    camX,
    camY,
    worldSpanY,
    camDeform,
    closeupWeight,
    gradeMix,
    vignette,
    edgeFade,
  };
}

export function CreationCanvas({ progressRef, onReady }: CreationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const [renderedFirstFrame, setRenderedFirstFrame] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let destroyed = false;
    let rafId = 0;

    // Prefer WebGL 2 (native NPOT mipmap support), then WebGL 1, then Canvas 2D fallback
    const contextOpts: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    };
    const gl2 = canvas.getContext('webgl2', contextOpts) as WebGL2RenderingContext | null;
    const gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      gl2 || (canvas.getContext('webgl', contextOpts) as WebGLRenderingContext | null);
    const isWebGL2 = Boolean(gl2);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const w = Math.max(1, Math.round(cw * dpr));
      const h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { w, h };
    };

    const imgFull = new Image();
    const imgClose = new Image();
    let loadedCount = 0;

    const startCanvas2DFallback = () => {
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;

      const render2d = () => {
        if (destroyed) return;
        if (loadedCount === 2) {
          const { w, h } = resize();
          const screenAspect = w / h;
          const st = computeCameraState(progressRef.current, screenAspect);

          ctx2d.fillStyle = '#0a0908';
          ctx2d.fillRect(0, 0, w, h);

          const pxPerWorldY = h / st.worldSpanY;
          const fullW = FULL_ASPECT * pxPerWorldY;
          const fullH = 1.0 * pxPerWorldY;
          const fullX = w * 0.5 - st.camX * fullW;
          const fullY = h * 0.5 - st.camY * fullH;

          ctx2d.imageSmoothingEnabled = true;
          ctx2d.imageSmoothingQuality = 'high';
          ctx2d.drawImage(imgFull, fullX, fullY, fullW, fullH);

          if (st.closeupWeight > 0.01) {
            ctx2d.save();
            ctx2d.globalAlpha = st.closeupWeight;
            const cW = 0.1988 * fullW;
            const cH = 0.2724 * fullH;
            const cX = fullX + 0.285 * fullW;
            const cY = fullY + 0.329 * fullH;
            ctx2d.drawImage(imgClose, cX, cY, cW, cH);
            ctx2d.restore();
          }

          setRenderedFirstFrame(true);
        }
        rafId = requestAnimationFrame(render2d);
      };
      rafId = requestAnimationFrame(render2d);
    };

    let cleanupWebGL: (() => void) | null = null;

    const initWebGL = (): boolean => {
      if (!gl) return false;

      const anisoExt =
        gl.getExtension('EXT_texture_filter_anisotropic') ||
        gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      const maxAniso = anisoExt
        ? gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
        : 1;

      const compileShader = (type: number, source: string): WebGLShader | null => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.error('Shader compile error:', gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) return false;

      const program = gl.createProgram();
      if (!program) return false;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(program));
        return false;
      }

      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const uTexFull = gl.getUniformLocation(program, 'uTexFull');
      const uTexClose = gl.getUniformLocation(program, 'uTexClose');
      const uFullSize = gl.getUniformLocation(program, 'uFullSize');
      const uCloseSize = gl.getUniformLocation(program, 'uCloseSize');
      const uResolution = gl.getUniformLocation(program, 'uResolution');
      const uProgress = gl.getUniformLocation(program, 'uProgress');
      const uCamCenter = gl.getUniformLocation(program, 'uCamCenter');
      const uWorldSpanY = gl.getUniformLocation(program, 'uWorldSpanY');
      const uCamDeform = gl.getUniformLocation(program, 'uCamDeform');
      const uCloseupWeight = gl.getUniformLocation(program, 'uCloseupWeight');
      const uGradeMix = gl.getUniformLocation(program, 'uGradeMix');
      const uVignette = gl.getUniformLocation(program, 'uVignette');
      const uEdgeFade = gl.getUniformLocation(program, 'uEdgeFade');

      gl.uniform2f(uFullSize, FULL_W, FULL_H);
      gl.uniform2f(uCloseSize, CLOSE_W, CLOSE_H);

      let texFull: WebGLTexture | null = null;
      let texClose: WebGLTexture | null = null;
      let texturesUploaded = false;

      const createTexture = (img: HTMLImageElement, unit: number): WebGLTexture | null => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        const canMipmap =
          isWebGL2 ||
          (isPowerOfTwo(img.naturalWidth) && isPowerOfTwo(img.naturalHeight));

        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

        if (canMipmap) {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }

        if (anisoExt) {
          gl.texParameterf(
            gl.TEXTURE_2D,
            anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
            Math.min(8, maxAniso)
          );
        }
        return tex;
      };

      const uploadTexturesIfReady = () => {
        if (destroyed || texturesUploaded || loadedCount < 2) return;
        texturesUploaded = true;
        texFull = createTexture(imgFull, 0);
        texClose = createTexture(imgClose, 1);
        gl.uniform1i(uTexFull, 0);
        gl.uniform1i(uTexClose, 1);
        onReadyRef.current?.();
      };

      const render = () => {
        if (destroyed) return;
        if (texturesUploaded) {
          const { w, h } = resize();
          gl.viewport(0, 0, w, h);
          const screenAspect = w / h;
          const st = computeCameraState(progressRef.current, screenAspect);

          gl.uniform2f(uResolution, w, h);
          gl.uniform1f(uProgress, st.p);
          gl.uniform2f(uCamCenter, st.camX, st.camY);
          gl.uniform1f(uWorldSpanY, st.worldSpanY);
          gl.uniformMatrix2fv(uCamDeform, false, st.camDeform);
          gl.uniform1f(uCloseupWeight, st.closeupWeight);
          gl.uniform1f(uGradeMix, st.gradeMix);
          gl.uniform1f(uVignette, st.vignette);
          gl.uniform1f(uEdgeFade, st.edgeFade);

          gl.drawArrays(gl.TRIANGLES, 0, 6);
          setRenderedFirstFrame(true);
        }
        rafId = requestAnimationFrame(render);
      };

      resize();
      window.addEventListener('resize', resize);
      rafId = requestAnimationFrame(render);

      const onImgReady = () => {
        loadedCount += 1;
        uploadTexturesIfReady();
      };

      imgFull.onload = onImgReady;
      imgClose.onload = onImgReady;
      imgFull.onerror = (e) => console.error('Failed to load full painting:', e);
      imgClose.onerror = (e) => console.error('Failed to load closeup hands:', e);
      imgFull.src = '/assets/creation-of-adam.jpg';
      imgClose.src = '/assets/hands-closeup.jpg';

      cleanupWebGL = () => {
        window.removeEventListener('resize', resize);
        if (texFull) gl.deleteTexture(texFull);
        if (texClose) gl.deleteTexture(texClose);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };

      return true;
    };

    const webglOk = initWebGL();
    if (!webglOk) {
      const onImgReady = () => {
        loadedCount += 1;
        if (loadedCount === 2) onReadyRef.current?.();
      };
      imgFull.onload = onImgReady;
      imgClose.onload = onImgReady;
      imgFull.src = '/assets/creation-of-adam.jpg';
      imgClose.src = '/assets/hands-closeup.jpg';
      startCanvas2DFallback();
    }

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      cleanupWebGL?.();
    };
  }, [progressRef]);

  return (
    <>
      {!renderedFirstFrame && (
        <img
          src="/assets/hands-closeup.jpg"
          alt="Close-up of Adam and God almost touching hands"
          className="creation-fallback-img"
        />
      )}
      <canvas
        ref={canvasRef}
        className="creation-canvas"
        aria-label="Interactive scroll zoom-out artwork"
      />
    </>
  );
}
