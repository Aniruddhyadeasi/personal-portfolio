import { useEffect, useRef, type CSSProperties } from "react";

/**
 * SilkWaves – a full-bleed WebGL (GLSL ES 1.00) background that recreates the
 * "Dreamy Blue Silk Waves" look: deep navy folds, pale steel-blue highlights,
 * fine fibre streaks and film grain.
 */

const VERT = /* glsl */ `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform float u_grain;
uniform vec3  u_dark;
uniform vec3  u_mid;
uniform vec3  u_light;

// ---------- noise ----------
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i),                  hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = u_time;

  // Polar frame centred above the canvas so folds fan downward and sweep right.
  vec2 c = vec2(-0.05, 0.95);
  vec2 d = p - c;
  float r = length(d);
  float a = atan(d.x, -d.y);           // 0 = straight down

  // Curl the fan into a spiral so the ribbons bend like draped silk.
  float bend = a + r * 0.55 + 0.25 * sin(r * 2.2 - t * 0.6);

  // Slow domain warp for organic, billowing motion.
  vec2 w = vec2(
    fbm(vec2(bend * 1.6, r * 0.9) + vec2(t * 0.35, 0.0)),
    fbm(vec2(bend * 1.6 + 5.2, r * 0.9) - vec2(0.0, t * 0.30))
  );

  // Wide folds: low frequency across the fan, very elongated along the flow.
  float folds = fbm(vec2(bend * 3.2 + w.x * 1.4, r * 0.35 - t * 0.25 + w.y * 0.8));
  float broad = fbm(vec2(bend * 1.2 - w.y * 0.9, r * 0.18 + t * 0.1) + 11.0);
  float h = folds * 0.65 + broad * 0.55;

  // Highlight ramp: mostly shadow, soft sheen on the crests.
  float lit  = smoothstep(0.42, 0.82, h);
  float body = smoothstep(0.22, 0.60, h);

  // Fine silk fibres running along the flow direction.
  float fibre = noise(vec2(bend * 70.0 + w.x * 6.0, r * 1.6 - t * 0.4));
  fibre = mix(fibre, noise(vec2(bend * 160.0, r * 2.5)), 0.5);
  float fibreMask = smoothstep(0.15, 0.85, lit) * (1.0 - lit * 0.35);
  lit  *= 1.0 + (fibre - 0.5) * 0.45 * fibreMask;
  body *= 1.0 + (fibre - 0.5) * 0.15;

  // Colour: navy -> slate blue -> pale steel blue.
  vec3 col = mix(u_dark, u_mid, body);
  col = mix(col, u_light, clamp(lit, 0.0, 1.0) * 0.95);

  // Composition: deep shadow core in the middle, darker top-right corner,
  // brighter wash on the left and lower-right.
  float core = exp(-pow(length((p - vec2(-0.05, -0.02)) * vec2(1.3, 0.9)), 2.0) * 3.2);
  col = mix(col, u_dark, core * 0.8);

  float corner = smoothstep(0.35, 1.0, length((p - vec2(0.85, 0.5)) * vec2(0.75, 1.0)));
  col *= mix(1.0, 0.18, (1.0 - corner) * smoothstep(0.1, 0.5, uv.y) * smoothstep(0.55, 0.9, uv.x));

  float vig = smoothstep(1.25, 0.35, length(p));
  col *= mix(0.75, 1.0, vig);

  // Soft tonemap + gentle blue-biased gamma.
  col = col / (1.0 + col * 0.35);
  col = pow(col, vec3(0.95, 0.97, 1.0));

  // Film grain.
  float g = hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5;
  col += g * u_grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3 ? h.split("").map((c) => c + c).join("") : h,
    16
  );
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log}`);
  }
  return shader;
}

export interface SilkWavesProps {
  /** Animation speed multiplier. 0 freezes the frame. Default 1. */
  speed?: number;
  /** Film grain strength (0–0.2). Default 0.06. */
  grain?: number;
  /** Shadow colour. */
  dark?: string;
  /** Mid-tone colour. */
  mid?: string;
  /** Highlight colour. */
  light?: string;
  /** Max device pixel ratio – lower it for better performance. Default 1.5. */
  maxDpr?: number;
  className?: string;
  style?: CSSProperties;
}

export default function SilkWaves({
  speed = 1,
  grain = 0.06,
  dark = "#080813",
  mid = "#1c2a44",
  light = "#a0bddb",
  maxDpr = 1.5,
  className,
  style,
}: SilkWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep latest props available to the render loop without restarting GL.
  const propsRef = useRef({ speed, grain, dark, mid, light });
  propsRef.current = { speed, grain, dark, mid, light };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      console.warn("SilkWaves: WebGL is not supported in this browser.");
      return;
    }

    let program: WebGLProgram;
    let vs: WebGLShader;
    let fs: WebGLShader;
    try {
      vs = compile(gl, gl.VERTEX_SHADER, VERT);
      fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
      }
    } catch (err) {
      console.error(err);
      return;
    }
    gl.useProgram(program);

    // Full-screen triangle.
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      grain: gl.getUniformLocation(program, "u_grain"),
      dark: gl.getUniformLocation(program, "u_dark"),
      mid: gl.getUniformLocation(program, "u_mid"),
      light: gl.getUniformLocation(program, "u_light"),
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    let last = performance.now();
    let time = 12.0; // start offset so the first frame already looks composed

    const draw = (now: number) => {
      const p = propsRef.current;
      const dt = (now - last) / 1000;
      last = now;
      if (!reduceMotion) time += dt * p.speed * 0.6;

      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.grain, p.grain);
      gl.uniform3fv(u.dark, hexToRgb(p.dark));
      gl.uniform3fv(u.mid, hexToRgb(p.mid));
      gl.uniform3fv(u.light, hexToRgb(p.light));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    // Pause when the tab is hidden.
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (!reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      // Do NOT call loseContext() here: under React StrictMode the effect is
      // mounted, cleaned up and mounted again on the same <canvas>, and a lost
      // context can never be re-acquired, which leaves a blank canvas.
    };
  }, [maxDpr]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        background: dark,
        ...style,
      }}
    />
  );
}

/* ---------------------------------------------------------------
   Usage

   <div style={{ position: "fixed", inset: 0 }}>
     <SilkWaves speed={0.8} grain={0.07} />
   </div>
--------------------------------------------------------------- */