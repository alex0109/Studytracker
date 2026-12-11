'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { EMBLEM_PATH } from './emblem-path';
import {
  ParticleShell,
  type LoaderPattern,
  type LoaderPhase,
  type LoaderTheme,
} from './particle-shell';

export interface StudytrackerLoaderProps {
  /** true while waiting for the server. Switching to false plays phase 3. */
  loading: boolean;
  /** fires when phase 3 has ended and only the logo is left (or right away if nothing was shown) */
  onDone?: () => void;
  onPhaseChange?: (phase: LoaderPhase) => void;
  /** default 2200; 1200 is plenty for small sizes */
  particleCount?: number;
  /** time multiplier, default 1 */
  speed?: number;
  /** 'dance' (default): spin right, spin left, belt, orbit, back to shell. 'drift': calm swirl only */
  pattern?: LoaderPattern;
  /** frame cap, default 60 (120 Hz phones would otherwise draw twice as often) */
  maxFps?: number;
  /** dark: white logo + glowing dust (default). light: black logo + solid dust */
  theme?: LoaderTheme;
  logoColor?: string;
  /** width of the square, default 240 */
  size?: number | string;
  /** screen-reader text while loading */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const srOnly: CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0,
};

export function StudytrackerLoader({
  loading,
  onDone,
  onPhaseChange,
  particleCount = 2200,
  speed = 1,
  pattern = 'dance',
  maxFps = 60,
  theme = 'dark',
  logoColor,
  size = 240,
  label = 'Завантаження…',
  className,
  style,
}: StudytrackerLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ParticleShell | null>(null);
  const callbacks = useRef({ onDone, onPhaseChange });

  useEffect(() => {
    callbacks.current = { onDone, onPhaseChange };
  }, [onDone, onPhaseChange]);

  // create the engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new ParticleShell(canvas, {
      path: EMBLEM_PATH,
      count: particleCount,
      speed,
      pattern,
      maxFps,
      theme,
      logoColor,
      onPhase: (p) => callbacks.current.onPhaseChange?.(p),
      onDone: () => callbacks.current.onDone?.(),
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // options are synced by the effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // loading → phases 1-2, not loading → phase 3
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (loading) {
      if (engine.phase === 0 || engine.phase === 3) engine.start();
    } else {
      engine.finish();
    }
  }, [loading]);

  useEffect(() => { engineRef.current?.setCount(particleCount); }, [particleCount]);
  useEffect(() => { engineRef.current?.setSpeed(speed); }, [speed]);
  useEffect(() => { engineRef.current?.setPattern(pattern); }, [pattern]);
  useEffect(() => { engineRef.current?.setTheme(theme, logoColor); }, [theme, logoColor]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={loading}
      className={className}
      style={{ position: 'relative', width: size, aspectRatio: '1 / 1', ...style }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <span style={srOnly}>{loading ? label : ''}</span>
    </div>
  );
}
