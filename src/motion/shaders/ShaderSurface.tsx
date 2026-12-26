import React, { useEffect, useRef, useState } from 'react';
import {
  acquireWebGLSlot,
  cx,
  releaseWebGLSlot,
  resizeCanvasToContainer,
  useInView,
  usePageVisible,
  usePrefersReducedMotion,
} from '../utils/motion-utils';

export interface ShaderSurfaceProps {
  /** GLSL fragment shader source. Receives u_resolution (vec2), u_time (float), u_mouse (vec2), u_colorA/B/C (vec3). */
  fragmentShader: string;
  /** Optional RGB tuple [0..1] color uniforms. */
  colorA?: [number, number, number];
  colorB?: [number, number, number];
  colorC?: [number, number, number];
  /** Animation speed multiplier. Defaults to 1. */
  speed?: number;
  /** Maximum device pixel ratio. Defaults to 1.5 for smooth 60fps shader loops. */
  maxDpr?: number;
  /** Fallback CSS background if WebGL fails or exceeds context budget. */
  fallbackBackground?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * ShaderSurface — Original dependency-free WebGL shader host component.
 * Automatically pauses offscreen and on hidden tabs, tracks global WebGL context budget,
 * handles context loss cleanly, respects prefers-reduced-motion (renders static frame),
 * and falls back to a smooth CSS gradient if WebGL is unavailable.
 */
export function ShaderSurface({
  fragmentShader,
  colorA = [0.18, 0.83, 0.75],
  colorB = [0.38, 0.65, 0.98],
  colorC = [0.75, 0.52, 0.99],
  speed = 1,
  maxDpr = 1.5,
  fallbackBackground = 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0b1120 100%)',
  className,
  style,
  children,
}: ShaderSurfaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const inView = useInView(containerRef);
  const pageVisible = usePageVisible();
  const [webglFailed, setWebglFailed] = useState(false);
  const mouseRef = useRef<[number, number]>([0.5, 0.5]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const slot = acquireWebGLSlot(4);
    if (slot.overBudget && typeof console !== 'undefined') {
      console.warn(
        `[ShaderSurface] ${slot.count} active WebGL contexts detected. Consider consolidating or using CSS/Canvas2D backdrops.`,
      );
    }

    const gl =
      canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power' }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      setWebglFailed(true);
      releaseWebGLSlot();
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglFailed(true);
      releaseWebGLSlot();
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      releaseWebGLSlot();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      releaseWebGLSlot();
      return;
    }

    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uColorA = gl.getUniformLocation(program, 'u_colorA');
    const uColorB = gl.getUniformLocation(program, 'u_colorB');
    const uColorC = gl.getUniformLocation(program, 'u_colorC');

    const updateSize = () => {
      resizeCanvasToContainer(canvas, container, maxDpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (timeSec: number) => {
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
      if (uTime) gl.uniform1f(uTime, timeSec);
      if (uMouse) gl.uniform2f(uMouse, mouseRef.current[0], mouseRef.current[1]);
      if (uColorA) gl.uniform3f(uColorA, colorA[0], colorA[1], colorA[2]);
      if (uColorB) gl.uniform3f(uColorB, colorB[0], colorB[1], colorB[2]);
      if (uColorC) gl.uniform3f(uColorC, colorC[0], colorC[1], colorC[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    updateSize();
    drawFrame(1.4);

    const ro = new ResizeObserver(() => {
      updateSize();
      drawFrame(1.4);
    });
    ro.observe(container);

    let rafId = 0;
    const start = performance.now();
    if (!reducedMotion && inView && pageVisible) {
      const tick = (now: number) => {
        drawFrame(((now - start) / 1000) * speed + 1.4);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      releaseWebGLSlot();
    };
  }, [fragmentShader, colorA, colorB, colorC, speed, maxDpr, reducedMotion, inView, pageVisible]);

  return (
    <div
      ref={containerRef}
      className={cx('cml-shader-surface', className)}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseRef.current = [
          (e.clientX - rect.left) / Math.max(1, rect.width),
          1 - (e.clientY - rect.top) / Math.max(1, rect.height),
        ];
      }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: fallbackBackground,
        ...style,
      }}
    >
      {!webglFailed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            pointerEvents: 'none',
          }}
        />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
