import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, spring, interpolateColors} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/playfair-display/900.css';
import geo from './geo.json';
import captions from './captions.json';
import timing from './timing.json';
import s2 from './s2.json';
import episode from './episode.json';
import bg from './bg.json';
import {Character, CharSpec} from '../lib/Character';
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, Captions, SatImages} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const DUR: number = (timing as any).duration;
const PT = G.PTS as Record<string, [number, number]>;

const HR = '#ff3b30'; // Croatia: red neon
const BA = '#ffd23f'; // Bosnia strip: gold neon
const RAG_P = '#6a5acd'; // Ragusa (paper)
const VEN_P = '#c0392b'; // Venice (paper)
const OTT_P = '#3f8f5a'; // Ottoman (paper)
const LAND_P = '#ead9b4';
const SEA_P = '#b7cdc6';

const SPECS: Record<string, CharSpec> = {
  rector: {skin: '#f2c9a0', coat: '#6a5acd', trim: '#f5c542', hat: 'wide', hatColor: '#1d1d24', hatBand: '#6a5acd', hair: '#5a3b26', beard: true, prop: 'scroll'},
  doge: {skin: '#f0c8a4', coat: '#c0392b', trim: '#f5c542', hat: 'cone', hatColor: '#c0392b', hatBand: '#f5c542', hair: '#e8e8e8', beard: true, prop: 'none'},
  venSol: {skin: '#efc29a', coat: '#c0392b', trim: '#f5c542', hat: 'kepi', hatColor: '#c0392b', hatBand: '#f5c542', hair: '#3b2a1e', mustache: true, prop: 'flag', flag: [['#b0232a']], flagType: 'h'},
  pasha: {skin: '#e0b48a', coat: '#2e7d4f', trim: '#f5c542', hat: 'crown', hatColor: '#f4f1e8', hatBand: '#c8302a', hair: '#2e2118', beard: true, prop: 'flag', flag: [['#c8302a']], flagType: 'h'},
};

// framings
const HOOK = {lon: 17.82, lat: 42.757, z: 1500}; // strip + Dubrovnik (settled hook = loop frame)
const CRO = {lon: 16.3, lat: 43.26, z: 225};
const NMID = {lon: 17.65, lat: 42.9, z: 900};
const DUB = {lon: 18.07, lat: 42.67, z: 3000};
const RAG = {lon: 17.65, lat: 42.8, z: 800};
const VEN = {lon: 15.4, lat: 43.7, z: 150};
const CRAZY = {lon: 17.9, lat: 42.85, z: 700};
const GIFT = {lon: 17.95, lat: 42.72, z: 700};
const BUF = {lon: 17.95, lat: 42.75, z: 600};
const STAY = {lon: 17.95, lat: 42.75, z: 680};
const BOS = {lon: 17.66, lat: 42.9, z: 2300};
const BOS2 = {lon: 17.64, lat: 42.9, z: 2000};
const NEUMC = {lon: 17.62, lat: 42.92, z: 2300};
const BRG = {lon: 17.54, lat: 42.932, z: 4200};
const ROUTE = {lon: 17.62, lat: 42.89, z: 2000};

const KEYS: Key[] = [
  {t: 0, lon: 17.855, lat: 42.78, z: HOOK.z * 1.45},
  {t: 0.7, ...HOOK},
  {t: 2.95, ...HOOK, z: 1560},
  {t: 4.4, ...CRO},
  {t: 5.0, ...CRO, z: 240},
  {t: 6.0, ...NMID},
  {t: 6.75, ...NMID, z: 960},
  {t: 7.5, ...DUB},
  {t: 8.2, ...DUB, z: 3200},
  {t: 9.0, ...RAG},
  {t: 9.6, ...RAG, z: 830},
  {t: 10.8, ...VEN},
  {t: 13.7, ...VEN, z: 158},
  {t: 14.6, ...CRAZY},
  {t: 15.95, ...CRAZY, z: 730},
  {t: 16.6, ...GIFT},
  {t: 20.6, ...GIFT, z: 740},
  {t: 21.3, ...BUF},
  {t: 24.9, ...BUF, z: 620},
  {t: 25.6, ...STAY},
  {t: 27.6, ...STAY, z: 700},
  {t: 28.5, ...BOS},
  {t: 29.9, ...BOS, z: 2350},
  {t: 30.5, ...BOS2},
  {t: 32.0, ...BOS2, z: 2050},
  {t: 32.7, ...NEUMC},
  {t: 34.3, ...NEUMC, z: 2400},
  {t: 34.95, ...BRG},
  {t: 35.35, ...BRG, z: 4300},
  {t: 36.0, ...ROUTE},
  {t: 36.9, ...HOOK},
  {t: DUR + 0.6, ...HOOK},
];
const cam = makeCam(KEYS, P);

const Flag: React.FC<{k: 'hr' | 'ba' | 'ven' | 'ott' | 'rag'; w?: number}> = ({k, w = 100}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    {k === 'hr' && (
      <>
        <rect width={90} height={20} fill="#d52b1e" />
        <rect y={20} width={90} height={20} fill="#fff" />
        <rect y={40} width={90} height={20} fill="#1f4fa0" />
        <path d="M36,14 L54,14 L54,34 Q45,42 36,34 Z" fill="#fff" stroke="#d52b1e" strokeWidth={2} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => ((r + c) % 2 === 0 ? <rect key={r + '' + c} x={36 + c * 6} y={14 + r * 6} width={6} height={6} fill="#d52b1e" /> : null)))}
      </>
    )}
    {k === 'ba' && (
      <>
        <rect width={90} height={60} fill="#1f3f9f" />
        <path d="M24,0 L70,0 L70,60 Z" fill="#fecb00" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={18 + i * 9} cy={2 + i * 10} r={2.8} fill="#fff" />)}
      </>
    )}
    {k === 'ven' && (
      <>
        <rect width={90} height={60} fill="#b0232a" />
        <circle cx={40} cy={30} r={15} fill="#f5c542" stroke={INK} strokeWidth={2} />
        <path d="M30,30 Q40,18 50,30 Q40,40 30,30 Z" fill="#b0232a" />
      </>
    )}
    {k === 'ott' && (
      <>
        <rect width={90} height={60} fill="#c8302a" />
        <circle cx={38} cy={30} r={15} fill="#fff" />
        <circle cx={43} cy={30} r={12} fill="#c8302a" />
        <circle cx={58} cy={30} r={4.5} fill="#fff" />
      </>
    )}
    {k === 'rag' && (
      <>
        <rect width={90} height={60} fill="#fff" />
        <text x={45} y={40} textAnchor="middle" fontFamily="Playfair Display" fontWeight={900} fontSize={17} fill="#c8302a">LIBERTAS</text>
      </>
    )}
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const GiftBox: React.FC<{w?: number}> = ({w = 80}) => (
  <svg width={w} height={w} viewBox="0 0 80 80">
    <rect x={10} y={32} width={60} height={42} rx={4} fill="#ffd23f" stroke={INK} strokeWidth={5} />
    <rect x={6} y={22} width={68} height={14} rx={3} fill="#ffe27a" stroke={INK} strokeWidth={5} />
    <rect x={35} y={22} width={10} height={52} fill="#c8302a" stroke={INK} strokeWidth={3} />
    <path d="M40,22 Q24,2 18,14 Q16,24 40,22 Q56,2 62,14 Q64,24 40,22 Z" fill="#c8302a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);
const Scissors: React.FC<{w?: number; open?: number}> = ({w = 110, open = 0}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <g transform={`rotate(${-open * 14} 50 50)`}>
      <path d="M50,50 L94,22" stroke="#e8eef5" strokeWidth={9} strokeLinecap="round" />
      <circle cx={22} cy={70} r={13} fill="none" stroke={HR} strokeWidth={7} />
      <path d="M50,50 L32,62" stroke={HR} strokeWidth={7} />
    </g>
    <g transform={`rotate(${open * 14} 50 50)`}>
      <path d="M50,50 L94,78" stroke="#e8eef5" strokeWidth={9} strokeLinecap="round" />
      <circle cx={22} cy={30} r={13} fill="none" stroke={HR} strokeWidth={7} />
      <path d="M50,50 L32,38" stroke={HR} strokeWidth={7} />
    </g>
    <circle cx={50} cy={50} r={5} fill={INK} />
  </svg>
);
const Cross: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w} viewBox="0 0 90 90">
    <circle cx={45} cy={45} r={38} fill="rgba(255,255,255,0.9)" stroke="#c8302a" strokeWidth={8} />
    <path d="M26,26 L64,64 M64,26 L26,64" stroke="#c8302a" strokeWidth={12} strokeLinecap="round" />
  </svg>
);
const Lock: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w * 1.2} viewBox="0 0 60 72">
    <path d="M16,34 L16,22 Q16,6 30,6 Q44,6 44,22 L44,34" fill="none" stroke={INK} strokeWidth={7} />
    <rect x={8} y={32} width={44} height={34} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={5} />
    <circle cx={30} cy={48} r={5} fill={INK} />
  </svg>
);
const Star: React.FC<{w?: number; color?: string}> = ({w = 46, color = '#fff'}) => (
  <svg width={w} height={w} viewBox="0 0 50 50">
    <path d="M25,3 L31,19 L48,19 L34,30 L39,47 L25,37 L11,47 L16,30 L2,19 L19,19 Z" fill={color} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);
const Car: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60">
    <path d="M10,40 L14,24 Q18,16 28,16 L66,16 Q76,16 82,26 L92,32 Q96,34 96,40 L96,46 L6,46 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M30,20 L46,20 L46,30 L24,30 Z M52,20 L66,20 Q72,20 76,30 L52,30 Z" fill="#bfe6ff" stroke={INK} strokeWidth={3} />
    <circle cx={28} cy={48} r={9} fill="#333" stroke={INK} strokeWidth={4} />
    <circle cx={74} cy={48} r={9} fill="#333" stroke={INK} strokeWidth={4} />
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
  const tag = (lon: number, lat: number, text: string, a: number, b: number, o: {size?: number; color?: string; stroke?: string; serif?: boolean; spacing?: number; anchor?: string} = {}) =>
    t > a && t < b + 0.5 ? at(lon, lat, <div style={{opacity: win(t, a, a + 0.35, b, b + 0.4), transform: `scale(${0.6 + 0.4 * Math.min(1, pop(a, 999, 12))})`}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div>, text + a, o.anchor) : null;
  const charAt = (lon: number, lat: number, spec: string, start: number, end: number, o: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const p = S(lon, lat), size = o.size ?? 220;
    return (
      <div key={spec + start} style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={SPECS[spec]} frame={frame} talking={o.talking} mood={o.mood} flip={o.flip} seed={o.seed} />
      </div>
    );
  };
  const stampTop = (text: string, p: number, top = 230, color = '#3a2414', size = 170) =>
    p > 0 ? <div key={'st' + text + top} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap'}}><Stamp text={text} p={p} color={color} size={size} /></div> : null;
  const badgeBox = (key: string, p: number, border: string, top: number, children: React.ReactNode, rot = -2) =>
    p > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${p}) rotate(${rot}deg)`, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(10,14,22,0.86)', border: `6px solid ${border}`, borderRadius: 26, padding: '8px 28px 10px', boxShadow: `0 0 30px ${border}`}}>{children}</div>
      </div>
    ) : null;

  // style mix: satellite (0-8.4, 27.9-end) / old paper (8.4-27.9)
  const paper = Math.min(ramp(t, 8.1, 8.7), 1 - ramp(t, 27.5, 28.1));
  const sat = 1 - paper;
  const pulse = Math.max(0, Math.sin(t * 9)) * 6;

  // satellite glows
  const hookGlow = t < 3.2 ? 1 : t > 36.3 ? ramp(t, 36.3, 36.9) : 0;
  const croGlow = Math.max(hookGlow * 0.75, win(t, 3.4, 3.9, 6.6, 7.1), ramp(t, 30.0, 30.4) * (1 - ramp(t, 32.0, 32.5)));
  const cutFlash = t > 5.2 && t < 7.0 ? 0.55 + 0.45 * Math.abs(Math.sin((t - 5.2) * 6)) : 1;
  const stripGlow = Math.max(hookGlow, win(t, 5.2, 5.5, 7.0, 7.4), ramp(t, 28.5, 28.9) * (1 - ramp(t, 36.0, 36.3) * 0.4));
  const dubGlow = win(t, 6.9, 7.3, 8.3, 8.6);

  // paper story
  const ragOn = ramp(t, 8.4, 8.9);
  const venOn = ramp(t, 11.7, 12.3);
  const given = ramp(t, 17.9, 18.5); // strips change hands
  const ottOn = ramp(t, 19.4, 19.9);
  const stripFill = interpolateColors(given, [0, 1], [RAG_P, OTT_P]);
  const stripPulse = t > 17.9 && t < 20.6 ? 1 + 0.6 * Math.abs(Math.sin((t - 17.9) * 5)) : t > 26.4 && t < 27.6 ? 1 + 0.6 * Math.abs(Math.sin((t - 26.4) * 6)) : 1;

  // hook badge + gift arc
  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}});
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.85, 3.2, Easing.in(Easing.cubic)));
  const jitter = t < 0.35 ? Math.sin(t * 90) * 6 : 0;
  const arcP = t < 3.2 ? Math.min(1, 0.6 + t * 0.6) : t > 36.5 ? ramp(t, 36.5, 37.1) : 0;
  const arcA = t < 3.2 ? 1 - ramp(t, 2.9, 3.2) : ramp(t, 36.5, 36.8);

  const neonPath = (d: string, col: string, light: string, a: number, w = 9, key?: string, fillA = 0.3) => (
    <g key={key} opacity={a}>
      <path d={d} fill={col} fillOpacity={fillA} />
      <path d={d} fill="none" stroke={col} strokeWidth={w + pulse * 0.6} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
      <path d={d} fill="none" stroke={light} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );

  // screen-space arrow helper (quadratic curve, drawn to fraction p)
  const arrow = (a: {x: number; y: number}, b: {x: number; y: number}, bend: number, p: number, col: string, key: string, op = 1) => {
    if (p <= 0.001 || op <= 0.001) return null;
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend, my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
    const q = (u: number) => ({x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * my + u * u * b.y});
    const n = 24, pts: string[] = [];
    for (let i = 0; i <= n; i++) { const r = q((i / n) * p); pts.push(`${r.x.toFixed(1)},${r.y.toFixed(1)}`); }
    const e = q(p), e0 = q(Math.max(0, p - 0.04));
    const ang = Math.atan2(e.y - e0.y, e.x - e0.x);
    const hx = (k: number, s: number) => `${(e.x + Math.cos(ang + k) * s).toFixed(1)},${(e.y + Math.sin(ang + k) * s).toFixed(1)}`;
    return (
      <g key={key} opacity={op}>
        <polyline points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30 16" strokeDashoffset={-t * 80} />
        <polygon points={`${hx(0, 30)} ${hx(2.5, 30)} ${hx(-2.5, 30)}`} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };

  const dubS = S(...PT.DUBROVNIK);
  const neumS = S(G.NEUM_C[0], G.NEUM_C[1]);
  const sutS = S(G.SUT_C[0], G.SUT_C[1]);

  // Venetian attacks (20.9-24.9): north arrow stops at the Neum strip, south arrow at Sutorina
  const atkN = ramp(t, 21.5, 22.6, Easing.out(Easing.cubic));
  const atkS = ramp(t, 22.5, 23.5, Easing.out(Easing.cubic));
  const atkA = win(t, 21.3, 21.5, 24.9, 25.3);
  const nFrom = S(17.35, 43.22), sFrom = S(18.78, 42.36);

  // bridge route (34.3-36.4)
  const bridgeDraw = ramp(t, 34.5, 35.2);
  const routeP = ramp(t, 35.3, 36.2);
  const routePts: [number, number][] = [[17.44, 43.0], PT.KOMARNA, PT.BRIJESTA, [17.6, 42.885], [17.66, 42.858], PT.STON];
  const oldRoad: [number, number][] = [[17.44, 43.0], [17.53, 42.955], [17.6, 42.932], [17.65, 42.905], [17.7, 42.878], PT.STON];
  const polyAlong = (pts: [number, number][], p: number) => {
    const sp = pts.map((q) => S(q[0], q[1]));
    const L: number[] = [0];
    for (let i = 1; i < sp.length; i++) L.push(L[i - 1] + Math.hypot(sp[i].x - sp[i - 1].x, sp[i].y - sp[i - 1].y));
    const tgt = L[L.length - 1] * p, out: {x: number; y: number}[] = [sp[0]];
    for (let i = 1; i < sp.length; i++) {
      if (L[i] <= tgt) out.push(sp[i]);
      else { const u = (tgt - L[i - 1]) / (L[i] - L[i - 1]); out.push({x: sp[i - 1].x + (sp[i].x - sp[i - 1].x) * u, y: sp[i - 1].y + (sp[i].y - sp[i - 1].y) * u}); break; }
    }
    return out;
  };
  const route = polyAlong(routePts, routeP);
  const carP = route[route.length - 1];
  const oldA = win(t, 35.2, 35.5, 36.2, 36.5);
  const old = polyAlong(oldRoad, 1);

  const LANDS = Object.keys(G).filter((k) => /^[A-Z]{3}$/.test(k));

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 / c.z} /></filter>
          <pattern id="venHatch" patternUnits="userSpaceOnUse" width={18 / c.z} height={18 / c.z} patternTransform="rotate(45)">
            <rect width={18 / c.z} height={18 / c.z} fill={VEN_P} fillOpacity={0.28} />
            <rect width={7 / c.z} height={18 / c.z} fill={VEN_P} fillOpacity={0.55} />
          </pattern>
        </defs>

        {/* ===== satellite ===== */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.2} />
          {['ITA', 'SVN', 'HUN', 'SRB', 'MNE', 'ALB', 'KOS', 'AUT'].filter((k) => G[k]).map((k) => (
            <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={G.BIH_D} fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {neonPath(G.HRV_N, HR, '#ffd0cc', croGlow * (t > 5.2 && t < 7.0 ? cutFlash : 1), 8, 'hrn', 0.2)}
          {neonPath(G.HRV_S, HR, '#ffd0cc', Math.max(croGlow * (t > 5.2 && t < 7.0 ? 1.55 - cutFlash : 1), dubGlow * 0.8), 8, 'hrs', 0.22)}
          {neonPath(G.NEUM, BA, '#fff6cc', stripGlow, 10, 'neum', 0.42)}
          {/* Peljesac bridge */}
          {bridgeDraw > 0 && (
            <g opacity={1 - ramp(t, 36.4, 36.8)}>
              <path d={G.BRIDGE} fill="none" stroke="#ffffff" strokeWidth={16} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" filter="url(#neon)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - bridgeDraw} />
              <path d={G.BRIDGE} fill="none" stroke="#fff6cc" strokeWidth={6} vectorEffect="non-scaling-stroke" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - bridgeDraw} />
            </g>
          )}
        </g>

        {/* ===== old paper ===== */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill={SEA_P} />
          {LANDS.map((k) => <path key={'l' + k} d={G[k]} fill={LAND_P} />)}
          <path d={G.HRV_N} fill={LAND_P} />
          <path d={G.HRV_S} fill={LAND_P} />
          <path d={G.BIH_D} fill={LAND_P} />
          {/* Ottoman inland */}
          <path d={G.OTT} fill={OTT_P} fillOpacity={0.42 * ottOn} />
          {/* Venice */}
          <path d={G.VEN} fill="url(#venHatch)" opacity={venOn} />
          {/* Ragusa + the two strips */}
          <path d={G.RAGUSA} fill={RAG_P} fillOpacity={0.55 * ragOn} />
          <g opacity={ragOn}>
            <path d={G.NEUM} fill={stripFill} fillOpacity={0.75} stroke="#fff8ea" strokeWidth={2 * stripPulse} vectorEffect="non-scaling-stroke" />
            <path d={G.SUT} fill={stripFill} fillOpacity={0.75} stroke="#fff8ea" strokeWidth={2 * stripPulse} vectorEffect="non-scaling-stroke" />
          </g>
          {LANDS.map((k) => <path key={'b' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={1.6} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
          <path d={G.RAGUSA} fill="none" stroke="#3b2f7a" strokeWidth={2.4} strokeOpacity={ragOn} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </g>
      </svg>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* screen-space arrows and routes */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {arrow(dubS, {x: neumS.x + 30, y: neumS.y + 40}, 0.28, arcP, BA, 'gift', arcA)}
        {arrow(nFrom, {x: neumS.x - 10, y: neumS.y - 30}, -0.15, atkN, VEN_P, 'atkN', atkA)}
        {arrow(sFrom, {x: sutS.x + 30, y: sutS.y + 10}, 0.2, atkS, VEN_P, 'atkS', atkA)}
        {oldA > 0.001 && (
          <g opacity={oldA}>
            <polyline points={old.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke="#ff5a4f" strokeWidth={9} strokeDasharray="14 12" strokeLinecap="round" />
          </g>
        )}
        {routeP > 0.001 && t < 36.6 && (
          <g opacity={1 - ramp(t, 36.2, 36.6)}>
            <polyline points={route.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={route.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke="#7CFF9B" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>

      {/* ===== HOOK + LOOP ===== */}
      {(t < 8.6 || t > 36.3) && at(...PT.DUBROVNIK, <div style={{transform: `scale(${1 + (t < 0.5 ? 0 : 0.08 * Math.sin(t * 6))})`}}><Star w={52} color="#fff" /></div>, 'dubstar')}
      {tag(18.0, 42.70, 'DUBROVNIK', -1, 3.0, {size: 52, color: '#fff', stroke: '#111', spacing: 3, anchor: 'translate(-50%,-100%)'})}
      {tag(18.0, 42.70, 'DUBROVNIK', 36.6, 50, {size: 52, color: '#fff', stroke: '#111', spacing: 3, anchor: 'translate(-50%,-100%)'})}
      {tag(17.66, 42.995, 'BOSNIA', 0.55, 3.2, {size: 58, color: '#fff6cc', stroke: '#5a4100', spacing: 4})}
      {tag(17.66, 42.995, 'BOSNIA', 36.6, 50, {size: 58, color: '#fff6cc', stroke: '#5a4100', spacing: 4})}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 235, display: 'flex', justifyContent: 'center', transform: `translateX(${jitter}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(10,14,22,0.86)', border: `6px solid ${BA}`, borderRadius: 30, padding: '14px 34px 16px', boxShadow: `0 0 40px ${BA}`}}>
            <GiftBox w={120} />
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
              <Label text="GAVE AWAY" size={96} color={BA} serif={false} spacing={0} stroke="#111" />
              <Label text="ITS OWN COAST" size={62} color="#fff" serif={false} spacing={1} stroke="#111" />
            </div>
          </div>
        </div>
      )}

      {/* ===== SPLIT ===== */}
      {tag(15.6, 45.15, 'CROATIA', 3.6, 6.4, {size: 66, color: '#ffe1dc', stroke: '#7a1f14', spacing: 6})}
      {t > 5.0 && t < 7.0 && at(G.NEUM_C[0] - 0.02, G.NEUM_C[1] + 0.03, <div style={{transform: `scale(${pop(5.15, 6.7)}) rotate(-30deg)`}}><Scissors w={130} open={Math.abs(Math.sin(t * 10))} /></div>, 'sc')}
      {badgeBox('cut', pop(5.3, 6.75), HR, 260, (
        <>
          <Flag k="hr" w={96} />
          <Label text="CUT IN 2" size={86} color="#fff" serif={false} spacing={1} stroke="#111" />
        </>
      ), -3)}
      {tag(17.5, 43.02, '1', 6.05, 6.8, {size: 90, color: '#ffe1dc', stroke: '#7a1f14'})}
      {tag(17.84, 42.78, '2', 6.15, 6.8, {size: 90, color: '#ffe1dc', stroke: '#7a1f14'})}

      {/* ===== DUBROVNIK ===== */}
      {tag(18.094, 42.655, 'DUBROVNIK', 7.1, 8.4, {size: 76, color: '#fff', stroke: '#111', spacing: 4, anchor: 'translate(-50%,-110%)'})}
      {stampTop('TINY REPUBLIC', win(t, 8.4, 8.8, 9.5, 9.8), 240, '#3b2f7a', 96)}
      {t > 8.4 && t < 10.0 && at(17.55, 42.68, <div style={{opacity: win(t, 8.5, 8.8, 9.6, 9.9), transform: `scale(${pop(8.5, 9.7)})`}}><Flag k="rag" w={150} /></div>, 'ragflag')}
      {charAt(18.05, 43.02, 'rector', 8.6, 16.0, {talking: t > 14.2 && t < 15.8, mood: t > 9.9 && t < 14 ? 'shock' : 'neutral', seed: 1, size: 200})}
      {badgeBox('rival', pop(9.7, 10.9), VEN_P, 250, (
        <>
          <Flag k="ven" w={96} />
          <Label text="GIANT RIVAL" size={80} color="#fff" serif={false} spacing={1} stroke="#111" />
        </>
      ), 2)}

      {/* ===== VENICE ===== */}
      {t > 10.6 && t < 14.2 && at(...PT.VENICE, <div style={{transform: `scale(${pop(10.9, 13.9)})`}}><Star w={56} color={VEN_P} /></div>, 'venstar')}
      {tag(12.335, 45.438, 'VENICE', 11.0, 13.8, {size: 64, color: '#fff3c4', stroke: '#6b1a12', serif: true, spacing: 4, anchor: 'translate(22%,-50%)'})}
      {charAt(13.3, 43.2, 'doge', 11.1, 13.9, {talking: t > 11.2 && t < 13.2, mood: 'happy', seed: 2, size: 210})}
      {tag(16.2, 43.55, 'VENETIAN', 12.0, 13.9, {size: 48, color: '#fff3c4', stroke: '#6b1a12', serif: true, spacing: 2})}
      {t > 12.4 && t < 14.0 && at(18.75, 42.31, <div style={{transform: `scale(${pop(12.7, 13.8)})`}}><Label text="VENETIAN" size={34} color="#fff3c4" stroke="#6b1a12" serif={true} spacing={1} /></div>, 'venK', 'translate(-60%,0)')}
      {tag(18.1, 42.5, 'RAGUSA', 11.3, 13.9, {size: 40, color: '#efeaff', stroke: '#2b2160', serif: true, spacing: 2})}

      {/* ===== CRAZY ===== */}
      {badgeBox('crazy', pop(15.0, 16.0), '#ff8a1f', 260, <Label text="CRAZY PLAN?!" size={88} color="#ff8a1f" serif={false} spacing={1} stroke="#111" />, -4)}

      {/* ===== 1699: THE GIFT ===== */}
      {stampTop('1699', win(t, 16.25, 16.6, 20.4, 20.8))}
      {t > 17.7 && t < 20.9 && at(G.NEUM_C[0], G.NEUM_C[1], <div style={{transform: `scale(${pop(17.85, 20.6)}) translateY(${-20 * Math.sin(t * 5)}px)`}}><GiftBox w={90} /></div>, 'g1', 'translate(-50%,-115%)')}
      {t > 17.9 && t < 20.9 && at(G.SUT_C[0], G.SUT_C[1], <div style={{transform: `scale(${pop(18.1, 20.6)}) translateY(${-14 * Math.sin(t * 5 + 1)}px)`}}><GiftBox w={70} /></div>, 'g2', 'translate(-50%,-115%)')}
      {tag(18.3, 43.33, 'OTTOMAN EMPIRE', 19.5, 24.9, {size: 52, color: '#eafff0', stroke: '#1c4a2c', serif: true, spacing: 2})}
      {charAt(18.55, 42.85, 'pasha', 19.4, 27.6, {talking: t > 19.5 && t < 20.4, mood: 'happy', flip: true, seed: 3, size: 200})}
      {charAt(17.95, 42.62, 'rector', 16.2, 27.6, {talking: t > 17.7 && t < 19.2, mood: t > 25.3 ? 'happy' : 'neutral', seed: 4, size: 170})}

      {/* ===== BUFFER ===== */}
      {charAt(17.33, 43.32, 'venSol', 21.0, 25.0, {mood: t > 23.2 ? 'shock' : 'neutral', seed: 5, size: 170})}
      {t > 23.0 && t < 25.2 && at(G.NEUM_C[0] - 0.03, G.NEUM_C[1] + 0.03, <div style={{transform: `scale(${pop(23.1, 24.9)})`}}><Cross w={96} /></div>, 'x1')}
      {t > 23.4 && t < 25.2 && at(G.SUT_C[0], G.SUT_C[1], <div style={{transform: `scale(${pop(23.5, 24.9)})`}}><Cross w={80} /></div>, 'x2')}
      {badgeBox('blocked', pop(23.4, 24.95), OTT_P, 260, (
        <>
          <Flag k="ott" w={90} />
          <Label text="OTTOMAN WALL" size={74} color="#fff" serif={false} spacing={1} stroke="#111" />
        </>
      ), -2)}

      {/* ===== THE TRICK WORKED ===== */}
      {stampTop('FREE UNTIL 1808', win(t, 25.4, 25.8, 27.4, 27.8), 240, '#3b2f7a', 100)}
      {t > 26.3 && t < 27.9 && at(G.NEUM_C[0], G.NEUM_C[1], <div style={{transform: `scale(${pop(26.45, 27.5)})`}}><Lock w={72} /></div>, 'lock', 'translate(-50%,-120%)')}
      {tag(17.5, 42.93, 'NEVER RETURNED', 26.6, 27.6, {size: 44, color: '#fff3c4', stroke: '#3a2414', serif: true, spacing: 1, anchor: 'translate(-50%,40%)'})}

      {/* ===== TODAY ===== */}
      {badgeBox('only', pop(28.55, 31.75), BA, 250, (
        <>
          <Flag k="ba" w={100} />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
            <Label text="BOSNIA'S ONLY" size={62} color="#fff" serif={false} spacing={0} stroke="#111" />
            <Label text="COAST" size={84} color={BA} serif={false} spacing={2} stroke="#111" />
          </div>
        </>
      ), -2)}
      {tag(17.615, 42.93, 'NEUM', 29.0, 35.1, {size: 50, color: '#fff6cc', stroke: '#5a4100', spacing: 4})}
      {t > 30.0 && t < 32.3 && [[17.5, 42.985], [17.697, 42.838]].map((p, i) => at(p[0], p[1], (
        <div style={{transform: `scale(${pop(30.1 + i * 0.35, 32.0)})`, display: 'flex', alignItems: 'center', gap: 10}}>
          <Flag k="hr" w={84} />
          <div style={{width: 70, height: 70, borderRadius: 35, background: HR, border: '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 24px ${HR}`}}>
            <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: '#fff'}}>{i + 1}</span>
          </div>
        </div>
      ), 'hr' + i))}

      {/* ===== 2022 BRIDGE ===== */}
      {badgeBox('2022', pop(32.15, 34.4), '#ffffff', 250, <Label text="2022" size={110} color="#fff" serif={false} spacing={4} stroke="#111" />, -3)}
      {tag(17.50, 42.952, 'NEW BRIDGE', 34.75, 35.9, {size: 56, color: '#fff', stroke: '#111', spacing: 2, anchor: 'translate(-70%,-130%)'})}
      {routeP > 0.001 && t < 36.5 && (
        <div style={{position: 'absolute', left: carP.x, top: carP.y, transform: `translate(-50%,-70%) scale(${1 - ramp(t, 36.2, 36.5)})`}}><Car w={80} /></div>
      )}
      {t > 35.4 && t < 36.5 && at(17.64, 42.915, <div style={{transform: `scale(${pop(35.5, 36.2)})`}}><Cross w={70} /></div>, 'xold')}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
