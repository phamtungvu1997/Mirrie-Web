"use client";

import React, { useEffect, useRef } from "react";

interface VelvetStudioShaderCanvasProps {
  keyLightWarmth?: number; // 0.0 to 1.0
  className?: string;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_keyLightWarmth;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v_uv;
  // Flip Y so (0,0) is top-left studio light origin
  vec2 st = vec2(uv.x, 1.0 - uv.y);

  // Diagonal smoked obsidian-espresso velvet (#1B1013 -> #0D0709)
  vec3 obsidianCocoa = vec3(0.106, 0.063, 0.075);
  vec3 espressoDark = vec3(0.051, 0.027, 0.035);
  vec3 peachGlaze = vec3(0.9098, 0.5765, 0.5098);
  vec3 specularRose = vec3(0.9804, 0.8314, 0.7843);

  float diag = clamp(st.x * 0.56 + st.y * 0.62, 0.0, 1.0);
  vec3 base = mix(obsidianCocoa, espressoDark, smoothstep(0.0, 1.0, diag));

  // Subtle top-left (-45 deg) subsurface peach studio light falloff
  vec2 lightOrigin = vec2(0.14, 0.10) + (u_pointer - 0.5) * 0.06;
  float dist = length((st - lightOrigin) * vec2(1.15, 0.95));
  float subsurface = exp(-dist * 2.15) * (0.11 + 0.08 * u_keyLightWarmth);

  // Gentle breathing caustic refraction
  float caustic = sin(st.x * 4.2 + u_time * 0.35) * cos(st.y * 3.6 - u_time * 0.28);
  float causticMask = exp(-dist * 2.6) * (0.022 + 0.015 * u_keyLightWarmth);

  vec3 color = base + peachGlaze * subsurface + specularRose * max(0.0, caustic) * causticMask;

  // 0.015 film-grain dithering to eliminate OLED banding
  float dither = (hash12(gl_FragCoord.xy + fract(u_time * 0.1)) - 0.5) * 0.015;
  color = clamp(color + dither, 0.0, 1.0);

  outColor = vec4(color, 1.0);
}
`;

export function VelvetStudioShaderCanvas({
  keyLightWarmth = 0.45,
  className = "",
}: VelvetStudioShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const warmthRef = useRef(keyLightWarmth);
  warmthRef.current = keyLightWarmth;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const ptrLoc = gl.getUniformLocation(program, "u_pointer");
    const warmthLoc = gl.getUniformLocation(program, "u_keyLightWarmth");

    const pointer = { x: 0.25, y: 0.2, tx: 0.25, ty: 0.2 };
    let visible = true;
    let rafId = 0;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const renderFrame = (now: number) => {
      resize();
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      gl.useProgram(program);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, prefersReduced ? 0.0 : (now - start) * 0.001);
      gl.uniform2f(ptrLoc, pointer.x, pointer.y);
      gl.uniform1f(warmthLoc, warmthRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced && visible) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / Math.max(1, window.innerWidth);
      pointer.ty = e.clientY / Math.max(1, window.innerHeight);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !prefersReduced && !rafId) {
          rafId = window.requestAnimationFrame(renderFrame);
        } else if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);
    renderFrame(performance.now());

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      if (rafId) window.cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(62% 52% at 14% 10%, rgba(232, 147, 130, 0.11), transparent 64%), linear-gradient(135deg, #1B1013 0%, #140C0E 48%, #0D0709 100%)",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
