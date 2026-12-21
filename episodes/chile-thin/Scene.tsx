import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, spring} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/playfair-display/900.css';
import geo from './geo.json';
import captions from './captions.json';
import s2 from './s2.json';
import episode from './episode.json';
import bg from './bg.json';
import {Character, CHARS} from '../lib/Character';
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Mountain, Stamp, Label, Captions, SatImages, starPts} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const RED = '#d8392b';

// framings
const HOOK = {lon: -78, lat: -39, z: 34}; // whole Chile on the right, open ocean on the left (settled hook = loop frame)
const WIDTH = {lon: -71.6, lat: -34.6, z: 92};
const USA = {lon: -97.5, lat: 29, z: 20.5};
const TREATY = {lon: -68.5, lat: -38, z: 40};
const OCEAN = {lon: -74.5, lat: -38.5, z: 37};
const STRAIT = {lon: -70.5, lat: -52.4, z: 62};
const WAR = {lon: -69, lat: -21.5, z: 82};

const KEYS: Key[] = [
  {t: 0, ...HOOK, lat: -36, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 2.75, ...HOOK, z: 35},
  {t: 3.45, ...WIDTH},
  {t: 4.65, ...WIDTH, z: 97},
  {t: 6.3, ...USA},
  {t: 9.5, ...USA, z: 22},
  {t: 10.5, lon: -68.5, lat: -29, z: 50},
  {t: 13.3, lon: -68.5, lat: -35, z: 47},
  {t: 14.0, ...TREATY},
  {t: 16.95, ...TREATY, z: 42},
  {t: 17.7, ...OCEAN},
  {t: 21.3, ...OCEAN, z: 38},
  {t: 22.1, ...STRAIT},
  {t: 25.6, ...STRAIT, z: 65},
  {t: 26.5, ...WAR},
  {t: 32.2, ...WAR, z: 87},
  {t: 33.3, ...HOOK},
  {t: 36.72, ...HOOK},
];
const keyCam = makeCam(KEYS, P);
// while Chile flies to the US (4.6-6.3 s) the camera follows it over the sphere
const flyEase = (t: number) => ramp(t, 4.65, 6.3, Easing.inOut(Easing.cubic));
const cam = (t: number) => {
  if (t < 4.65 || t > 6.3) return keyCam(t);
  const f = flyEase(t), C: number[][] = G.FLY_C, n = C.length - 1;
  const i = Math.min(n - 1, Math.floor(f * n)), k = f * n - i;
  const cx = C[i][0] + (C[i + 1][0] - C[i][0]) * k, cy = C[i][1] + (C[i + 1][1] - C[i][1]) * k;
  const dx = (WIDTH.lon - C[0][0]) * (1 - f) + (USA.lon - C[n][0]) * f, dy = (WIDTH.lat - C[0][1]) * (1 - f) + (USA.lat - C[n][1]) * f;
  const zf = ramp(t, 4.65, 5.7, Easing.inOut(Easing.cubic));
  return {x: P.X(cx + dx), y: P.Y(cy + dy), z: Math.exp(Math.log(97) + (Math.log(USA.z) - Math.log(97)) * zf)};
};

const ROUTE = [[-73.9, -42.3], [-75.6, -44.5], [-76.2, -48], [-75.8, -51.5], [-74.6, -52.8], [-73.0, -53.6]];
function along(pts: number[][], f: number) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(X(p[0]) - X(pts[i][0]), Y(p[1]) - Y(pts[i][1])));
  let r = Math.max(0, Math.min(1, f)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (r <= seg[i] || i === seg.length - 1) {
      const k = Math.min(1, r / seg[i]);
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    r -= seg[i];
  }
  return pts[pts.length - 1];
}

const ChileFlag: React.FC<{w?: number}> = ({w = 96}) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 74 50">
    <rect width={74} height={25} fill="#fff" />
    <rect y={25} width={74} height={25} fill="#d52b1e" />
    <rect width={25} height={25} fill="#0039a6" />
    <polygon points={starPts(12.5, 12.5, 8, 3.4)} fill="#fff" />
    <rect width={74} height={50} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const FlagPin: React.FC<{size?: number}> = ({size = 110}) => (
  <div style={{position: 'relative', width: size, height: size * 1.25}}>
    <div style={{position: 'absolute', left: 4, top: 0, width: 8, height: size * 1.25, background: INK, borderRadius: 4}} />
    <div style={{position: 'absolute', left: 12, top: 4}}><ChileFlag w={size * 0.9} /></div>
  </div>
);
const Ship: React.FC<{w?: number}> = ({w = 120}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 100 80">
    <path d="M50,6 L50,52" stroke={INK} strokeWidth={5} />
    <path d="M52,10 L84,46 L52,46 Z" fill="#fff4dc" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M48,14 L22,46 L48,46 Z" fill="#fff4dc" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M6,54 L94,54 L80,72 L20,72 Z" fill="#7a4a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const Pin: React.FC = () => (
  <svg width={56} height={72} viewBox="0 0 56 72">
    <path d="M28,70 Q6,42 6,26 A22,22 0 1 1 50,26 Q50,42 28,70 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} />
    <circle cx={28} cy={27} r={9} fill={INK} />
  </svg>
);
const Waves: React.FC<{w?: number}> = ({w = 150}) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 120 80">
    <path d="M4,34 Q20,14 36,34 T68,34 T100,34 T116,30" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M4,60 Q20,40 36,60 T68,60 T100,60 T116,56" stroke="#7fc8ff" strokeWidth={10} fill="none" strokeLinecap="round" />
  </svg>
);
const Burst: React.FC<{w?: number}> = ({w = 230}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <polygon points={starPts(50, 50, 48, 26)} fill="#ffcf33" stroke={INK} strokeWidth={3} />
    <polygon points={starPts(50, 50, 28, 15)} fill="#ff6b2c" />
  </svg>
);
const Swords: React.FC = () => (
  <svg width={150} height={150} viewBox="0 0 100 100">
    {[45, -45].map((a) => (
      <g key={a} transform={`rotate(${a} 50 50)`}>
        <path d="M44,12 L50,2 L56,12 L56,66 L44,66 Z" fill="#e8edf2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={32} y={66} width={36} height={8} rx={3} fill="#f5c542" stroke={INK} strokeWidth={4} />
        <rect x={45} y={74} width={10} height={18} rx={3} fill="#8a5a32" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </svg>
);
const Arrow: React.FC<{rot: number}> = ({rot}) => (
  <svg width={150} height={150} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`}}>
    <path d="M50,6 L88,46 L66,46 L66,94 L34,94 L34,46 L12,46 Z" fill={RED} stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const c = cam(t);
  const vb = `${c.x - W / 2 / c.z} ${c.y - H / 2 / c.z} ${W / c.z} ${H / c.z}`;
  const S = (lon: number, lat: number) => ({x: (X(lon) - c.x) * c.z + W / 2, y: (Y(lat) - c.y) * c.z + H / 2});
  const at = (lon: number, lat: number, node: React.ReactNode, key?: string, anchor = 'translate(-50%,-50%)') => {
    const p = S(lon, lat);
    return <div key={key} style={{position: 'absolute', left: p.x, top: p.y, transform: anchor}}>{node}</div>;
  };
  const pop = (start: number, end = 999, damping = 9) => {
    const s = spring({frame: frame - start * fps, fps, config: {damping, mass: 0.7}});
    return Math.max(0, s * (1 - ramp(t, end, end + 0.35)));
  };
  const tag = (lon: number, lat: number, text: string, a: number, b: number, o: {size?: number; color?: string; stroke?: string; serif?: boolean; spacing?: number} = {}) =>
    t > a && t < b + 0.5 ? at(lon, lat, <div style={{opacity: win(t, a, a + 0.4, b, b + 0.4)}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div>, text + a) : null;
  const charAt = (lon: number, lat: number, spec: keyof typeof CHARS, start: number, end: number, o: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const p = S(lon, lat), size = o.size ?? 240;
    return (
      <div key={spec + start} style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={CHARS[spec]} frame={frame} talking={o.talking} mood={o.mood} flip={o.flip} seed={o.seed} />
      </div>
    );
  };
  const stampTop = (text: string, p: number, top = 220) =>
    p > 0 ? <div key={'st' + text} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}><Stamp text={text} p={p} color="#3a2414" size={180} /></div> : null;

  // satellite (0-13.3, 32.3-end) / paper (13.3-32.3)
  const paper = Math.min(ramp(t, 13.3, 13.9), 1 - ramp(t, 32.3, 33.0));
  const sat = 1 - paper;

  // true-size Chile flying onto the US
  const FLY: string[] = G.FLY;
  const flyF = flyEase(t);
  const flyOn = t >= 4.6 && t < 10.2 ? 1 - ramp(t, 9.6, 10.1) : 0;
  const flyI = Math.round(flyF * (FLY.length - 1));
  const home = 1 - (t > 4.6 && t < 9.6 ? 1 : 0) * 0.75;
  const usGlow = win(t, 5.4, 6.2, 9.4, 9.9);

  const andesGlow = win(t, 10.6, 11.4, 13.2, 13.7);
  const borderDraw = ramp(t, 14.9, 16.6, Easing.inOut(Easing.quad));
  const core = ramp(t, 17.2, 17.8);
  const mapuche = win(t, 19.1, 19.6, 21.2, 21.7);
  const southFill = ramp(t, 24.3, 25.2);
  const warMode = ramp(t, 25.9, 26.5);
  const annex = ramp(t, 29.65, 30.9, Easing.out(Easing.cubic));
  const pulse = Math.max(0, Math.sin(t * 9)) * 8;
  const ship = along(ROUTE, ramp(t, 22.3, 24.5, Easing.inOut(Easing.quad)));
  const route = ROUTE.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(3)},${Y(p[1]).toFixed(3)}`).join('');
  const NEIGH = ['ARG', 'PER', 'BOL', 'BRA', 'PRY', 'URY', 'ECU', 'COL', 'VEN', 'GUY', 'SUR', 'FRA', 'FLK', 'PAN', 'CRI', 'NIC', 'HND', 'GTM', 'SLV', 'BLZ', 'MEX', 'CUB', 'HTI', 'DOM', 'CAN'];
  const andes: number[][] = G.ANDES_PTS;

  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}}); // ~0.6 already on frame 0
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.75, 3.1, Easing.in(Easing.cubic)));
  const jitter = t < 0.35 ? Math.sin(t * 90) * 6 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7 / c.z} /></filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={RED} fillOpacity={0.35} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.6} />
          </pattern>
          <pattern id="hatchM" patternUnits="userSpaceOnUse" width={14 / c.z} height={14 / c.z} patternTransform="rotate(-45)">
            <rect width={14 / c.z} height={14 / c.z} fill="#f3e3b8" />
            <rect width={6 / c.z} height={14 / c.z} fill="#3f7a3a" />
          </pattern>
          <clipPath id="annexClip"><rect x={-30} y={Y(-24.2) - 7.5 * annex} width={60} height={8 * annex + 0.01} /></clipPath>
        </defs>

        {/* satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.14 + 0.16 * andesGlow} />
          {NEIGH.map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#fff" strokeOpacity={0.32} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
          <path d={G.USA} fill="#5ee7ff" fillOpacity={0.1 * usGlow} />
          <path d={G.USA} fill="none" stroke="#5ee7ff" strokeWidth={8} strokeOpacity={0.55 * usGlow} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.USA} fill="none" stroke="#d8fbff" strokeWidth={2} strokeOpacity={Math.max(0.3, usGlow)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <g opacity={home}>
            <path d={G.CHL_M} fill="url(#hatch)" />
            <path d={G.CHL_M} fill="none" stroke="#ff4a3a" strokeWidth={10} strokeOpacity={0.65} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
            <path d={G.CHL_M} fill="none" stroke="#ffd2c8" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
          {flyOn > 0 && (
            <g opacity={flyOn}>
              <path d={FLY[flyI]} fill={RED} fillOpacity={0.82} />
              <path d={FLY[flyI]} fill="none" stroke="#ff4a3a" strokeWidth={12} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={FLY[flyI]} fill="none" stroke="#fff" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          )}
          {andesGlow > 0 && <path d={G.BORDER} fill="none" stroke="#ffb15c" strokeOpacity={andesGlow} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" filter="url(#neon)" />}
        </g>

        {/* paper */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {[...NEIGH, 'CHL'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null))}
          <path d={G.ARG} fill="#75aadb" fillOpacity={0.8 * win(t, 15.6, 16.2, 17.0, 17.6)} />
          <path d={G.CHL_M} fill={RED} fillOpacity={0.8 * win(t, 15.2, 15.8, 17.0, 17.6)} />
          <path d={G.CORE} fill={RED} fillOpacity={0.88 * core} />
          <path d={G.MAPUCHE} fill="url(#hatchM)" opacity={mapuche} />
          <path d={G.SOUTH} fill={RED} fillOpacity={0.88 * southFill} />
          <path d={G.SOUTH} fill="none" stroke="#7a1f14" strokeWidth={3 + pulse} strokeOpacity={win(t, 24.4, 24.8, 25.4, 25.8)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <g opacity={warMode}>
            <path d={G.BOL} fill="#7fb069" fillOpacity={0.9} />
            <path d={G.PER} fill="#e9a35b" fillOpacity={0.9} />
            <path d={G.LITORAL} fill="#7fb069" fillOpacity={0.9} />
            <path d={G.TARAPACA} fill="#e9a35b" fillOpacity={0.9} />
            <g clipPath="url(#annexClip)"><path d={G.LITORAL + G.TARAPACA} fill={RED} /></g>
            <path d={G.LITORAL + G.TARAPACA} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" />
            <path d={G.BOL} fill="none" stroke="#2f6b2a" strokeWidth={6 + pulse} strokeOpacity={win(t, 30.7, 31.0, 32.1, 32.5)} vectorEffect="non-scaling-stroke" />
          </g>
          {['ARG', 'PER', 'BOL', 'CHL'].map((k) => (
            <path key={'o' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          {borderDraw > 0 && t < 18 && (
            <g opacity={1 - ramp(t, 17.2, 17.8)}>
              <path d={G.BORDER} pathLength={1} fill="none" stroke="#7a1f14" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${borderDraw} 1`} vectorEffect="non-scaling-stroke" />
              <path d={G.BORDER} pathLength={1} fill="none" stroke="#ffe08a" strokeWidth={4} strokeLinecap="round" strokeDasharray={`${borderDraw} 1`} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {t > 22.2 && t < 26.2 && (
            <path d={route} pathLength={1} fill="none" stroke="#7a1f14" strokeWidth={5} strokeDasharray={`${ramp(t, 22.3, 24.5, Easing.inOut(Easing.quad))} 1`} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={1 - ramp(t, 25.6, 26)} />
          )}
        </g>
      </svg>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK ===== */}
      {(() => {
        const vis = t < 5 ? 1 - ramp(t, 2.75, 3.0) : ramp(t, 35.6, 36.2);
        if (vis <= 0) return null;
        const a = S(-64.6, -17.6), b = S(-64.6, -55.9);
        const yb = t < 5 ? a.y + (b.y - a.y) * (0.45 + 0.55 * ramp(t, 0, 0.9)) : b.y;
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: vis}}>
            <line x1={a.x} y1={a.y} x2={a.x} y2={yb} stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" />
            <line x1={a.x - 26} y1={a.y} x2={a.x + 26} y2={a.y} stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" />
            <line x1={a.x - 26} y1={yb} x2={a.x + 26} y2={yb} stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" />
          </svg>
        );
      })()}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 40, top: 430, width: 570, display: 'flex', justifyContent: 'center', transform: `translateX(${jitter}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.84)', border: '6px solid #ff4a3a', borderRadius: 30, padding: '16px 30px 20px', boxShadow: '0 0 40px #ff4a3a'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}><ChileFlag w={92} /><Label text="CHILE" size={74} serif={false} spacing={3} stroke="#111" /></div>
            <Label text="4,300 KM" size={98} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <Label text="× 180 KM" size={98} color="#fff" serif={false} spacing={0} stroke="#111" />
          </div>
        </div>
      )}
      {t > 3.0 && t < 5 && (() => {
        const p = ramp(t, 3.2, 3.8), a = S(-71.7, -33.4), b = S(-69.95, -33.4);
        const xb = a.x + (b.x - a.x) * p;
        return (
          <div style={{position: 'absolute', inset: 0, opacity: win(t, 3.05, 3.2, 4.6, 4.85)}}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <line x1={a.x} y1={a.y} x2={xb} y2={a.y} stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" />
              <line x1={a.x} y1={a.y - 28} x2={a.x} y2={a.y + 28} stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" />
              <line x1={xb} y1={a.y - 28} x2={xb} y2={a.y + 28} stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" />
            </svg>
            <div style={{position: 'absolute', left: (a.x + b.x) / 2, top: a.y - 260, transform: `translateX(-50%) scale(${pop(3.2)})`, textAlign: 'center'}}>
              <Label text="~180 KM" size={130} color="#ffd23f" serif={false} spacing={1} stroke="#111" />
              <Label text="on average" size={50} serif={false} spacing={1} stroke="#111" />
            </div>
          </div>
        );
      })()}

      {/* ===== USA ===== */}
      {t > 6.7 && t < 10 && at(-74, 40.7, <div style={{transform: `scale(${pop(6.8, 9.4)})`, transformOrigin: '50% 100%'}}><Pin /></div>, 'ny', 'translate(-50%,-100%)')}
      {tag(-80.5, 47.6, 'NEW YORK', 6.8, 9.4, {size: 50, spacing: 0})}
      {t > 7.4 && t < 10 && at(-118.24, 34.05, <div style={{transform: `scale(${pop(7.5, 9.4)})`, transformOrigin: '50% 100%'}}><Pin /></div>, 'la', 'translate(-50%,-100%)')}
      {tag(-112.5, 28.6, 'LOS ANGELES', 7.5, 9.4, {size: 50, spacing: 0})}
      {tag(-103, 48.2, 'CHILE', 6.1, 8.5, {size: 74, color: '#ffd2c8', stroke: '#7a1f14', serif: true, spacing: 8})}
      {t > 8.7 && t < 9.9 && <div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center', transform: `scale(${pop(8.8, 9.45)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>}

      {/* ===== ANDES ===== */}
      {t > 10.4 && t < 17.8 && andes.map((pt, i) => {
        const s = pop(10.5 + i * 0.045, 13.3 + (i % 2) * 3.7);
        return s > 0.01 ? at(pt[0] + 0.35, pt[1], <div style={{transform: `scale(${s})`, transformOrigin: '50% 100%'}}><Mountain size={t > 13.4 ? 62 : 84} /></div>, 'm' + i, 'translate(-50%,-90%)') : null;
      })}
      {tag(-62.6, -27.4, 'ANDES', 11.0, 13.0, {size: 92, color: '#ffe2b8', serif: true, spacing: 6})}
      {tag(-62.6, -30.0, '6,893 m', 11.8, 13.0, {size: 72, color: '#ffd23f', spacing: 0})}
      {tag(-62.6, -31.6, 'Ojos del Salado', 12.0, 13.0, {size: 40, spacing: 0})}

      {/* ===== 1881 ===== */}
      {stampTop('1881', win(t, 13.75, 14.2, 16.6, 17.0))}
      {charAt(-77.2, -36.2, 'chileDip', 14.2, 16.7, {talking: t > 14.6 && t < 15.6, mood: 'happy', seed: 1})}
      {charAt(-60.4, -36.2, 'argDip', 14.5, 16.7, {talking: t > 15.6 && t < 16.6, mood: 'happy', flip: true, seed: 2})}
      {tag(-77.4, -40.0, 'CHILE', 15.2, 16.7, {size: 60, stroke: '#7a1f14'})}
      {tag(-62.0, -40.0, 'ARGENTINA', 15.6, 16.7, {size: 54, stroke: '#24507a', spacing: 0})}

      {/* ===== OCEAN + NORTH / SOUTH ===== */}
      {t > 17.2 && t < 21.8 && [0, 1, 2, 3, 4, 5].map((i) => {
        const p = S(-90, -25 - i * 3.4);
        let d = '';
        for (let x = -20; x <= 400; x += 20) d += `${x === -20 ? 'M' : 'L'}${x + (i % 2) * 30},${p.y + Math.sin(x / 40 + t * 3 + i) * 10}`;
        return <svg key={'w' + i} width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.6 * win(t, 17.3 + i * 0.07, 17.7 + i * 0.07, 21.1, 21.6)}}><path d={d} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>;
      })}
      {tag(-82.6, -33.2, 'PACIFIC', 17.5, 21.1, {size: 68, stroke: '#24507a', serif: true, spacing: 4})}
      {tag(-82.6, -35.4, 'OCEAN', 17.7, 21.1, {size: 68, stroke: '#24507a', serif: true, spacing: 4})}
      {t > 17.3 && t < 21.8 && andes.filter((_, i) => i % 2 === 1).map((pt, i) => at(pt[0] + 0.6, pt[1], <div style={{transform: `scale(${pop(17.4 + i * 0.02, 21.2)})`, transformOrigin: '50% 100%'}}><Mountain size={58} /></div>, 'mm' + i, 'translate(-50%,-90%)'))}
      {t > 20.2 && t < 21.8 && at(-71.5, -21.0 - Math.sin(t * 9) * 0.4, <div style={{transform: `scale(${pop(20.3, 21.2)})`}}><Arrow rot={0} /></div>, 'an')}
      {t > 20.7 && t < 21.8 && at(-78.6, -42.4 + Math.sin(t * 9) * 0.4, <div style={{transform: `scale(${pop(20.8, 21.2)})`}}><Arrow rot={180} /></div>, 'as')}
      {t > 19.1 && t < 21.8 && at(-69.6, -38.4, <div style={{opacity: mapuche}}><Label text="MAPUCHE LAND" size={38} color="#fff" stroke="#24491f" serif={false} spacing={0} /><div style={{marginTop: -4}}><Label text="(until 1883)" size={32} color="#fff" stroke="#24491f" serif={false} spacing={0} /></div></div>, 'map', 'translate(0,-50%)')}

      {/* ===== 1843 STRAIT ===== */}
      {stampTop('1843', win(t, 21.85, 22.3, 24.3, 24.7))}
      {t > 21.9 && t < 26.1 && at(ship[0], ship[1], <div style={{transform: `scale(${pop(22.0, 25.6)}) translateY(${Math.sin(t * 5) * 4}px)`}}><Ship w={130} /></div>, 'ship')}
      {tag(-78.6, -46.6, 'ANCUD', 22.4, 24.6, {size: 46})}
      {t > 24.2 && t < 26.1 && at(-70.9, -53.5, <div style={{transform: `scale(${pop(24.4, 25.6)})`, transformOrigin: '10% 100%'}}><FlagPin size={130} /></div>, 'pin', 'translate(-8%,-100%)')}
      {tag(-66.2, -49.6, 'STRAIT OF', 24.2, 25.6, {size: 52, stroke: '#24507a', spacing: 1})}
      {tag(-66.2, -50.6, 'MAGELLAN', 24.3, 25.6, {size: 52, stroke: '#24507a', spacing: 1})}

      {/* ===== 1879 WAR ===== */}
      {stampTop('1879', win(t, 26.4, 26.9, 29.4, 29.8), 190)}
      {tag(-71.9, -15.5, 'PERU', 26.4, 32.0, {size: 58, stroke: '#8a4a14', serif: true, spacing: 6})}
      {tag(-64.7, -17.4, 'BOLIVIA', 26.4, 32.0, {size: 58, stroke: '#2f6b2a', serif: true, spacing: 6})}
      {t > 27.9 && t < 29.6 && at(-69.6, -21.6, <div style={{opacity: win(t, 27.9, 28.0, 29.1, 29.5), transform: `scale(${1 + Math.sin(t * 20) * 0.08})`}}><Burst /></div>, 'burst')}
      {charAt(interpolate(t, [29.6, 30.8], [-74.4, -73.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(t, [29.6, 30.8], [-24.0, -22.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), 'chileSol', 26.3, 32.1, {talking: t > 27.8 && t < 29, mood: 'happy', seed: 3})}
      {charAt(-74.9, -18.4, 'peruSol', 28.8, 32.1, {mood: t > 29.8 ? 'sad' : 'shock', seed: 4, size: 200})}
      {charAt(-63.6, -21.6, 'bolSol', 28.3, 32.1, {mood: t > 29.8 ? 'sad' : 'shock', flip: true, seed: 5, size: 230})}
      {tag(-69.4, -22.9, 'ATACAMA', 30.0, 32.0, {size: 44, color: '#fff3c4', stroke: '#6b1a10', spacing: 1})}
      {t > 31.2 && t < 32.7 && <div style={{position: 'absolute', left: 0, right: 0, top: 215, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap'}}><Stamp text="LANDLOCKED" p={win(t, 31.3, 31.7, 32.1, 32.5)} color="#b3261e" size={104} rot={-5} /></div>}

      {/* ===== OUTRO ===== */}
      {t > 32.5 && [
        [32.7, <Mountain size={150} />, 'MOUNTAINS', 380],
        [33.5, <Waves w={160} />, 'OCEAN', 600],
        [34.35, <Swords />, 'WAR', 810],
      ].map(([st, icon, text, top]: any) => {
        const s = pop(st, 35.6);
        return s > 0.001 ? (
          <div key={text} style={{position: 'absolute', left: 50, top, width: 560, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${s})`, transformOrigin: '20% 50%'}}>
            <div style={{width: 160, display: 'flex', justifyContent: 'center'}}>{icon}</div>
            <Label text={text} size={56} serif={false} spacing={0} stroke="#111" />
          </div>
        ) : null;
      })}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
