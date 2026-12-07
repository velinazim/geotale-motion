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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, SatImages} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const US_BLUE = '#2f7dff';
const US_GLOW = '#5cc8ff';
const CA_RED = '#e0322a';

const MY: Record<string, any> = {
  ...CHARS,
  britDip: {skin: '#f2c9a0', coat: '#c8302a', trim: '#f4d35e', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#c8302a', hair: '#7a5230', mustache: true, prop: 'scroll'},
  usDip: {skin: '#efc29a', coat: '#24366b', trim: '#ffffff', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#b22234', hair: '#3b2a1e', beard: true, prop: 'flag', flag: [['#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234']], flagType: 'h'},
};

// camera: z = pixels per map unit (~px per degree latitude)
const CLOSE = {lon: -123.056, lat: 48.983, z: 9000};
const REG = {lon: -122.92, lat: 49.0, z: 2500};
const MID = {lon: -123.0, lat: 49.0, z: 280};
const WIDE = {lon: -116.0, lat: 48.5, z: 42};
const KEYS: Key[] = [
  {t: 0, ...CLOSE, z: 9800},
  {t: 1.5, ...CLOSE, z: 8300},
  {t: 2.4, ...REG},
  {t: 4.2, ...REG, z: 2700},
  {t: 5.6, ...MID, z: 330},
  {t: 6.8, ...MID, z: 300},
  {t: 7.7, ...WIDE},
  {t: 11.9, ...WIDE, z: 45},
  {t: 12.5, lon: -117.5, lat: 48.8, z: 58},
  {t: 13.9, lon: -117.5, lat: 48.8, z: 61},
  {t: 14.2, ...WIDE, z: 46},
  {t: 16.8, ...WIDE, z: 49},
  {t: 19.1, lon: -123.056, lat: 48.99, z: 6800},
  {t: 19.9, lon: -123.056, lat: 48.99, z: 7300},
  {t: 23.3, ...CLOSE, z: 8400},
  {t: 26.3, ...CLOSE, z: 8000},
  {t: 26.9, ...CLOSE, z: 9200},
  {t: 29.2, ...CLOSE, z: 9800},
  {t: 29.9, lon: -123.06, lat: 49.0, z: 6200},
  {t: 31.1, lon: -123.06, lat: 49.0, z: 6500},
  {t: 31.8, ...REG},
  {t: 36.0, ...REG, z: 2650},
  {t: 36.6, lon: -122.92, lat: 49.0, z: 2900},
  {t: 39.9, lon: -122.92, lat: 49.0, z: 3100},
  {t: 40.6, lon: -122.92, lat: 49.03, z: 2350},
  {t: 44.4, lon: -122.92, lat: 49.03, z: 2450},
  {t: 45.6, ...MID, z: 300},
  {t: 47.7, ...MID, z: 330},
  {t: 48.5, ...CLOSE, z: 8200},
  {t: 49.7, ...CLOSE, z: 8800},
  {t: 50.5, ...REG},
  {t: 52.4, ...REG, z: 2650},
  {t: 53.8, ...CLOSE, z: 9800},
];
const cam = makeCam(KEYS, P);

const UsFlag: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 95 59">
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} y={i * 8.43 * 1.0} width={95} height={4.6} fill="#b22234" />)}
    <rect width={95} height={59} fill="none" />
    <rect width={40} height={31} fill="#3c3b6e" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => <circle key={r + '-' + k} cx={6 + k * 9.5} cy={6 + r * 9.5} r={2.2} fill="#fff" />))}
    <rect width={95} height={59} fill="none" stroke={INK} strokeWidth={5} />
  </svg>
);

const CaFlag: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 100 50">
    <rect width={100} height={50} fill="#fff" />
    <rect width={25} height={50} fill="#d52b1e" />
    <rect x={75} width={25} height={50} fill="#d52b1e" />
    <path d="M50,10 L55,20 L62,17 L59,29 L64,30 L52,37 L52,44 L48,44 L48,37 L36,30 L41,29 L38,17 L45,20 Z" fill="#d52b1e" />
    <rect width={100} height={50} fill="none" stroke={INK} strokeWidth={5} />
  </svg>
);

const Badge: React.FC<{children: React.ReactNode; s: number}> = ({children, s}) => (
  <div style={{transform: `scale(${s})`, background: '#fff7e6', border: `6px solid ${INK}`, borderRadius: 26, padding: '16px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 20, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Car: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 120 72">
    <path d="M10,48 L14,30 Q18,22 28,22 L40,10 Q44,6 52,6 L80,6 Q88,6 92,12 L102,24 Q114,26 114,38 L114,50 Z" fill="#ff3b30" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M44,14 L56,14 L56,24 L36,24 Z M62,14 L82,14 L92,24 L62,24 Z" fill="#bfe6ff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={34} cy={52} r={12} fill={INK} /><circle cx={34} cy={52} r={5} fill="#ddd" />
    <circle cx={92} cy={52} r={12} fill={INK} /><circle cx={92} cy={52} r={5} fill="#ddd" />
  </svg>
);

const Bus: React.FC<{w?: number}> = ({w = 150}) => (
  <svg width={w} height={w * 0.55} viewBox="0 0 160 88">
    <rect x={6} y={8} width={148} height={56} rx={10} fill="#ffc21a" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={16 + i * 30} y={16} width={22} height={18} rx={3} fill="#bfe6ff" stroke={INK} strokeWidth={3} />)}
    <rect x={136} y={16} width={12} height={28} rx={3} fill="#bfe6ff" stroke={INK} strokeWidth={3} />
    <rect x={10} y={42} width={120} height={7} fill={INK} />
    <text x={70} y={61} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={11} fill={INK}>SCHOOL BUS</text>
    <circle cx={36} cy={68} r={13} fill={INK} /><circle cx={36} cy={68} r={5} fill="#ddd" />
    <circle cx={124} cy={68} r={13} fill={INK} /><circle cx={124} cy={68} r={5} fill="#ddd" />
  </svg>
);

const NoEntry: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={44} fill="#d52b1e" stroke="#fff" strokeWidth={7} />
    <rect x={20} y={42} width={60} height={16} rx={4} fill="#fff" />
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
    return (
      <div key={key} style={{position: 'absolute', left: p.x, top: p.y, transform: anchor}}>
        {node}
      </div>
    );
  };
  const pop = (start: number, end = 999, damping = 9) => {
    const s = spring({frame: frame - start * fps, fps, config: {damping, mass: 0.7}});
    return Math.max(0, s * (1 - ramp(t, end, end + 0.35)));
  };
  const charAt = (x: number, y: number, spec: string, start: number, end: number, opts: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const size = opts.size ?? 240;
    return (
      <div key={spec + start} style={{position: 'absolute', left: x - size / 2, top: y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={MY[spec]} frame={frame} talking={opts.talking} mood={opts.mood} flip={opts.flip} seed={opts.seed} />
      </div>
    );
  };

  // route helpers (screen space)
  const RP: number[][] = G.ROUTE_PTS;
  const routeAt = (p: number) => {
    const pts = RP.map(([lon, lat]) => S(lon, lat));
    const seg = pts.slice(1).map((b, i) => Math.hypot(b.x - pts[i].x, b.y - pts[i].y));
    const tot = seg.reduce((a, b) => a + b, 0);
    let d = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
        const a = pts[i], b = pts[i + 1];
        return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI};
      }
      d -= seg[i];
    }
    return {x: pts[0].x, y: pts[0].y, ang: 0};
  };

  // style mix: satellite (hook, today, outro) vs paper (1846)
  const paper = Math.min(ramp(t, 6.8, 7.6), 1 - ramp(t, 17.5, 18.2));
  const sat = 1 - paper;
  const lz = Math.log(c.z);
  const neFade = 1 - interpolate(lz, [Math.log(700), Math.log(1500)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const localOn = 1 - neFade;
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  // states
  const routeDraw = Math.max(ramp(t, 2.4, 3.7, Easing.inOut(Easing.quad)), ramp(t, 40.3, 41.4) * (t < 44.6 ? 1 : 0), ramp(t, 50.4, 51.8, Easing.inOut(Easing.quad)));
  const routeVis = win(t, 2.3, 2.5, 5.0, 5.6) + win(t, 40.2, 40.4, 44.4, 44.9) + ramp(t, 50.3, 50.5) * (1 - ramp(t, 52.8, 53.5));
  const carP = t < 10 ? ramp(t, 2.4, 3.7, Easing.inOut(Easing.quad)) : ramp(t, 50.4, 51.8, Easing.inOut(Easing.quad));
  const carVis = win(t, 2.3, 2.5, 4.6, 5.0) + win(t, 50.3, 50.5, 52.8, 53.3);
  const usMain = win(t, 3.4, 3.8, 5.0, 5.6) + win(t, 40.6, 41.0, 44.3, 44.8) + win(t, 51.6, 52.0, 52.9, 53.5);
  const parallelSat = win(t, 17.6, 18.3, 23.0, 23.6) + win(t, 44.8, 45.4, 48.0, 48.6);
  const prFill = 1;
  const borderRed = win(t, 36.7, 37.1, 39.9, 40.3);

  // paper states
  const oregon = ramp(t, 7.6, 8.4);
  const line1846 = ramp(t, 10.2, 11.9, Easing.inOut(Easing.quad));
  const north = ramp(t, 14.05, 14.6);
  const south = ramp(t, 15.25, 15.8);

  // bus: there and back, four border crossings
  const busGo = ramp(t, 31.9, 33.5, Easing.inOut(Easing.quad));
  const busBack = ramp(t, 33.6, 35.0, Easing.inOut(Easing.quad));
  const busP = t < 33.55 ? busGo : 1 - busBack;
  const crossings = (t > 32.0 ? 1 : 0) + (t > 33.4 ? 1 : 0) + (t > 33.7 ? 1 : 0) + (t > 34.9 ? 1 : 0);

  const cap = (captions as any[]).find((k) => t >= k.s - 0.06 && t < k.e + 0.05);
  const prC = {lon: -123.057, lat: 48.987};
  const prBorder = {lon: -123.068, lat: 49.0021};
  const blaine = {lon: -122.757, lat: 49.0021};

  const satTint = <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.16} />;

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={US_BLUE} fillOpacity={0.22} />
            <rect width={6 / c.z} height={16 / c.z} fill="#9fd8ff" fillOpacity={0.5} />
          </pattern>
        </defs>

        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          {satTint}
          {/* coarse borders only when zoomed out */}
          {neFade > 0 && ['USA', 'CAN'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.45 * neFade} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
          {/* local land border (49th parallel) */}
          {localOn > 0 && <path d={G.BORDER_LOCAL} fill="none" stroke={borderRed > 0 ? '#ff3b30' : '#ffffff'} strokeOpacity={0.75 * localOn} strokeWidth={3 + 4 * borderRed} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" />}
          {borderRed > 0 && <path d={G.BORDER_LOCAL} fill="none" stroke="#ff3b30" strokeWidth={14} strokeOpacity={0.6 * borderRed} vectorEffect="non-scaling-stroke" filter="url(#neon)" />}
          {/* the 49th parallel, glowing */}
          {parallelSat > 0 && (
            <g opacity={Math.min(1, parallelSat)}>
              <path d={G.PARALLEL} fill="none" stroke="#ffd23f" strokeWidth={12} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.PARALLEL} fill="none" stroke="#fff1a8" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {/* mainland Washington */}
          {usMain > 0 && (
            <g opacity={Math.min(1, usMain)}>
              <path d={G.US_LOCAL} fill={US_BLUE} fillOpacity={0.22} />
              <path d={G.US_LOCAL} fill="none" stroke={US_GLOW} strokeWidth={9} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.US_LOCAL} fill="none" stroke="#d8f3ff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {/* Point Roberts */}
          <path d={G.PR} fill="url(#hatch)" opacity={prFill} />
          <path d={G.PR} fill={US_BLUE} fillOpacity={0.25} />
          <path d={G.PR} fill="none" stroke={US_GLOW} strokeWidth={(t > 18.4 && t < 20.2) || (t > 48.4 && t < 49.6) ? 11 + 6 * pulse : 11} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.PR} fill="none" stroke="#e6f8ff" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </g>

        {/* paper map (1846) */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {['USA', 'CAN', 'MEX'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null))}
          <path d={G.OREGON} fill="#c9a86a" fillOpacity={0.55 * oregon * (1 - Math.max(north, south))} />
          <path d={G.OREGON_N} fill="#c8302a" fillOpacity={0.78 * north} />
          <path d={G.OREGON_S} fill="#2f6fe0" fillOpacity={0.85 * south} />
          <path d={G.OREGON} fill="none" stroke="#5c4630" strokeWidth={3.5} strokeOpacity={oregon} strokeDasharray="10 7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* older (1818) part of the line, faint */}
          <path d={G.PARALLEL} fill="none" stroke="#5c4630" strokeWidth={3} strokeOpacity={0.5 * oregon} strokeDasharray="6 8" vectorEffect="non-scaling-stroke" />
          {/* the 1846 line, drawn west to the sea */}
          <path d={G.PARALLEL_1846} pathLength={1} fill="none" stroke="#1b1b1f" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${line1846} 1`} vectorEffect="non-scaling-stroke" />
          <path d={G.PARALLEL_1846} pathLength={1} fill="none" stroke="#ffe08a" strokeWidth={4} strokeLinecap="round" strokeDasharray={`${line1846} 1`} vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      {/* paper grain + vignettes */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* route + vehicles (screen space) */}
      {(routeVis > 0 || (t > 31.7 && t < 36.2)) && (() => {
        const pts = RP.map(([lon, lat]) => S(lon, lat));
        const d = 'M' + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L');
        const busRoute = t > 31.7 && t < 36.2 ? win(t, 31.7, 31.9, 35.6, 36.1) : 0;
        const op = Math.min(1, Math.max(routeVis, busRoute));
        const drawn = busRoute > 0 ? 1 : routeDraw;
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: op}}>
            <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${drawn} 1`} />
            <path d={d} fill="none" stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${drawn} 1`} />
            <circle cx={pts[0].x} cy={pts[0].y} r={12} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={12} fill="#fff" stroke={INK} strokeWidth={4} opacity={drawn > 0.97 ? 1 : 0} />
          </svg>
        );
      })()}
      {carVis > 0 && (() => {
        const p = routeAt(carP);
        const flip = Math.abs(p.ang) > 90;
        return (
          <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-80%) scaleX(${flip ? -1 : 1})`, opacity: Math.min(1, carVis)}}>
            <Car w={120} />
          </div>
        );
      })()}

      {/* ===== HOOK ===== */}
      {t < 5.0 && t < 1.9 &&
        at(prC.lon, 48.969, <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: 1 - ramp(t, 1.4, 1.85), transform: `scale(${interpolate(t, [0, 1.8], [1.08, 0.92])})`}}><UsFlag w={92} /><Label text="POINT ROBERTS" size={70} serif={false} spacing={2} stroke="#0d2a5a" /></div>, 'h1', 'translate(-50%,0%)')}
      {t < 1.9 &&
        at(-123.06, 49.04, <div style={{opacity: 1 - ramp(t, 1.4, 1.85), display: 'flex', alignItems: 'center', gap: 16}}><CaFlag w={92} /><Label text="CANADA" size={76} serif={false} spacing={3} stroke="#7a1010" /></div>, 'h2')}
      {t > 1.8 && t < 6.0 && (
        <>
          {at(-122.95, 49.2, <div style={{opacity: win(t, 1.9, 2.3, 5.2, 5.7), display: 'flex', alignItems: 'center', gap: 14}}><CaFlag w={80} /><Label text="CANADA" size={60} serif={false} spacing={3} stroke="#7a1010" /></div>, 'c2')}
          {at(-122.7, 48.94, <div style={{opacity: win(t, 3.5, 3.8, 5.2, 5.7), display: 'flex', alignItems: 'center', gap: 12}}><UsFlag w={70} /><Label text="USA" size={56} serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'u2')}
          {at(prC.lon, 48.966, <div style={{opacity: win(t, 1.9, 2.3, 5.2, 5.7)}}><Label text="POINT ROBERTS" size={38} serif={false} spacing={2} stroke="#0d2a5a" /></div>, 'p2', 'translate(-50%,0%)')}
        </>
      )}
      {t > 4.3 && t < 5.7 &&
        at(prC.lon, prC.lat, <div style={{transform: `scale(${pop(4.4, 5.3)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={260} color="#ffd23f" /></div>, 'q', 'translate(-50%,-75%)')}
      {t > 5.2 && t < 7.4 && (
        <>
          {at(prC.lon, prC.lat, <svg width={160} height={160} viewBox="0 0 160 160" style={{opacity: win(t, 5.3, 5.6, 6.9, 7.3)}}><circle cx={80} cy={80} r={30 + 40 * ((t * 1.2) % 1)} fill="none" stroke={US_GLOW} strokeWidth={6} opacity={1 - ((t * 1.2) % 1)} /><circle cx={80} cy={80} r={12} fill={US_BLUE} stroke="#fff" strokeWidth={4} /></svg>, 'ring')}
          {at(prC.lon, prC.lat, <div style={{opacity: win(t, 5.5, 5.8, 6.9, 7.3)}}><Label text="POINT ROBERTS" size={40} serif={false} spacing={2} stroke="#0d2a5a" /></div>, 'p3', 'translate(-50%,70%)')}
          {at(-123.12, 49.28, <div style={{opacity: win(t, 5.5, 5.9, 6.9, 7.3), display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 18, height: 18, borderRadius: 9, background: '#fff', border: `4px solid ${INK}`}} /><Label text="VANCOUVER" size={34} serif={false} spacing={2} /></div>, 'van', 'translate(-12px,-50%)')}
          {at(-122.0, 50.3, <div style={{opacity: win(t, 5.5, 5.9, 6.9, 7.3)}}><Label text="CANADA" size={60} serif={false} spacing={3} stroke="#7a1010" /></div>, 'c3')}
          {at(-121.6, 48.3, <div style={{opacity: win(t, 5.5, 5.9, 6.9, 7.3)}}><Label text="USA" size={60} serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'u3')}
        </>
      )}

      {/* ===== 1846 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1846" p={win(t, 7.4, 8.0, 11.6, 12.1)} color="#3a2414" />
      </div>
      {t > 7.8 && t < 14.2 && at(-121.0, 46.4, <div style={{opacity: win(t, 8.0, 8.5, 13.6, 14.1)}}><Label text="OREGON COUNTRY" size={44} color="#fff8ea" stroke="#3a2414" spacing={3} /></div>, 'oc')}
      {charAt(250, 930, 'britDip', 8.6, 13.9, {talking: t > 8.6 && t < 9.0, mood: 'neutral', seed: 1, size: 240})}
      {charAt(830, 960, 'usDip', 9.2, 13.9, {talking: t > 9.2 && t < 9.6, mood: 'happy', flip: true, seed: 2, size: 240})}
      {t > 12.3 && t < 14.0 && at(-109.5, 49, <div style={{transform: `scale(${pop(12.5, 13.6)})`}}><Label text="49°N" size={110} color="#ffe08a" stroke="#1b1b1f" spacing={2} /></div>, 'p49', 'translate(-50%,-115%)')}
      {t > 14.0 && t < 16.9 && at(-121.5, 52.6, <div style={{transform: `scale(${pop(14.05, 16.5)})`, display: 'flex', alignItems: 'center', gap: 14}}><Label text="BRITAIN" size={62} color="#fff" stroke="#7a1010" spacing={3} /></div>, 'nb')}
      {t > 15.2 && t < 16.9 && at(-119.5, 45.2, <div style={{transform: `scale(${pop(15.25, 16.5)})`, display: 'flex', alignItems: 'center', gap: 14}}><UsFlag w={80} /><Label text="AMERICA" size={62} color="#fff" stroke="#0d2a5a" spacing={3} /></div>, 'sa')}

      {/* ===== THE TIP ===== */}
      {t > 18.4 && t < 20.3 && at(-123.0, 49.0021, <div style={{opacity: win(t, 18.5, 18.8, 19.9, 20.2)}}><Label text="49°N" size={64} color="#ffe08a" stroke="#1b1b1f" spacing={2} /></div>, 'p49b', 'translate(-50%,-130%)')}
      {t > 18.6 && t < 20.3 && at(-123.04, 48.995, <div style={{transform: `scale(${pop(18.75, 19.9)}) translateY(${Math.sin(t * 8) * 8}px)`}}>
        <svg width={110} height={130} viewBox="0 0 110 130"><path d="M35,8 L75,8 L75,64 L102,64 L55,122 L8,64 L35,64 Z" fill="#ffd23f" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg>
      </div>, 'down', 'translate(-50%,-50%)')}
      {t > 20.2 && t < 23.4 && at(-123.075, 48.993, <div style={{transform: `scale(${pop(20.4, 23.0)})`, transformOrigin: '50% 100%'}}>
        <svg width={170} height={240} viewBox="0 0 120 170"><rect x={10} y={10} width={8} height={156} fill={INK} /><g transform={`skewY(${Math.sin(t * 5) * 4})`}><rect x={18} y={12} width={96} height={60} fill="#fff" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={18} y={12 + i * 8.6} width={96} height={4.3} fill="#b22234" />)}<rect x={18} y={12} width={42} height={30} fill="#3c3b6e" /></g></svg>
      </div>, 'pin', 'translate(-10%,-100%)')}
      {t > 21.0 && t < 23.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(21.2, 23.0)}>
            <svg width={64} height={64} viewBox="0 0 60 60"><rect x={6} y={6} width={48} height={48} fill={US_BLUE} fillOpacity={0.3} stroke={INK} strokeWidth={4} /><path d="M6,18 L18,6 M6,34 L34,6 M6,50 L50,6 M18,54 L54,18 M34,54 L54,34" stroke={US_BLUE} strokeWidth={3} /></svg>
            ≈ 5 SQ MI · 13 KM²
          </Badge>
        </div>
      )}
      {charAt(270, 640, 'britDip', 23.45, 26.3, {talking: t > 23.5 && t < 24.8, mood: t > 25.8 ? 'sad' : 'neutral', seed: 3, size: 250})}
      {charAt(820, 1130, 'usDip', 24.9, 26.3, {talking: t > 25.1 && t < 25.9, mood: 'neutral', flip: true, seed: 4, size: 250})}
      {t > 23.9 && t < 25.2 && (
        <div style={{position: 'absolute', left: 330, top: 330, transform: `scale(${pop(24.0, 24.9)})`}}>
          <div style={{background: '#fff', border: `5px solid ${INK}`, borderRadius: 30, padding: '10px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: INK, display: 'flex', alignItems: 'center', gap: 12}}>
            CAN WE HAVE IT?
          </div>
        </div>
      )}
      {t > 25.6 && t < 26.4 && (
        <div style={{position: 'absolute', left: 360, top: 700, transform: `scale(${pop(25.75, 26.1)}) rotate(-8deg)`}}>
          <Label text="NO!" size={170} color="#ffffff" stroke="#b3261e" serif={false} spacing={4} />
        </div>
      )}

      {/* ===== TODAY ===== */}
      {t > 26.6 && t < 29.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(26.8, 29.0)}>
            <svg width={70} height={70} viewBox="0 0 60 60"><circle cx={20} cy={18} r={9} fill={US_BLUE} stroke={INK} strokeWidth={3} /><path d="M6,52 Q20,26 34,52 Z" fill={US_BLUE} stroke={INK} strokeWidth={3} /><circle cx={40} cy={18} r={9} fill="#ff8a3d" stroke={INK} strokeWidth={3} /><path d="M26,52 Q40,26 54,52 Z" fill="#ff8a3d" stroke={INK} strokeWidth={3} /></svg>
            ≈ 1,200 PEOPLE
          </Badge>
        </div>
      )}
      {t > 27.4 && t < 29.4 && [[-123.075, 48.988, 27.6], [-123.05, 48.992, 27.9], [-123.035, 48.982, 28.2]].map(([lon, lat, st], i) =>
        at(lon, lat, <div style={{transform: `scale(${pop(st, 29.0)})`}}><svg width={90} height={86} viewBox="0 0 60 58"><path d="M6,26 L30,6 L54,26 Z" fill="#c8302a" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><rect x={11} y={26} width={38} height={28} fill="#fff7e6" stroke={INK} strokeWidth={4} /><rect x={25} y={36} width={10} height={18} fill={INK} /></svg></div>, 'hs' + i))}
      {t > 29.4 && t < 31.3 && (() => {
        const a = S(-123.073, 49.055), b = S(-123.066, 48.99);
        const p = ramp(t, 29.6, 30.5);
        return (
          <>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: win(t, 29.45, 29.6, 30.9, 31.25)}}>
              <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke="#0d3a7a" strokeWidth={22} strokeLinecap="round" />
              <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke="#4fc3ff" strokeWidth={12} strokeLinecap="round" strokeDasharray="22 16" strokeDashoffset={-t * 120} />
            </svg>
            {at(-123.073, 49.055, <div style={{transform: `scale(${pop(29.6, 30.9)})`, display: 'flex', alignItems: 'center', gap: 12}}>
              <svg width={90} height={116} viewBox="0 0 60 78"><path d="M30,4 C30,4 6,34 6,50 A24,24 0 0 0 54,50 C54,34 30,4 30,4 Z" fill="#4fc3ff" stroke={INK} strokeWidth={5} /><ellipse cx={21} cy={48} rx={5} ry={9} fill="#fff" opacity={0.7} /></svg>
              <CaFlag w={90} />
            </div>, 'drop', 'translate(-50%,-100%)')}
          </>
        );
      })()}

      {/* ===== SCHOOL BUS ===== */}
      {t > 31.7 && t < 36.1 && (() => {
        const p = routeAt(busP);
        const goingBack = t > 33.55;
        const flip = goingBack ? Math.abs(p.ang) < 90 : Math.abs(p.ang) > 90;
        return (
          <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-80%) scaleX(${flip ? -1 : 1})`, opacity: win(t, 31.75, 31.95, 35.7, 36.05)}}>
            <Bus w={160} />
          </div>
        );
      })()}
      {t > 31.7 && t < 36.1 && [prBorder, blaine].map((b, i) => at(b.lon, b.lat, <svg width={90} height={90} viewBox="0 0 90 90" style={{opacity: win(t, 31.8, 32.0, 35.7, 36.05)}}><circle cx={45} cy={45} r={18 + 16 * pulse} fill="none" stroke="#ff5a4f" strokeWidth={6} /><circle cx={45} cy={45} r={10} fill="#ff5a4f" stroke="#fff" strokeWidth={4} /></svg>, 'bx' + i))}
      {t > 31.8 && t < 36.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(31.9, 35.7)}>
            BORDER CROSSINGS:
            <span style={{display: 'inline-block', minWidth: 50, color: '#d52b1e', transform: `scale(${1 + 0.35 * Math.max(0, 1 - ((t - [32.0, 33.4, 33.7, 34.9].filter((x) => t > x).slice(-1)[0] || 0) * 4))})`}}>{crossings}</span>
          </Badge>
        </div>
      )}

      {/* ===== 2020 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="2020" p={win(t, 37.5, 38.1, 38.9, 39.2)} color="#7a1f14" />
      </div>
      {t > 37.0 && t < 40.3 && [prBorder, blaine].map((b, i) => at(b.lon, b.lat, <div style={{transform: `scale(${pop(i ? 37.3 : 37.1, 39.9)})`}}><NoEntry w={100} /></div>, 'ne' + i))}
      {t > 39.2 && t < 40.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap'}}>
          <Stamp text="CUT OFF" p={win(t, 39.3, 39.7, 39.95, 40.25)} color="#b3261e" size={140} rot={-7} />
        </div>
      )}

      {/* ===== 25 MILES ===== */}
      {t > 40.5 && t < 44.6 && at(-122.62, 48.93, <div style={{opacity: win(t, 40.7, 41.0, 44.1, 44.5), display: 'flex', alignItems: 'center', gap: 12}}><UsFlag w={70} /><Label text="USA" size={56} serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'u4', 'translate(-70%,-50%)')}
      {t > 41.2 && t < 44.6 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(41.4, 44.2)}>
            <svg width={70} height={40} viewBox="0 0 70 40"><path d="M4,20 L66,20 M4,8 L4,32 M66,8 L66,32" stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg>
            ≈ 25 MILES · 40 KM
          </Badge>
        </div>
      )}
      {t > 42.7 && t < 44.6 && at(-122.95, 49.13, <div style={{transform: `scale(${pop(42.9, 44.2)})`, display: 'flex', alignItems: 'center', gap: 14}}><CaFlag w={84} /><Label text="THROUGH CANADA" size={50} serif={false} spacing={2} stroke="#7a1010" /></div>, 'tc')}

      {/* ===== OUTRO ===== */}
      {t > 45.4 && t < 48.2 && at(-121.2, 49.0, <div style={{opacity: win(t, 45.5, 45.9, 47.7, 48.1)}}><Label text="49°N" size={80} color="#ffe08a" stroke="#1b1b1f" spacing={2} /></div>, 'p49c', 'translate(-50%,-120%)')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1846" p={win(t, 46.5, 47.0, 47.9, 48.3)} color="#3a2414" size={170} />
      </div>
      {t > 48.4 && t < 50.4 && at(prC.lon, 48.969, <div style={{display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${pop(48.6, 50.0)})`}}><UsFlag w={92} /><Label text="POINT ROBERTS" size={70} serif={false} spacing={2} stroke="#0d2a5a" /></div>, 'o1', 'translate(-50%,0%)')}
      {t > 50.3 && t < 53.6 && (
        <>
          {at(-122.95, 49.2, <div style={{opacity: win(t, 50.4, 50.8, 53.0, 53.5), display: 'flex', alignItems: 'center', gap: 14}}><CaFlag w={80} /><Label text="CANADA" size={60} serif={false} spacing={3} stroke="#7a1010" /></div>, 'c5')}
          {at(-122.7, 48.94, <div style={{opacity: win(t, 51.6, 51.9, 53.0, 53.5), display: 'flex', alignItems: 'center', gap: 12}}><UsFlag w={70} /><Label text="USA" size={56} serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'u5')}
        </>
      )}

      {/* CAPTION */}
      {cap && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 1240, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', transform: `scale(${interpolate(t - cap.s, [0, 0.09, 0.18], [0.85, 1.06, 1], {extrapolateRight: 'clamp'})})`}}>
          {cap.words.map((w: any, i: number) => {
            const active = t >= w.s - 0.03 && (i === cap.words.length - 1 || t < cap.words[i + 1].s - 0.03);
            return (
              <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 82, color: active ? '#ffd23f' : '#ffffff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)', letterSpacing: 1}}>
                {w.w}
              </span>
            );
          })}
        </div>
      )}

      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
