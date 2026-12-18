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
import {Character, CHARS, CharSpec} from '../lib/Character';
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, Captions, SatImages} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;

const DK_RED = '#c8102e';
const ICE = '#5ee7ff';
const NO_RED = '#ba0c2f';
const NO_BLUE = '#00205b';
const SE_BLUE = '#006aa7';
const SE_YEL = '#fecc00';

const MY: Record<string, CharSpec> = {
  ...CHARS,
  erik: {skin: '#f2c9a0', coat: '#7a4a2a', trim: '#c9a46a', hat: 'none', hatColor: '#555', hair: '#c2401f', beard: true, mustache: true, prop: 'none'},
  egede: {skin: '#f2cfa8', coat: '#1d1d22', trim: '#ffffff', hat: 'none', hatColor: '#222', hair: '#e8e2d4', prop: 'scroll'},
  inuk: {skin: '#c98d62', coat: '#e8dcc6', trim: '#8a6a48', hat: 'none', hatColor: '#8a6a48', hair: '#1e1612', prop: 'none'},
  dane: {skin: '#f2c9a0', coat: '#7a1f24', trim: '#ffffff', hat: 'tophat', hatColor: '#1b1b1f', hatBand: DK_RED, hair: '#6b4a2b', mustache: true, prop: 'flag', flag: [[DK_RED, '#ffffff']], flagType: 'nordic'},
  norw: {skin: '#f0c8a0', coat: '#2b3a67', trim: NO_RED, hat: 'none', hatColor: '#2b3a67', hair: '#e0c070', beard: true, prop: 'flag', flag: [[NO_RED, '#ffffff', NO_BLUE]], flagType: 'nordic'},
  usDip: {skin: '#f2c9a0', coat: '#2b2f3a', trim: '#3c3b6e', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#b22234', hair: '#4a3626', prop: 'scroll'},
};

// framings
const HOOK = {lon: -42.5, lat: 66.5, z: 34}; // Greenland fills the frame (settled hook framing = loop frame)
const BOTH = {lon: -20, lat: 64, z: 22}; // Greenland + Denmark + Scandinavia
const ERIK = {lon: -35, lat: 63.5, z: 40};
const NUUK = {lon: -44, lat: 63.5, z: 46};
const EAST = {lon: -28, lat: 72.5, z: 40};
const WEST = {lon: -55, lat: 69, z: 30};

const KEYS: Key[] = [
  {t: 0, ...HOOK, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 2.55, ...HOOK},
  {t: 3.4, ...BOTH},
  {t: 5.9, ...BOTH, z: 23},
  {t: 6.9, ...ERIK},
  {t: 15.6, ...ERIK, z: 42},
  {t: 18.6, ...NUUK},
  {t: 22.7, ...NUUK, z: 48},
  {t: 23.6, ...BOTH},
  {t: 27.6, ...BOTH, z: 23},
  {t: 28.6, ...EAST},
  {t: 32.2, ...EAST, z: 42},
  {t: 33.0, ...WEST},
  {t: 36.3, ...WEST, z: 31},
  {t: 37.9, ...HOOK},
  {t: 39.9, ...HOOK},
];
const cam = makeCam(KEYS, P);

const Badge: React.FC<{children: React.ReactNode; s: number; bgc?: string}> = ({children, s, bgc = '#fff7e6'}) => (
  <div style={{transform: `scale(${s})`, background: bgc, border: `6px solid ${INK}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const NordicFlag: React.FC<{field: string; cross: string; inner?: string; w?: number}> = ({field, cross, inner, w = 96}) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 74 50">
    <rect width={74} height={50} fill={field} />
    <rect x={21} width={10} height={50} fill={cross} />
    <rect y={20} width={74} height={10} fill={cross} />
    {inner && <rect x={23.5} width={5} height={50} fill={inner} />}
    {inner && <rect y={22.5} width={74} height={5} fill={inner} />}
    <rect width={74} height={50} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);

const FlagPin: React.FC<{field: string; cross: string; inner?: string; size?: number}> = ({field, cross, inner, size = 110}) => (
  <div style={{position: 'relative', width: size, height: size * 1.25}}>
    <div style={{position: 'absolute', left: 4, top: 0, width: 8, height: size * 1.25, background: INK, borderRadius: 4}} />
    <div style={{position: 'absolute', left: 12, top: 4}}>
      <NordicFlag field={field} cross={cross} inner={inner} w={size * 0.9} />
    </div>
  </div>
);

const Ship: React.FC<{w?: number; sail?: string}> = ({w = 110, sail = '#d8392b'}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 100 80">
    <path d="M50,6 L50,52" stroke={INK} strokeWidth={5} />
    <path d="M52,10 L84,46 L52,46 Z" fill={sail} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M48,14 L22,46 L48,46 Z" fill="#fff4dc" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M6,54 L94,54 L80,72 L20,72 Z" fill="#7a4a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const House: React.FC<{w?: number; grey?: number}> = ({w = 70, grey = 0}) => (
  <svg width={w} height={w} viewBox="0 0 60 60" style={{filter: `grayscale(${grey})`}}>
    <path d="M6,30 L30,8 L54,30 Z" fill="#8a5a32" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={12} y={30} width={36} height={24} fill="#d9b98a" stroke={INK} strokeWidth={4} />
    <rect x={25} y={38} width={10} height={16} fill={INK} />
  </svg>
);

const GoldBars: React.FC<{w?: number}> = ({w = 170}) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 120 90">
    {[[10, 58], [44, 58], [78, 58], [27, 34], [61, 34], [44, 10]].map(([x, y], i) => (
      <g key={i}>
        <path d={`M${x},${y + 24} L${x + 6},${y} L${x + 28},${y} L${x + 34},${y + 24} Z`} fill="#f5c542" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M${x + 9},${y + 5} L${x + 24},${y + 5}`} stroke="#fff3b0" strokeWidth={3} strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

const Gavel: React.FC<{w?: number}> = ({w = 170}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <rect x={20} y={18} width={44} height={22} rx={5} fill="#8a5a32" stroke={INK} strokeWidth={4} transform="rotate(-35 42 29)" />
    <rect x={44} y={34} width={10} height={52} rx={4} fill="#b07a45" stroke={INK} strokeWidth={4} transform="rotate(-35 42 29)" />
    <rect x={8} y={84} width={60} height={10} rx={4} fill="#5e4329" stroke={INK} strokeWidth={4} />
  </svg>
);

const Lock: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <path d="M18,28 L18,18 Q18,6 30,6 Q42,6 42,18 L42,28" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={10} y={26} width={40} height={30} rx={6} fill="#f5c542" stroke={INK} strokeWidth={4} />
    <circle cx={30} cy={40} r={5} fill={INK} />
  </svg>
);

// polyline helper: point at fraction f along lon/lat waypoints
function along(pts: number[][], f: number) {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(X(pts[i][0]) - X(pts[i - 1][0]), Y(pts[i][1]) - Y(pts[i - 1][1]));
    seg.push(d);
    tot += d;
  }
  let r = Math.max(0, Math.min(1, f)) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (r <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, r / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    r -= seg[i];
  }
  return pts[pts.length - 1];
}

const ERIK_ROUTE = [[-21.5, 64.9], [-30, 63.2], [-39, 60.6], [-43.6, 59.4], [-46.5, 60.4], [-45.6, 61.0]];
const EGEDE_ROUTE = [[-4, 61.2], [-25, 60.0], [-42.5, 59.0], [-48.5, 61.5], [-51.2, 64.0]];
const DK_PTS: number[][] = G.DK_PTS;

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
  const charAt = (lon: number, lat: number, spec: string, start: number, end: number, opts: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const p = S(lon, lat);
    const size = opts.size ?? 220;
    return (
      <div key={spec + start} style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={MY[spec]} frame={frame} talking={opts.talking} mood={opts.mood} flip={opts.flip} seed={opts.seed} />
      </div>
    );
  };
  const topBadge = (key: string, s: number, node: React.ReactNode, top = 250, bgc?: string) =>
    s > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <Badge s={s} bgc={bgc}>{node}</Badge>
      </div>
    ) : null;
  const stampTop = (text: string, p: number, top = 230, size = 170, color = '#3a2414') =>
    p > 0 ? (
      <div key={'st' + text} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <Stamp text={text} p={p} color={color} size={size} />
      </div>
    ) : null;

  // looks: satellite (0–6.3, 36.6–end) ↔ paper (6.3–36.6)
  const paper = Math.min(ramp(t, 5.9, 6.6), 1 - ramp(t, 36.3, 37.0));
  const sat = 1 - paper;

  // hook: 50 true-size Denmarks pop over Greenland from frame 0
  const copyOut = 1 - ramp(t, 2.55, 3.0);
  const copyScale = (i: number) => {
    const st = -0.5 + i * 0.045; // first copies already visible on frame 0
    const s = spring({frame: (t - st) * fps, fps, config: {damping: 10, mass: 0.5}});
    return Math.max(0, s) * copyOut;
  };
  const grlGlowSat = Math.max(1 - ramp(t, 2.9, 3.4), ramp(t, 36.8, 37.6));
  const dkGlow = win(t, 2.8, 3.2, 5.7, 6.2);
  const grlDanish = win(t, 3.3, 3.8, 5.7, 6.2);
  const arcDraw = ramp(t, 3.1, 3.8, Easing.inOut(Easing.quad)) * (1 - ramp(t, 5.7, 6.1));

  // paper fills
  const green = win(t, 10.8, 11.3, 12.2, 12.8);
  const colony = ramp(t, 21.4, 22.2);
  const dkNor = win(t, 23.2, 23.8, 27.3, 27.9);
  const norSwe = ramp(t, 24.5, 25.3) * (1 - ramp(t, 27.3, 27.9));
  const claim = win(t, 29.6, 30.2, 31.3, 31.8);
  const pulse = Math.max(0, Math.sin(t * 9)) * 8;

  const erikShip = along(ERIK_ROUTE, ramp(t, 8.0, 10.0, Easing.inOut(Easing.quad)));
  const egedeShip = along(EGEDE_ROUTE, ramp(t, 16.4, 18.7, Easing.inOut(Easing.quad)));

  const routePath = (pts: number[][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(3)},${Y(p[1]).toFixed(3)}`).join('');

  // Denmark -> Greenland arc (screen space)
  const a0 = S(10.5, 56.2), a1 = S(-41, 71.5);
  const mid = {x: (a0.x + a1.x) / 2, y: Math.min(a0.y, a1.y) - 260};

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="hatchDK" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={DK_RED} fillOpacity={0.22} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ffffff" fillOpacity={0.6} />
          </pattern>
          <pattern id="hatchNO" patternUnits="userSpaceOnUse" width={18 / c.z} height={18 / c.z} patternTransform="rotate(-45)">
            <rect width={18 / c.z} height={18 / c.z} fill={NO_RED} fillOpacity={0.9} />
            <rect width={7 / c.z} height={18 / c.z} fill={NO_BLUE} fillOpacity={0.95} />
          </pattern>
        </defs>

        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.18} />
          {['CAN', 'ISL', 'NOR', 'SWE', 'FIN', 'GBR', 'IRL', 'DEU', 'NLD', 'BEL', 'FRA', 'POL', 'RUS', 'EST', 'LVA', 'LTU', 'BLR', 'FRO', 'USA'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null,
          )}
          {/* Greenland neon */}
          <path d={G.GRL} fill={ICE} fillOpacity={0.12 * grlGlowSat} />
          <path d={G.GRL} fill="url(#hatchDK)" opacity={grlDanish} />
          <path d={G.GRL} fill="none" stroke={ICE} strokeWidth={10} strokeOpacity={0.6 * grlGlowSat} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.GRL} fill="none" stroke="#d8fbff" strokeWidth={2.4} strokeOpacity={Math.max(grlGlowSat, 0.5)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* 50 Denmarks */}
          {copyOut > 0 &&
            (G.DK_COPIES as string[]).map((d, i) => {
              const s = copyScale(i);
              if (s <= 0.01) return null;
              const cx = X(DK_PTS[i][0]), cy = Y(DK_PTS[i][1]);
              return (
                <g key={i} transform={`translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`}>
                  <path d={d} fill={DK_RED} fillOpacity={0.85} stroke="#ffffff" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </g>
              );
            })}
          {/* real Denmark */}
          <path d={G.DNK} fill={DK_RED} fillOpacity={0.7 * dkGlow} />
          <path d={G.DNK} fill="none" stroke="#ff4a5a" strokeWidth={10} strokeOpacity={0.7 * dkGlow} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
          <path d={G.DNK} fill="none" stroke="#ffd2d6" strokeWidth={2.4} strokeOpacity={dkGlow} vectorEffect="non-scaling-stroke" />
        </g>

        {/* paper map */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {['CAN', 'USA', 'ISL', 'NOR', 'SWE', 'FIN', 'GBR', 'IRL', 'DEU', 'NLD', 'BEL', 'FRA', 'POL', 'RUS', 'EST', 'LVA', 'LTU', 'BLR', 'FRO', 'DNK', 'ESP', 'PRT', 'CHE', 'AUT', 'CZE'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null,
          )}
          <path d={G.GRL} fill="#f4efe2" stroke="#8a6f4d" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* Erik's "green land" */}
          <path d={G.GRL} fill="#7fbf5a" fillOpacity={0.85 * green} />
          {/* Danish colony from 1721 */}
          <path d={G.GRL} fill={DK_RED} fillOpacity={0.55 * colony} />
          {/* 1814: Denmark–Norway, then Norway to Sweden */}
          {['DNK', 'NOR', 'ISL', 'FRO'].map((k) => (
            <path key={'dn' + k} d={G[k]} fill={DK_RED} fillOpacity={0.8 * dkNor} />
          ))}
          <path d={G.NOR} fill={SE_BLUE} fillOpacity={0.9 * norSwe} />
          <path d={G.SWE} fill={SE_BLUE} fillOpacity={0.9 * Math.max(norSwe, win(t, 24.3, 24.8, 27.3, 27.9))} />
          <path d={G.GRL} fill="none" stroke="#7a0f1d" strokeWidth={6 + pulse} strokeOpacity={win(t, 25.9, 26.3, 27.2, 27.6)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* 1931 Norwegian claim */}
          <path d={G.NOR_CLAIM} fill="url(#hatchNO)" opacity={claim} />
          <path d={G.NOR_CLAIM} fill="none" stroke={NO_BLUE} strokeWidth={4} strokeDasharray="10 8" strokeOpacity={claim} vectorEffect="non-scaling-stroke" />
          {/* routes */}
          {t > 7.9 && t < 15.6 && (
            <path d={routePath(ERIK_ROUTE)} pathLength={1} fill="none" stroke="#7a1f14" strokeWidth={5} strokeDasharray={`${ramp(t, 8.0, 10.0, Easing.inOut(Easing.quad))} 1`} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={1 - ramp(t, 14.9, 15.5)} />
          )}
          {t > 16.3 && t < 22.8 && (
            <path d={routePath(EGEDE_ROUTE)} pathLength={1} fill="none" stroke="#1d1d22" strokeWidth={5} strokeDasharray={`${ramp(t, 16.4, 18.7, Easing.inOut(Easing.quad))} 1`} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={1 - ramp(t, 22.2, 22.7)} />
          )}
          {['GRL', 'DNK', 'NOR', 'SWE', 'ISL'].map((k) => (
            <path key={'o' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
        </g>
      </svg>

      {/* paper grain + vignette */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK ===== */}
      {(t < 2.9 || t > 37.2) && at(-41, 76.2, <div style={{opacity: t < 3 ? 1 - ramp(t, 2.55, 2.85) : ramp(t, 37.3, 37.8)}}><Label text="GREENLAND" size={78} color="#e8fdff" stroke="#05303a" spacing={6} /></div>, 'grl')}
      {t < 3.0 && (() => {
        const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}}); // ~0.6 already on frame 0
        const s = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.5, 2.9, Easing.in(Easing.cubic)));
        const jitter = t < 0.35 ? Math.sin(t * 90) * 6 : 0;
        return (
          <div style={{position: 'absolute', left: 0, right: 0, top: 178, display: 'flex', justifyContent: 'center', transform: `translateX(${jitter}px)`}}>
            <div style={{transform: `scale(${s}) rotate(-3deg)`, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(10,14,22,0.82)', border: `6px solid ${ICE}`, borderRadius: 30, padding: '10px 34px 14px', boxShadow: `0 0 40px ${ICE}`}}>
              <Label text="50×" size={150} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <NordicFlag field={DK_RED} cross="#ffffff" w={110} />
                <div style={{marginTop: 6}}><Label text="DENMARK" size={52} color="#fff" serif={false} spacing={2} stroke="#111" /></div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* belongs to Denmark */}
      {dkGlow > 0 && at(-11, 57, <div style={{opacity: dkGlow}}><Label text="DENMARK" size={50} color="#fff" stroke="#7a0f1d" spacing={4} /></div>, 'dkl')}
      {arcDraw > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <path d={`M${a0.x},${a0.y} Q${mid.x},${mid.y} ${a1.x},${a1.y}`} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${arcDraw} 1`} />
        </svg>
      )}
      {t > 3.5 && t < 6.2 && at(-41, 71.5, <div style={{transform: `scale(${pop(3.6, 5.8)})`, transformOrigin: '10% 100%'}}><FlagPin field={DK_RED} cross="#ffffff" size={120} /></div>, 'pin1', 'translate(-8%,-100%)')}
      {t > 4.6 && t < 6.2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', transform: `scale(${pop(4.7, 5.8)}) rotate(${Math.sin(t * 6) * 6}deg)`}}>
          <Label text="?" size={300} color="#ffd23f" />
        </div>
      )}

      {/* ===== ERIK THE RED ===== */}
      {t > 6.6 && t < 15.6 && at(-18.6, 65.6, <div style={{opacity: win(t, 6.8, 7.3, 14.9, 15.5)}}><Label text="ICELAND" size={52} color="#fff" stroke="#5c4630" spacing={4} /></div>, 'isl')}
      {charAt(-19.5, 64.3, 'erik', 7.7, 8.4, {talking: false, seed: 1, size: 200})}
      {t > 7.95 && t < 10.4 && at(erikShip[0], erikShip[1], <div style={{transform: `scale(${pop(7.95, 10.0)}) translateY(${Math.sin(t * 5) * 4}px)`}}><Ship w={120} /></div>, 'eship')}
      {charAt(-37.5, 65.3, 'erik', 9.9, 13.6, {talking: t > 10.3 && t < 12.3, mood: 'happy', seed: 1, size: 220})}
      {t > 10.7 && t < 12.9 && at(-37, 73.5, (
        <div style={{transform: `scale(${pop(10.8, 12.5)}) rotate(4deg)`, background: '#fff7e6', border: `5px solid ${INK}`, borderRadius: 18, padding: '10px 22px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
          <Label text="GREEN LAND!" size={56} color="#3f7a3a" serif={false} spacing={1} stroke="#fff7e6" />
        </div>
      ), 'sign')}
      {t > 11.2 && t < 12.9 && at(-40, 76.5, <div style={{transform: `scale(${pop(11.3, 12.5)})`}}><Label text="(it's mostly ice)" size={40} color="#fff" serif={false} spacing={1} /></div>, 'ice')}
      {[[-45.6, 61.1], [-50.6, 64.1], [-47.2, 61.6]].map(([lo, la], i) =>
        t > 10.0 && t < 15.6
          ? at(lo, la, <div style={{transform: `scale(${pop(10.1 + i * 0.25, 15.0) * (1 - 0.55 * ramp(t, 14.6, 15.2))})`, opacity: 1 - 0.6 * ramp(t, 14.6, 15.0)}}><House w={66} grey={ramp(t, 14.5, 14.9)} /></div>, 'h' + i)
          : null,
      )}
      {t > 12.5 && t < 15.6 && at(-31, 62.4, <div style={{opacity: win(t, 12.6, 13.1, 14.9, 15.4)}}><Label text="NORSE VILLAGES" size={44} color="#fff" stroke="#5c4630" spacing={2} serif={false} /></div>, 'nv')}
      {t > 14.6 && t < 15.6 && [[-45.6, 61.1], [-50.6, 64.1], [-47.2, 61.6]].map(([lo, la], i) =>
        at(lo, la, <div style={{opacity: win(t, 14.6, 14.75, 15.1, 15.5), transform: `scale(${1 + ramp(t, 14.6, 15.4) * 1.4})`}}><svg width={90} height={90} viewBox="0 0 60 60"><circle cx={30} cy={30} r={20} fill="#cfc6b8" opacity={0.85} /><circle cx={18} cy={24} r={12} fill="#e6dfd4" /><circle cx={42} cy={22} r={11} fill="#e6dfd4" /></svg></div>, 'p' + i),
      )}
      {t > 14.65 && t < 15.6 && at(-48, 66.0, <div style={{transform: `scale(${pop(14.7, 15.3)})`}}><Label text="GONE" size={90} color="#ffd23f" serif={false} spacing={4} stroke="#111" /></div>, 'gone')}

      {/* ===== 1721 EGEDE ===== */}
      {stampTop('1721', win(t, 15.8, 16.3, 18.6, 19.0))}
      {t > 16.3 && t < 19.0 && at(egedeShip[0], egedeShip[1], <div style={{transform: `scale(${pop(16.3, 18.6)}) translateY(${Math.sin(t * 5) * 4}px)`}}><Ship w={120} sail="#ffffff" /></div>, 'gship')}
      {charAt(-56.5, 64.3, 'egede', 18.6, 22.6, {talking: t > 18.6 && t < 19.2, seed: 2, size: 210})}
      {t > 18.8 && t < 22.8 && at(-56.5, 63.2, <div style={{opacity: win(t, 18.9, 19.3, 22.2, 22.7)}}><Label text="HANS EGEDE" size={40} color="#fff" serif={false} spacing={1} stroke="#111" /></div>, 'eg')}
      {charAt(-42.5, 64.9, 'inuk', 20.0, 22.6, {mood: t > 21.4 ? 'shock' : 'happy', flip: true, seed: 3, size: 200})}
      {t > 20.0 && t < 22.8 && at(-42.5, 63.8, <div style={{opacity: win(t, 20.1, 20.5, 22.2, 22.7)}}><Label text="INUIT" size={40} color="#fff" serif={false} spacing={2} stroke="#111" /></div>, 'in')}
      {t > 21.4 && t < 23.0 && at(-41, 71.5, <div style={{transform: `scale(${pop(21.5, 22.6)})`, transformOrigin: '10% 100%'}}><FlagPin field={DK_RED} cross="#ffffff" size={120} /></div>, 'pin2', 'translate(-8%,-100%)')}
      {topBadge('colony', pop(21.6, 22.6, 10), <><NordicFlag field={DK_RED} cross="#ffffff" w={78} />DANISH COLONY</>, 250)}

      {/* ===== 1814 ===== */}
      {stampTop('1814', win(t, 23.1, 23.6, 25.0, 25.4))}
      {t > 23.4 && t < 27.9 && at(-4, 69.2, <div style={{opacity: win(t, 23.5, 24.0, 24.4, 24.8)}}><Label text="DENMARK–NORWAY" size={52} color="#fff" stroke="#7a0f1d" spacing={2} serif={false} /></div>, 'dn')}
      {t > 24.5 && t < 27.9 && at(2, 71, <div style={{opacity: win(t, 24.6, 25.0, 27.3, 27.8)}}><Label text="TO SWEDEN" size={54} color="#fff" stroke={SE_BLUE} spacing={2} serif={false} /></div>, 'sw')}
      {t > 24.9 && t < 27.9 && at(15.5, 63.5, <div style={{transform: `scale(${pop(25.0, 27.4)})`, transformOrigin: '10% 100%'}}><FlagPin field={SE_BLUE} cross={SE_YEL} size={96} /></div>, 'pinse', 'translate(-8%,-100%)')}
      {charAt(9.3, 55.4, 'dane', 25.6, 27.4, {talking: t > 25.9 && t < 26.9, mood: 'happy', flip: true, seed: 4, size: 190})}
      {t > 26.0 && t < 27.9 && at(-41, 72, <div style={{transform: `scale(${pop(26.2, 27.4)})`}}><Lock w={120} /></div>, 'lock')}
      {t > 26.0 && t < 27.9 && at(-41, 66.3, <div style={{opacity: win(t, 26.2, 26.6, 27.3, 27.8)}}><Label text="STAYS DANISH" size={50} color="#fff" stroke="#7a0f1d" spacing={2} serif={false} /></div>, 'kept')}

      {/* ===== 1931 NORWAY CLAIM ===== */}
      {stampTop('1931', win(t, 28.0, 28.5, 30.5, 30.9))}
      {charAt(-21.2, 74.6, 'norw', 29.2, 31.9, {talking: t > 29.5 && t < 30.6, mood: t > 31.3 ? 'sad' : 'happy', seed: 5, size: 200})}
      {t > 29.6 && t < 32.0 && at(-37.5, 73.6, <div style={{opacity: win(t, 29.7, 30.1, 31.2, 31.6)}}><Label text="NORWAY'S CLAIM" size={46} color="#fff" stroke={NO_BLUE} spacing={1} serif={false} /></div>, 'nc')}
      {t > 30.9 && t < 32.4 && at(-36, 70.2, <div style={{transform: `scale(${pop(31.0, 32.0)}) rotate(${interpolate(t, [31.0, 31.2, 31.35], [-30, 10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}deg)`, transformOrigin: '80% 90%'}}><Gavel w={170} /></div>, 'gavel')}
      {topBadge('court', pop(31.25, 32.1, 10), <><span>WORLD COURT 1933:</span><NordicFlag field={DK_RED} cross="#ffffff" w={70} /></>, 250)}

      {/* ===== 1946 USA ===== */}
      {stampTop('1946', win(t, 32.5, 33.0, 34.4, 34.8))}
      {charAt(-77, 67.2, 'usDip', 32.7, 36.2, {talking: t > 32.8 && t < 34.6, mood: t > 35.4 ? 'sad' : 'happy', seed: 6, size: 210})}
      {t > 33.4 && t < 36.4 && at(-64, 68.9, <div style={{transform: `scale(${pop(33.5, 36.0)})`}}><GoldBars w={170} /></div>, 'gold')}
      {topBadge('offer', pop(34.0, 36.0, 10), <>$100,000,000 IN GOLD</>, 430)}
      {charAt(-40.5, 71.2, 'dane', 34.9, 36.2, {talking: t > 35.1 && t < 35.9, mood: 'neutral', flip: true, seed: 7, size: 200})}
      {t > 35.3 && t < 36.4 && at(-27, 69.5, <div style={{whiteSpace: 'nowrap'}}><Stamp text="NO!" p={win(t, 35.4, 35.8, 35.95, 36.3)} color="#b3261e" size={120} rot={-8} /></div>, 'no')}

      {/* ===== TODAY ===== */}
      {topBadge('self', pop(37.5, 39.1, 10), <><span style={{color: '#0b6a7a'}}>SELF-RULE</span><span style={{fontSize: 34}}>since 2009</span></>, 230, '#effcff')}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />

      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
