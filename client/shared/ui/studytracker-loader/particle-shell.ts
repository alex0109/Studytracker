/**
 * ParticleShell — canvas engine behind <StudytrackerLoader>.
 *
 * Phases
 *   0  idle      only the logo is drawn, no animation frames are requested
 *   1  gather    dust appears (few → many) and spirals onto a sphere around the logo
 *   2  shell     loops until finish(); with pattern 'dance' it plays a 24.5 s routine:
 *                  free swirl → spin right → spin left → belt spinning right →
 *                  belt tumbling around the logo → fans out back into the shell
 *   3  disperse  particles fade one by one and drift outward, the logo stays
 *
 * Framework-free: works in React, Vue or plain JS.
 */

export type LoaderPhase = 0 | 1 | 2 | 3;
export type LoaderTheme = 'dark' | 'light';
/** dance: choreographed routine in phase 2. drift: calm free swirl only */
export type LoaderPattern = 'dance' | 'drift';

export interface ParticleShellOptions {
  /** SVG path data of the emblem, drawn in a 1000×1000 box */
  path: string;
  /** number of particles (default 2200) */
  count?: number;
  /** time multiplier (default 1) */
  speed?: number;
  /** dark: white logo, additive glowing dust. light: black logo, solid dust */
  theme?: LoaderTheme;
  /** override the logo fill */
  logoColor?: string;
  pattern?: LoaderPattern;
  /** frame cap; keeps 120 Hz phones at 60 fps (default 60) */
  maxFps?: number;
  /** logo size as a share of the canvas' shorter side (default 0.5) */
  logoScale?: number;
  /** shell radius as a share of the canvas' shorter side (default 0.34) */
  shellScale?: number;
  onPhase?: (phase: LoaderPhase) => void;
  onDone?: () => void;
}

/** phase timings, seconds */
const T = { spawn: 2.6, travelMin: 1.2, travelMax: 2.0, dieSpread: 1.6, fade: 0.9 };

/** phase-2 routine, seconds inside one cycle */
export const DANCE_CYCLE = 24.5;
/** start of each move: free swirl, spin right, spin left, belt, orbit, back to shell */
export const DANCE_MOVES = [0, 3.0, 7.0, 11.0, 15.0, 20.0] as const;
const SNAP = 3.0;
const W_SPIN = 1.4; // rad/s, synchronous spin
const W_BELT = 2.1; // rad/s, belt flow
const W_TUMBLE = 3.1; // rad/s, belt turning around the logo (~2 s per turn)
const AXIS = 0.55; // tumble axis, angle in the horizontal plane
const KX = Math.cos(AXIS), KZ = Math.sin(AXIS);

const TAU = Math.PI * 2;
const DEG = 180 / Math.PI;
const TILT = 0.36; // camera looks slightly from above

/** colour batching: hue × alpha buckets, ×2 for behind / in front of the logo */
const HB = 30, AB = 12, NB = HB * AB;

const sm = (a: number, b: number, x: number) => {
  const k = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
  return k * k * (3 - 2 * k);
};
const omega = (c: number) =>
  c < 3.0 ? 0
  : c < 4.2 ? W_SPIN * sm(3.0, 4.2, c)
  : c < 7.0 ? W_SPIN
  : c < 8.4 ? W_SPIN - 2 * W_SPIN * sm(7.0, 8.4, c)
  : c < 11.0 ? -W_SPIN
  : c < 12.6 ? -W_SPIN + (W_BELT + W_SPIN) * sm(11.0, 12.6, c)
  : W_BELT;
const tumbleRate = (c: number) => (c < 15 ? 0 : W_TUMBLE * sm(15, 16.4, c));
const blendIn = (c: number) => (c < 12 ? sm(3.0, 4.2, c) : 1 - sm(21.5, 24.0, c));
const flatten = (c: number) => sm(11.0, 12.6, c);
const spread = (c: number) => sm(19.8, 22.0, c);

interface Particles {
  ux: Float32Array; uy: Float32Array; uz: Float32Array; // own orbit, basis u
  vx: Float32Array; vy: Float32Array; vz: Float32Array; // own orbit, basis v
  a0: Float32Array; w: Float32Array; rr: Float32Array; // start angle, angular speed, radius jitter
  size: Float32Array; alpha: Float32Array; hue: Float32Array;
  twS: Float32Array; twP: Float32Array; // twinkle speed / phase
  ts: Float32Array; tt: Float32Array; // spawn time, travel time
  sx: Float32Array; sy: Float32Array; sz: Float32Array; // spawn point
  td: Float32Array; // dispersal delay (0..1)
  ringR: Float32Array; ringY: Float32Array; off: Float32Array; // belt radius, belt height, fan-out offset
  az: Float32Array; rho: Float32Array; by: Float32Array; // snapshot for the routine
  X: Float32Array; Y: Float32Array; S: Float32Array; // projected
  key: Uint16Array; // colour bucket
  order: Uint32Array;
}

const gauss = (r: () => number) => (r() + r() + r() - 1.5) / 1.5;

export class ParticleShell {
  phase: LoaderPhase = 0;
  /** particles drawn in the last frame */
  live = 0;
  /** internal clock, seconds */
  clock = 0;
  /** seconds spent in phase 2 so far */
  phase2Time = 0;

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private logo: Path2D;
  private count: number;
  private speed: number;
  private theme: LoaderTheme;
  private logoColor?: string;
  private pattern: LoaderPattern;
  private minFrame: number;
  private logoScale: number;
  private shellScale: number;
  private onPhase: (p: LoaderPhase) => void;
  private onDone: () => void;

  private P!: Particles;
  private bucket = new Uint32Array(2 * NB + 1);
  private p0 = 0;
  private cut: number | null = null;
  private danced = false;
  private cyc = 0;
  private theta = 0;
  private psi = 0;
  private needSnap = false;
  private snapValid = false;
  private last = 0;
  private lastDraw = 0;
  private raf = 0;
  private running = false;
  private visible = true;
  private reduced = false;
  private mq: MediaQueryList | null = null;
  private ro: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private glow: HTMLCanvasElement | null = null;
  private palette: string[] = [];
  private W = 1; private H = 1; private dpr = 1; private L = 1; private R = 1;

  constructor(canvas: HTMLCanvasElement, opt: ParticleShellOptions) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ParticleShell: 2D canvas is not available');
    this.canvas = canvas;
    this.ctx = ctx;
    this.logo = new Path2D(opt.path);
    this.count = opt.count ?? 2200;
    this.speed = opt.speed ?? 1;
    this.theme = opt.theme ?? 'dark';
    this.logoColor = opt.logoColor;
    this.pattern = opt.pattern ?? 'dance';
    this.minFrame = 1000 / (opt.maxFps ?? 60) - 2;
    this.logoScale = opt.logoScale ?? 0.5;
    this.shellScale = opt.shellScale ?? 0.34;
    this.onPhase = opt.onPhase ?? (() => {});
    this.onDone = opt.onDone ?? (() => {});

    if (typeof matchMedia === 'function') {
      this.mq = matchMedia('(prefers-reduced-motion: reduce)');
      this.reduced = this.mq.matches;
      this.mq.addEventListener?.('change', this.onMotionPref);
    }
    this.makePalette();
    this.build();
    this.resize();
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
    }
    if (typeof IntersectionObserver === 'function') {
      // stop drawing while the loader is scrolled out of view
      this.io = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        if (this.visible && this.phase !== 0) this.run();
      });
      this.io.observe(canvas);
    }
  }

  /* ---------- public API ---------- */

  /** phase 1 → 2 (loops until finish) */
  start(): void {
    this.build();
    this.cut = null;
    this.danced = false;
    this.phase2Time = 0;
    this.cyc = 0;
    this.setPhase(1);
    this.run();
  }

  /** phase 3 → 0, then onDone. With nothing on screen, calls onDone right away. */
  finish(): void {
    if (this.phase === 0) { this.onDone(); return; }
    if (this.phase === 3) return;
    this.cut = this.phase === 1 ? this.clock - this.p0 : null;
    this.setPhase(3);
  }

  /** 0..1 inside phases 1 and 3; inside phase 2, 0..1 of the current routine cycle */
  progress(): number {
    const e = this.clock - this.p0;
    if (this.phase === 1) return Math.min(1, e / (T.spawn + T.travelMax));
    if (this.phase === 3) return Math.min(1, e / (T.dieSpread + T.fade));
    return this.phase === 2 ? this.cyc / DANCE_CYCLE : 0;
  }

  /** index into DANCE_MOVES while the routine plays, otherwise -1 */
  move(): number {
    if (this.phase !== 2 || this.pattern !== 'dance' || this.reduced) return -1;
    let m = 0;
    for (let k = 0; k < DANCE_MOVES.length; k++) if (this.cyc >= DANCE_MOVES[k]) m = k;
    return m;
  }

  /** jump to a move of the routine (phase 2 only) */
  seekMove(k: number): void {
    if (this.phase !== 2) return;
    const c = DANCE_MOVES[Math.max(0, Math.min(DANCE_MOVES.length - 1, k))];
    this.phase2Time = Math.floor(this.phase2Time / DANCE_CYCLE) * DANCE_CYCLE + c;
    this.cyc = c;
    this.needSnap = c >= SNAP;
  }

  setPattern(p: LoaderPattern): void {
    this.pattern = p;
    if (!this.running) this.draw();
  }

  setCount(n: number): void {
    if (n === this.count) return;
    this.count = n;
    this.build();
    if (!this.running) this.draw();
  }

  setSpeed(s: number): void { this.speed = s; }

  setTheme(theme: LoaderTheme, logoColor?: string): void {
    if (theme === this.theme && logoColor === this.logoColor) return;
    this.theme = theme;
    this.logoColor = logoColor;
    this.makePalette();
    this.resize();
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.running = false;
    this.ro?.disconnect();
    this.io?.disconnect();
    this.mq?.removeEventListener?.('change', this.onMotionPref);
  }

  /* ---------- internals ---------- */

  private onMotionPref = (e: MediaQueryListEvent) => { this.reduced = e.matches; };

  private setPhase(p: LoaderPhase) {
    this.phase = p;
    this.p0 = this.clock;
    if (p === 2) {
      this.danced = true;
      this.phase2Time = 0;
      this.cyc = 0;
      this.theta = 0;
      this.psi = 0;
    }
    this.onPhase(p);
  }

  private makePalette() {
    const light = this.theme === 'light';
    this.palette = Array.from({ length: HB }, (_, b) => {
      const h = Math.round((b + 0.5) * (360 / HB));
      return light ? `hsl(${h},78%,50%)` : `hsl(${h},88%,74%)`;
    });
  }

  private build() {
    const n = this.count;
    const r = Math.random;
    const f = () => new Float32Array(n);
    const P: Particles = {
      ux: f(), uy: f(), uz: f(), vx: f(), vy: f(), vz: f(), a0: f(), w: f(), rr: f(),
      size: f(), alpha: f(), hue: f(), twS: f(), twP: f(), ts: f(), tt: f(),
      sx: f(), sy: f(), sz: f(), td: f(), ringR: f(), ringY: f(), off: f(),
      az: f(), rho: f(), by: f(), X: f(), Y: f(), S: f(),
      key: new Uint16Array(n), order: new Uint32Array(n),
    };
    for (let i = 0; i < n; i++) {
      // random orbit normal on the unit sphere
      const nz = 2 * r() - 1, th = r() * TAU, q = Math.sqrt(1 - nz * nz);
      const nx = q * Math.cos(th), ny = q * Math.sin(th);
      // u = normalize(n × a), v = n × u  → a great circle around the logo
      const ax = Math.abs(nx) < 0.9 ? 1 : 0, ay = 1 - ax;
      let ux = -nz * ay, uy = nz * ax, uz = nx * ay - ny * ax;
      const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
      P.ux[i] = ux; P.uy[i] = uy; P.uz[i] = uz;
      P.vx[i] = ny * uz - nz * uy; P.vy[i] = nz * ux - nx * uz; P.vz[i] = nx * uy - ny * ux;

      P.a0[i] = r() * TAU;
      P.w[i] = (0.12 + r() * 0.38) * (r() < 0.82 ? 1 : -1); // most drift one way, some against
      P.rr[i] = 1 + gauss(r) * 0.07; // soft shell thickness
      P.size[i] = 0.75 + r() ** 3 * 1.6; // mostly dust, a few brighter specks
      P.alpha[i] = 0.45 + r() * 0.5;
      P.hue[i] = r() * 70;
      P.twS[i] = 1.5 + r() * 4;
      P.twP[i] = r() * TAU;
      P.ts[i] = T.spawn * r() ** (1 / 2.3); // few first, then more and more
      P.tt[i] = T.travelMin + r() * (T.travelMax - T.travelMin);
      const sr = 0.25 + r() * 2.1, sp = r() * TAU, sc = 2 * r() - 1, sq = Math.sqrt(1 - sc * sc);
      P.sx[i] = sr * sq * Math.cos(sp); P.sy[i] = sr * sc; P.sz[i] = sr * sq * Math.sin(sp);
      P.td[i] = r();
      P.ringR[i] = 1.04 + gauss(r) * 0.08;
      P.ringY[i] = gauss(r) * 0.04;
      P.off[i] = r() * Math.PI;
    }
    this.P = P;
    this.snapValid = false;
  }

  private resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const b = this.canvas.getBoundingClientRect();
    this.W = Math.max(1, b.width);
    this.H = Math.max(1, b.height);
    this.dpr = d;
    this.canvas.width = Math.round(this.W * d);
    this.canvas.height = Math.round(this.H * d);
    const S = Math.min(this.W, this.H);
    this.L = S * this.logoScale;
    this.R = S * this.shellScale;

    this.glow = null;
    if (this.theme === 'dark') {
      const g = document.createElement('canvas');
      g.width = this.canvas.width; g.height = this.canvas.height;
      const gx = g.getContext('2d');
      if (gx) {
        gx.setTransform(d, 0, 0, d, 0, 0);
        gx.shadowColor = 'rgba(255,255,255,.75)';
        gx.shadowBlur = S * 0.05;
        this.drawLogo(gx);
        this.glow = g;
      }
    }
    if (!this.running) this.draw();
  }

  private drawLogo(x: CanvasRenderingContext2D) {
    x.save();
    x.translate(this.W / 2 - this.L / 2, this.H / 2 - this.L / 2);
    x.scale(this.L / 1000, this.L / 1000);
    x.fillStyle = this.logoColor ?? (this.theme === 'light' ? '#0a0a0a' : '#ffffff');
    x.fill(this.logo);
    x.restore();
  }

  private run() {
    if (this.running || !this.visible) return;
    this.running = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    if (!this.visible) { this.running = false; return; }
    if (this.last && now - this.lastDraw < this.minFrame) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.lastDraw = now;
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    const dtE = dt * this.speed * (this.reduced ? 0.35 : 1);
    this.clock += dtE;

    // phase-2 routine clock keeps running through phase 3, so the dust leaves from wherever it is
    if (this.danced && (this.phase === 2 || this.phase === 3)) {
      const prev = this.cyc;
      this.phase2Time += dtE;
      this.cyc = this.phase2Time % DANCE_CYCLE;
      if ((prev < SNAP && this.cyc >= SNAP) || (this.cyc < prev && this.cyc >= SNAP)) this.needSnap = true;
      this.theta += omega(this.cyc) * dtE;
      this.psi += tumbleRate(this.cyc) * dtE;
    }

    const e = this.clock - this.p0;
    if (this.phase === 1 && e > T.spawn + T.travelMax) this.setPhase(2);
    let done = false;
    if (this.phase === 3 && e > T.dieSpread + T.fade) { this.setPhase(0); done = true; }
    this.draw();
    if (this.phase === 0) { this.running = false; if (done) this.onDone(); return; }
    this.raf = requestAnimationFrame(this.frame);
  };

  private draw() {
    const x = this.ctx, P = this.P, n = this.count, W = this.W, H = this.H, R = this.R;
    const cx = W / 2, cy = H / 2, t = this.clock, ph = this.phase, e = t - this.p0;
    const still = this.reduced, light = this.theme === 'light';
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, W, H);

    // routine weights for this frame
    const c = this.cyc;
    const dance = this.pattern === 'dance' && !still && this.danced && (ph === 2 || ph === 3);
    if (dance && c >= SNAP && !this.snapValid) this.needSnap = true;
    const snap = dance && this.needSnap;
    if (snap) { this.theta = 0; this.psi = 0; }
    const wB = dance ? blendIn(c) : 0;
    const fl = flatten(c), sp = spread(c), tumbling = wB > 0 && (this.psi !== 0 || sp > 0);
    const theta = this.theta, cP = Math.cos(this.psi), sP = Math.sin(this.psi);

    const spin = still ? 0 : t * 0.22, ct = Math.cos(spin), st = Math.sin(spin);
    const cl = Math.cos(TILT), sl = Math.sin(TILT), F = R * 3.2;
    const tm = still ? 0 : t;
    const bucket = this.bucket;
    bucket.fill(0);
    let live = 0;

    for (let i = 0; i < n; i++) {
      P.key[i] = 0xffff;
      if (ph === 0) continue;
      const k1 = ph === 1 ? (e - P.ts[i]) / P.tt[i]
        : ph === 3 && this.cut !== null ? (this.cut - P.ts[i]) / P.tt[i] : 1;
      if (k1 <= 0) continue;

      // A: free swirl, each particle on its own great circle
      const ang = P.a0[i] + P.w[i] * tm, ca = Math.cos(ang), sa = Math.sin(ang), rr = P.rr[i];
      let px = rr * (ca * P.ux[i] + sa * P.vx[i]);
      let py = rr * (ca * P.uy[i] + sa * P.vy[i]);
      let pz = rr * (ca * P.uz[i] + sa * P.vz[i]);
      let a = 1;

      // phase 1: spiral in from the spawn point
      if (k1 < 1) {
        a = Math.min(1, k1 * 2.5);
        if (!still) {
          const k = 1 - (1 - k1) ** 3, sw = (1 - k) * 1.6, cs = Math.cos(sw), ss = Math.sin(sw);
          const sx = P.sx[i] * cs - P.sz[i] * ss, sz = P.sx[i] * ss + P.sz[i] * cs;
          px = sx + (px - sx) * k; py = P.sy[i] + (py - P.sy[i]) * k; pz = sz + (pz - sz) * k;
        }
      }
      // slow drift of the whole shell
      { const qx = px * ct + pz * st; pz = -px * st + pz * ct; px = qx; }

      if (snap) { P.az[i] = Math.atan2(px, pz); P.rho[i] = Math.hypot(px, pz); P.by[i] = py; }

      // B: the routine. Rigid spin around the vertical axis, flattening into a belt, tumbling
      if (wB > 0) {
        const phi = P.az[i] + theta;
        const h = P.rho[i] + (P.ringR[i] - P.rho[i]) * fl;
        let qy = P.by[i] + (P.ringY[i] - P.by[i]) * fl;
        let qx = h * Math.sin(phi), qz = h * Math.cos(phi);
        if (tumbling) {
          let cc = cP, ss = sP;
          if (sp > 0) { const ps = this.psi + sp * P.off[i]; cc = Math.cos(ps); ss = Math.sin(ps); }
          // Rodrigues rotation around the horizontal axis (KX, 0, KZ)
          const dot = KX * qx + KZ * qz, k = dot * (1 - cc);
          const rx = qx * cc - KZ * qy * ss + KX * k;
          const ry = qy * cc + (KZ * qx - KX * qz) * ss;
          const rz = qz * cc + KX * qy * ss + KZ * k;
          qx = rx; qy = ry; qz = rz;
        }
        if (wB >= 1) { px = qx; py = qy; pz = qz; }
        else {
          const la = Math.hypot(px, py, pz), lq = Math.hypot(qx, qy, qz);
          px += (qx - px) * wB; py += (qy - py) * wB; pz += (qz - pz) * wB;
          const l = Math.hypot(px, py, pz);
          if (l > 1e-4) { const s = (la + (lq - la) * wB) / l; px *= s; py *= s; pz *= s; }
        }
      }

      // phase 3: fade out one by one, drift outward
      if (ph === 3) {
        const k3 = (e - P.td[i] * T.dieSpread) / T.fade;
        if (k3 >= 1) continue;
        if (k3 > 0) {
          if (!still) { const q = 1 + 0.35 * (1 - (1 - k3) ** 2); px *= q; py = py * q - 0.15 * k3; pz *= q; }
          a *= 1 - k3;
        }
      }

      // camera: look slightly from above, perspective
      const Y2 = py * cl + pz * sl, Z2 = -py * sl + pz * cl;
      const pr = F / (F - Z2 * R);
      P.X[i] = cx + px * R * pr;
      P.Y[i] = cy + Y2 * R * pr;
      const depth = 0.5 + 0.25 * (Z2 + 1);
      const tw = 0.72 + 0.28 * Math.sin(t * P.twS[i] + P.twP[i]);
      const A = P.alpha[i] * a * depth * tw * (light ? 0.85 : 1);
      if (A <= 0.01) continue;
      P.S[i] = P.size[i] * pr * (ph === 3 ? Math.max(0.4, a) : 1);
      // iridescent film: hue follows the angle around the shell, depth and time
      const hue = (Math.atan2(Y2, px) * DEG * 0.6 + t * 28 + P.hue[i] + Z2 * 40 + 720) % 360;
      const key = (Z2 >= 0 ? NB : 0) + ((hue * (HB / 360)) | 0) * AB + Math.min(AB - 1, (A * AB) | 0);
      P.key[i] = key;
      bucket[key + 1]++;
      live++;
    }
    if (snap) { this.needSnap = false; this.snapValid = true; }

    // counting sort by colour bucket → few state changes per frame
    for (let k = 1; k <= 2 * NB; k++) bucket[k] += bucket[k - 1];
    const order = P.order;
    for (let i = 0; i < n; i++) { const k = P.key[i]; if (k !== 0xffff) order[bucket[k]++] = i; }
    // bucket[k] now holds the end of bucket k

    const pass = (from: number, to: number) => {
      x.globalCompositeOperation = light ? 'source-over' : 'lighter';
      let j = from === 0 ? 0 : bucket[from - 1];
      for (let k = from; k < to; k++) {
        const end = bucket[k];
        if (j === end) continue;
        const b = k % NB;
        x.fillStyle = this.palette[(b / AB) | 0];
        x.globalAlpha = ((b % AB) + 0.5) / AB;
        for (; j < end; j++) {
          const i = order[j], s = P.S[i];
          x.fillRect(P.X[i] - s / 2, P.Y[i] - s / 2, s, s);
        }
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    };

    pass(0, NB); // behind the logo
    const glow = ph === 2 ? 0.18 + 0.14 * Math.sin(t * 2.2)
      : ph === 1 ? 0.18 * Math.min(1, e / 3)
      : ph === 3 ? 0.18 * (1 - Math.min(1, e / 2)) : 0;
    if (glow > 0 && this.glow) {
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = glow; x.drawImage(this.glow, 0, 0); x.restore();
    }
    this.drawLogo(x);
    pass(NB, 2 * NB); // in front of the logo
    this.live = live;
  }
}
