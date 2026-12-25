import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, Easing, spring} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/playfair-display/900.css';
import geo from './geo.json';
import captions from './captions.json';
import s2 from './s2.json';
import episode from './episode.json';
import bg from './bg.json';
import {Character, CharSpec} from '../lib/Character';
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, Captions, SatImages, starPts} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const RED = '#ff3b2f';
const SEA = '#2f8fe0';

const SPECS: Record<string, CharSpec> = {
  local: {skin: '#b97a4e', coat: '#2f7fb5', trim: '#f2f2f2', hat: 'none', hatColor: '#000', hair: '#15100c', prop: 'none'},
  local2: {skin: '#a86c43', coat: '#e0a52b', trim: '#fff7e0', hat: 'wide', hatColor: '#d9b56a', hatBand: '#7a4a1e', hair: '#15100c', prop: 'none'},
  off1: {skin: '#b97a4e', coat: '#1f2a44', trim: '#ffffff', hat: 'none', hatColor: '#000', hair: '#15100c', prop: 'scroll'},
  off2: {skin: '#a86c43', coat: '#3a3f4a', trim: '#ffffff', hat: 'none', hatColor: '#000', hair: '#1d1612', mustache: true, prop: 'flag', flag: [['#ce1126', '#ffffff']], flagType: 'h'},
};

const JC: number[] = G.JKT_C; // Jakarta centroid
const NUS: number[] = G.NUS; // Nusantara
const JK = [106.83, -6.18]; // Jakarta marker for wide shots

// framings
const HOOK = {lon: 106.835, lat: -6.245, z: 1800}; // all of Jakarta glowing (settled hook = loop frame)
const DELTA = {lon: 106.835, lat: -6.235, z: 1500};
const NORTH = {lon: 106.84, lat: -6.17, z: 2100};
const WIDE = {lon: 111.8, lat: -4.4, z: 70};
const NUSF = {lon: 116.71, lat: -1.34, z: 300};

const KEYS: Key[] = [
  {t: 0, ...HOOK, lat: -6.215, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 6.2, ...HOOK, z: 1720},
  {t: 7.0, ...DELTA},
  {t: 13.6, ...DELTA, z: 1580},
  {t: 15.9, ...DELTA, z: 1560},
  {t: 16.7, ...NORTH},
  {t: 19.4, ...NORTH, z: 2200},
  {t: 20.1, ...HOOK},
  {t: 23.1, ...HOOK, z: 1850},
  {t: 24.6, ...WIDE},
  {t: 28.5, ...WIDE, z: 74},
  {t: 29.4, ...NUSF},
  {t: 34.8, ...NUSF, z: 330},
  {t: 35.9, ...WIDE, z: 76},
  {t: 37.15, ...HOOK},
  {t: 45, ...HOOK},
];
const cam = makeCam(KEYS, P);

const IndoFlag: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={90} height={30} fill="#ce1126" />
    <rect y={30} width={90} height={30} fill="#fff" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const Arrow: React.FC<{rot: number; w?: number; fill?: string}> = ({rot, w = 96, fill = '#ffd23f'}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`}}>
    <path d="M50,6 L88,46 L66,46 L66,94 L34,94 L34,46 L12,46 Z" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Dome: React.FC<{w?: number; color?: string}> = ({w = 150, color = '#f4efe2'}) => (
  <svg width={w} height={w * 0.9} viewBox="0 0 100 90">
    <rect x={8} y={74} width={84} height={12} fill={color} stroke={INK} strokeWidth={4} />
    {[18, 34, 50, 66, 82].map((x) => <rect key={x} x={x - 4} y={46} width={8} height={28} fill={color} stroke={INK} strokeWidth={3} />)}
    <rect x={12} y={38} width={76} height={10} fill={color} stroke={INK} strokeWidth={4} />
    <path d="M28,38 Q50,4 72,38 Z" fill="#e8c547" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <line x1={50} y1={14} x2={50} y2={0} stroke={INK} strokeWidth={3} />
    <rect x={50} y={0} width={14} height={8} fill="#ce1126" stroke={INK} strokeWidth={1.5} />
  </svg>
);
const Tap: React.FC<{w?: number; cross: number}> = ({w = 170, cross}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <rect x={8} y={22} width={40} height={16} rx={4} fill="#c9d3dc" stroke={INK} strokeWidth={4} />
    <path d="M40,22 L66,22 Q80,22 80,36 L80,52 L66,52 L66,40 L40,40 Z" fill="#c9d3dc" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={44} y={10} width={10} height={14} fill="#9aa6b2" stroke={INK} strokeWidth={3} />
    <rect x={34} y={4} width={30} height={8} rx={3} fill="#9aa6b2" stroke={INK} strokeWidth={3} />
    <ellipse cx={73} cy={62} rx={4} ry={6} fill={SEA} stroke={INK} strokeWidth={2} />
    {cross > 0 && (
      <g opacity={cross} transform={`translate(50 55) scale(${0.6 + 0.4 * cross}) translate(-50 -55)`}>
        <path d="M14,20 L86,92 M86,20 L14,92" stroke="#fff" strokeWidth={22} strokeLinecap="round" />
        <path d="M14,20 L86,92 M86,20 L14,92" stroke={RED} strokeWidth={13} strokeLinecap="round" />
      </g>
    )}
  </svg>
);
const Pump: React.FC<{w?: number; f: number}> = ({w = 80, f}) => {
  const h = Math.sin(f / 3) * 8;
  return (
    <svg width={w} height={w * 1.25} viewBox="0 0 80 100" style={{overflow: 'visible'}}>
      <rect x={30} y={30} width={20} height={64} fill="#5e6b78" stroke={INK} strokeWidth={4} />
      <rect x={20} y={88} width={40} height={10} fill="#7a5a3c" stroke={INK} strokeWidth={3} />
      <path d={`M40,36 L74,${28 + h}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M50,48 L66,48 L66,58" fill="none" stroke="#5e6b78" strokeWidth={8} />
      <path d="M50,48 L66,48 L66,58" fill="none" stroke={INK} strokeWidth={2} />
      {[0, 1, 2].map((i) => {
        const k = ((f / 10 + i / 3) % 1);
        return <ellipse key={i} cx={66} cy={62 + k * 26} rx={4} ry={6} fill={SEA} opacity={1 - k} stroke={INK} strokeWidth={1.5} />;
      })}
      <path d="M40,94 L40,30" stroke="#8fd0ff" strokeWidth={4} strokeDasharray="6 8" strokeDashoffset={-f * 2} />
    </svg>
  );
};
const Tree: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 60 78">
    <rect x={26} y={50} width={8} height={26} fill="#7a5230" stroke={INK} strokeWidth={3} />
    <circle cx={30} cy={30} r={24} fill="#3f9a3c" stroke={INK} strokeWidth={4} />
    <circle cx={22} cy={24} r={8} fill="#62c25a" />
  </svg>
);
const Coins: React.FC<{w?: number}> = ({w = 130}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <ellipse cx={34} cy={86 - i * 12} rx={26} ry={9} fill="#f5c542" stroke={INK} strokeWidth={3.5} />
      </g>
    ))}
    {[0, 1, 2].map((i) => <ellipse key={'b' + i} cx={70} cy={86 - i * 12} rx={24} ry={8} fill="#f5c542" stroke={INK} strokeWidth={3.5} />)}
    <text x={34} y={42} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={INK}>$</text>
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
    t > a && t < b + 0.5 ? at(lon, lat, <div style={{opacity: win(t, a, a + 0.4, b, b + 0.4), transform: `scale(${0.6 + 0.4 * Math.min(1, pop(a, 999, 12))})`}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div>, text + a) : null;
  const screenTag = (x: number, y: number, text: string, a: number, b: number, o: {size?: number; color?: string; stroke?: string; serif?: boolean; spacing?: number} = {}) =>
    t > a && t < b + 0.5 ? <div key={'sx' + text + a} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * Math.min(1, pop(a, 999, 12))})`, opacity: win(t, a, a + 0.4, b, b + 0.4)}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div> : null;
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
  const panel = (p: number, border: string, children: React.ReactNode, key: string, top = 220) =>
    p > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${p}) rotate(-2deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.86)', border: `6px solid ${border}`, borderRadius: 30, padding: '14px 34px 18px', boxShadow: `0 0 36px ${border}`}}>{children}</div>
      </div>
    ) : null;

  // satellite (0-6.3, 15.9-end) / paper (6.3-15.9)
  const paper = Math.min(ramp(t, 6.2, 6.8), 1 - ramp(t, 15.8, 16.4));
  const sat = 1 - paper;
  const pulse = Math.max(0, Math.sin(t * 9)) * 6;
  const wide = Math.min(ramp(t, 23.6, 24.4), 1 - ramp(t, 36.4, 37.0)); // wide-map overlays

  // Jakarta glow: hook, 40 % scene, loop
  const hookGlow = t < 6.5 ? 1 : t < 19.8 ? 0 : t < 24 ? 1 - ramp(t, 23.2, 23.8) : ramp(t, 36.6, 37.3);
  const northGlow = win(t, 16.1, 16.6, 19.6, 20.1);
  const waterP = ramp(t, 20.2, 21.5, Easing.inOut(Easing.quad)) * (1 - ramp(t, 23.0, 23.6));
  const waterLat = -6.04 - 0.14 * waterP; // fill grows from the coast down to the 40 % line (illustration)
  const shake = (t < 0.4 ? Math.sin(t * 80) * 7 : 0) + (t > 37.25 && t < 37.7 ? Math.sin(t * 80) * 7 : 0);

  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}}); // ~0.6 already on frame 0
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.9, 3.2, Easing.in(Easing.cubic)));
  const arrowsOn = t < 6 ? 1 - ramp(t, 4.6, 5.0) : ramp(t, 37.2, 37.6);
  const arrowFall = (k: number) => ((t * 1.1 + k * 0.37) % 1);

  // rivers draw in
  const riverP = ramp(t, 8.3, 9.6, Easing.out(Easing.cubic)) * (1 - ramp(t, 15.6, 16.2));
  const mud = win(t, 7.0, 7.5, 15.6, 16.2);

  // cross-section (pump the water out, ground sinks)
  const xsec = pop(13.75, 15.75, 12);
  const drain = ramp(t, 14.0, 14.8);
  const sink = ramp(t, 14.85, 15.5, Easing.in(Easing.quad));

  // wide map arc Jakarta -> Nusantara
  const arcP = ramp(t, 24.8, 26.6, Easing.inOut(Easing.quad));
  const A = S(JK[0], JK[1]), B = S(NUS[0], NUS[1]);
  const Cx = (A.x + B.x) / 2 - 40, Cy = Math.min(A.y, B.y) - 230;
  const qp = (u: number) => ({x: (1 - u) ** 2 * A.x + 2 * (1 - u) * u * Cx + u * u * B.x, y: (1 - u) ** 2 * A.y + 2 * (1 - u) * u * Cy + u * u * B.y});
  const arcPts = Array.from({length: 41}, (_, i) => qp((i / 40) * arcP));

  const NEIGH = ['MYS', 'BRN', 'SGP', 'TLS', 'PHL', 'PNG', 'AUS', 'THA', 'KHM', 'VNM'];

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${Math.abs(shake) * 0.6}px)`}}>
        <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7 / c.z} /></filter>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
              <rect width={16 / c.z} height={16 / c.z} fill={RED} fillOpacity={0.3} />
              <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.55} />
            </pattern>
            <pattern id="waves" patternUnits="userSpaceOnUse" width={40 / c.z} height={22 / c.z}>
              <rect width={40 / c.z} height={22 / c.z} fill={SEA} fillOpacity={0.62} />
              <path d={`M0,${11 / c.z} q${10 / c.z},${-6 / c.z} ${20 / c.z},0 t${20 / c.z},0`} fill="none" stroke="#bfe6ff" strokeWidth={3 / c.z} />
            </pattern>
            <pattern id="mud" patternUnits="userSpaceOnUse" width={18 / c.z} height={18 / c.z}>
              <rect width={18 / c.z} height={18 / c.z} fill="#9b7448" />
              <circle cx={5 / c.z} cy={6 / c.z} r={2.2 / c.z} fill="#7a5632" />
              <circle cx={13 / c.z} cy={14 / c.z} r={1.8 / c.z} fill="#b48c5c" />
            </pattern>
            <clipPath id="waterClip"><rect x={-100} y={-100} width={200} height={Y(waterLat) + 100} /></clipPath>
          </defs>

          {/* satellite */}
          <g opacity={sat}>
            <SatImages s2={s2} src={staticFile} />
            <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.18} />
            {NEIGH.map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
            <path d={G.IDN} fill="none" stroke="#5ee7ff" strokeWidth={7} strokeOpacity={0.5 * wide} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
            <path d={G.IDN} fill="none" stroke="#d8fbff" strokeWidth={1.6} strokeOpacity={0.25 + 0.6 * wide} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            {/* Jakarta */}
            <path d={G.JKT} fill="none" stroke="#fff" strokeWidth={2.4} strokeOpacity={0.85 * (1 - wide)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <g opacity={hookGlow * (1 - wide)}>
              <path d={G.JKT} fill="url(#hatch)" />
              <path d={G.JKT} fill="none" stroke={RED} strokeWidth={12 + pulse} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={G.JKT} fill="none" stroke="#ffd2c8" strokeWidth={2.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
            <g opacity={northGlow}>
              <path d={G.JKT_N} fill="url(#hatch)" />
              <path d={G.JKT_N} fill="none" stroke={RED} strokeWidth={12 + pulse} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={G.JKT_N} fill="none" stroke="#ffd2c8" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
            {waterP > 0 && (
              <g clipPath="url(#waterClip)">
                <path d={G.JKT_W} fill="url(#waves)" />
                <path d={G.JKT_W} fill="none" stroke="#8fd0ff" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
          </g>

          {/* paper */}
          <g opacity={paper}>
            <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
            <path d={G.IDN} fill="#ead9b4" fillRule="evenodd" stroke="#8a6f4d" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={G.JKT} fill="#e3cc98" stroke="#8a6f4d" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <path d={G.JKT} fill="url(#mud)" opacity={0.75 * mud} />
            {(G.RIVERS as string[]).map((d, i) => (
              <path key={'r' + i} d={d} fill="none" stroke="#2f7fd0" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, Math.max(0, riverP * 1.25 - i * 0.02))} />
            ))}
            <path d={G.JKT} fill="none" stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
        </svg>
      </div>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK + LOOP: Jakarta sinking ===== */}
      {arrowsOn > 0.001 && [[175, 690], [905, 690], [150, 930], [930, 930], [190, 1130], [890, 1130]].map(([x, y], i) => {
        const k = arrowFall(i);
        return (
          <div key={'da' + i} style={{position: 'absolute', left: x, top: y + k * 70, transform: 'translate(-50%,-50%)', opacity: arrowsOn * (1 - k * 0.7)}}>
            <Arrow rot={180} w={78} fill={RED} />
          </div>
        );
      })}
      {tag(JC[0], JC[1] + 0.02, 'JAKARTA', -1, 3.15, {size: 70, color: '#ffd2c8', stroke: '#7a1f14', serif: true, spacing: 6})}
      {tag(JC[0], JC[1] + 0.02, 'JAKARTA', 37.3, 50, {size: 70, color: '#ffd2c8', stroke: '#7a1f14', serif: true, spacing: 6})}
      {tag(106.78, -6.0, 'JAVA SEA', 3.2, 6.0, {size: 44, color: '#d8fbff', stroke: '#0b3a4a', spacing: 4})}
      {tag(106.78, -6.0, 'JAVA SEA', 38.0, 50, {size: 44, color: '#d8fbff', stroke: '#0b3a4a', spacing: 4})}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 205, display: 'flex', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.86)', border: `6px solid ${RED}`, borderRadius: 30, padding: '14px 36px 18px', boxShadow: `0 0 40px ${RED}`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}><IndoFlag w={90} /><Label text="JAKARTA IS SINKING" size={60} serif={false} spacing={1} stroke="#111" /></div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <Arrow rot={180} w={96} fill={RED} />
              <Label text="25 cm" size={150} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            </div>
            <Label text="A YEAR (IN PLACES)" size={50} color="#fff" serif={false} spacing={2} stroke="#111" />
          </div>
        </div>
      )}
      {/* so the government's leaving */}
      {t > 3.2 && t < 5.0 && at(106.83, -6.17, <div style={{transform: `scale(${pop(3.3, 4.6)}) translate(${ramp(t, 3.9, 4.7, Easing.in(Easing.cubic)) * 380}px, ${-ramp(t, 3.9, 4.7, Easing.in(Easing.cubic)) * 260}px)`}}><Dome w={170} /></div>, 'dome0')}
      {t > 3.6 && t < 5.0 && <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: win(t, 3.6, 3.8, 4.6, 4.9)}}><Label text="GOVERNMENT: LEAVING" size={64} color="#fff" stroke="#7a1f14" serif={false} spacing={1} /></div>}
      {/* But why is it sinking? */}
      {t > 5.0 && t < 6.5 && <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${pop(5.05, 6.1)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>}

      {/* ===== DELTA: soft mud, 13 rivers ===== */}
      {tag(106.8, -5.99, 'JAVA SEA', 6.7, 8.0, {size: 50, color: '#2f5f7a', stroke: '#f3ead2', serif: true, spacing: 6})}
      {tag(106.8, -5.99, 'JAVA SEA', 10.6, 15.5, {size: 50, color: '#2f5f7a', stroke: '#f3ead2', serif: true, spacing: 6})}
      {tag(JC[0], JC[1] + 0.04, 'SOFT DELTA MUD', 7.0, 9.9, {size: 60, color: '#fff3c4', stroke: '#5a3a18', spacing: 1})}
      {t > 8.3 && t < 10.2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', transform: `scale(${pop(8.35, 9.8)})`}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Label text="13" size={200} color="#2f7fd0" serif={false} spacing={0} stroke="#f3ead2" />
            <Label text="RIVERS" size={80} color="#2f7fd0" serif={false} spacing={6} stroke="#f3ead2" />
          </div>
        </div>
      )}

      {/* ===== WELLS ===== */}
      {t > 10.2 && t < 13.7 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${pop(10.3, 13.3)})`}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Tap w={200} cross={ramp(t, 10.75, 11.1)} />
            <Label text="TAP WATER" size={64} color="#fff" stroke="#3a2414" serif={false} spacing={2} />
          </div>
        </div>
      )}
      {charAt(106.735, -6.325, 'local', 11.6, 15.6, {talking: t > 11.7 && t < 13.0, mood: t > 14.9 ? 'shock' : 'happy', seed: 1, size: 200})}
      {charAt(106.94, -6.33, 'local2', 11.9, 15.6, {mood: t > 14.9 ? 'shock' : 'neutral', flip: true, seed: 2, size: 180})}
      {t > 12.1 && t < 16.0 && [[106.76, -6.13], [106.86, -6.12], [106.95, -6.11], [106.80, -6.2], [106.91, -6.2], [106.84, -6.28], [106.76, -6.25], [106.95, -6.27]].map((p, i) => {
        const s = pop(12.2 + i * 0.1, 15.6);
        return s > 0.01 ? at(p[0], p[1], <div style={{transform: `scale(${s})`, transformOrigin: '50% 100%'}}><Pump w={70} f={frame + i * 7} /></div>, 'pump' + i, 'translate(-50%,-90%)') : null;
      })}
      {xsec > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 215, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${xsec})`}}>
            <svg width={860} height={430} viewBox="0 0 860 430">
              <rect x={4} y={4} width={852} height={422} rx={28} fill="rgba(10,14,22,0.88)" stroke="#ffd23f" strokeWidth={6} />
              {/* surface reference line (old ground level) */}
              <line x1={40} y1={150} x2={820} y2={150} stroke="#fff" strokeWidth={3} strokeDasharray="14 10" opacity={sink} />
              <g transform={`translate(0 ${sink * 60})`}>
                {[150, 330, 560, 700].map((x, i) => (
                  <g key={x}>
                    <rect x={x - 34} y={98} width={68} height={52} fill={['#f2d36b', '#e8eef2', '#f08a5d', '#9fd3a8'][i]} stroke={INK} strokeWidth={4} />
                    <path d={`M${x - 42},100 L${x},66 L${x + 42},100 Z`} fill="#c8553d" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  </g>
                ))}
                <rect x={40} y={150} width={780} height={110 - drain * 0} fill="#9b7448" stroke={INK} strokeWidth={4} />
                <rect x={40} y={260} width={780} height={130 - sink * 60} fill="#7a5632" stroke={INK} strokeWidth={4} />
                <rect x={40} y={260} width={780} height={Math.max(0, (130 - sink * 60) * (1 - drain))} fill={SEA} opacity={0.85} />
                <line x1={440} y1={110} x2={440} y2={360 - sink * 60} stroke="#cfd8e0" strokeWidth={14} />
                <line x1={440} y1={110} x2={440} y2={360 - sink * 60} stroke={INK} strokeWidth={3} strokeDasharray="4 30" />
              </g>
              <text x={60} y={300 + sink * 30} fill="#bfe6ff" fontFamily="Montserrat" fontWeight={900} fontSize={34} opacity={1 - drain} stroke="#111" strokeWidth={6} paintOrder="stroke">GROUNDWATER</text>
              {sink > 0 && [220, 640].map((x) => <g key={x} opacity={sink} transform={`translate(${x - 30} ${170 + sink * 40})`}><path d="M30,60 L0,24 L18,24 L18,0 L42,0 L42,24 L60,24 Z" fill={RED} stroke="#111" strokeWidth={4} /></g>)}
              <text x={430} y={52} textAnchor="middle" fill="#ffd23f" fontFamily="Montserrat" fontWeight={900} fontSize={46} stroke="#111" strokeWidth={8} paintOrder="stroke">{sink > 0.05 ? 'THE GROUND SINKS' : 'PUMP IT OUT...'}</text>
            </svg>
          </div>
        </div>
      )}

      {/* ===== NORTH JAKARTA: 2.5 m in 10 years ===== */}
      {tag(106.84, -6.105, 'NORTH JAKARTA', 16.3, 19.5, {size: 60, color: '#ffd2c8', stroke: '#7a1f14', spacing: 2})}
      {panel(pop(17.2, 19.4, 11), '#ffd23f', (
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 26}}>
          <div style={{width: 150, height: 300, position: 'relative'}}>
            <div style={{position: 'absolute', left: 0, bottom: 0, width: 150, height: 202}}>
              <Character spec={SPECS.local} frame={frame} mood="shock" seed={3} />
            </div>
          </div>
          <svg width={120} height={330} viewBox="0 0 120 330">
            {(() => {
              const hgt = 300 * ramp(t, 17.35, 18.25, Easing.out(Easing.cubic));
              return (
                <>
                  <rect x={30} y={318 - hgt} width={60} height={hgt} fill={RED} stroke="#111" strokeWidth={5} />
                  <line x1={10} y1={318} x2={110} y2={318} stroke="#fff" strokeWidth={6} />
                  <line x1={10} y1={318 - hgt} x2={110} y2={318 - hgt} stroke="#ffd23f" strokeWidth={6} />
                </>
              );
            })()}
          </svg>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', paddingBottom: 30}}>
            <Label text="2.5 m" size={130} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <div style={{opacity: ramp(t, 18.6, 18.9)}}><Label text="IN 10 YEARS" size={54} color="#fff" serif={false} spacing={1} stroke="#111" /></div>
          </div>
        </div>
      ), 'north')}

      {/* ===== 40 % BELOW SEA LEVEL ===== */}
      {waterP > 0.02 && (() => {
        const y = S(106.8, -6.18).y;
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ramp(t, 21.0, 21.5) * (1 - ramp(t, 22.9, 23.3))}}>
            <line x1={40} y1={y} x2={1040} y2={y} stroke="#5ee7ff" strokeWidth={6} strokeDasharray="22 14" />
            <text x={60} y={y - 18} fill="#5ee7ff" fontFamily="Montserrat" fontWeight={900} fontSize={40} stroke="#111" strokeWidth={7} paintOrder="stroke">SEA LEVEL</text>
          </svg>
        );
      })()}
      {panel(pop(20.1, 22.9, 11), SEA, (
        <>
          <Label text="40%" size={170} color="#8fd0ff" serif={false} spacing={0} stroke="#111" />
          <Label text="BELOW SEA LEVEL" size={62} color="#fff" serif={false} spacing={1} stroke="#111" />
        </>
      ), 'forty')}

      {/* ===== 2019: NUSANTARA ON BORNEO ===== */}
      {wide > 0.01 && (
        <>
          <div style={{position: 'absolute', left: A.x, top: A.y, transform: `translate(-50%,-50%) scale(${1 + (pulse / 20)})`, opacity: wide}}>
            <div style={{width: 34, height: 34, borderRadius: 17, background: RED, border: '5px solid #fff', boxShadow: `0 0 26px ${RED}`}} />
          </div>
          <div style={{position: 'absolute', left: A.x + 10, top: A.y + 58, transform: 'translate(-50%,-50%)', opacity: wide}}>
            <Label text="JAKARTA" size={46} color="#ffd2c8" stroke="#7a1f14" serif={false} spacing={2} />
          </div>
        </>
      )}
      {stampTop('2019', win(t, 23.9, 24.3, 26.2, 26.6), 230, '#ffffff', 170)}
      {tag(113.0, 1.6, 'BORNEO', 25.2, 28.4, {size: 56, color: '#d8fbff', stroke: '#0b3a4a', serif: true, spacing: 8})}
      {arcP > 0 && t < 28.8 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - ramp(t, 28.4, 28.8)}}>
          <polyline points={arcPts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#111" strokeWidth={14} strokeLinecap="round" />
          <polyline points={arcPts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#ffd23f" strokeWidth={7} strokeDasharray="20 14" strokeLinecap="round" />
        </svg>
      )}
      {arcP > 0 && arcP < 1 && (() => {
        const p = qp(arcP);
        return <div style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%,-70%)'}}><Dome w={110} /></div>;
      })()}
      {t > 26.5 && t < 35.2 && (() => {
        const p = S(NUS[0], NUS[1]);
        const s = pop(26.6, 34.8);
        const r = 30 + (t > 28.6 ? 60 * ramp(t, 28.6, 29.4) : 0);
        return (
          <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${s})`}}>
            <div style={{width: r * 2, height: r * 2, borderRadius: r, border: '6px solid #5ee7ff', boxShadow: '0 0 30px #5ee7ff, inset 0 0 20px #5ee7ff', background: 'rgba(94,231,255,0.18)'}} />
          </div>
        );
      })()}
      {tag(115.3, 0.35, 'NUSANTARA', 27.4, 28.6, {size: 56, color: '#d8fbff', stroke: '#0b3a4a', spacing: 3})}
      {tag(NUS[0], -1.62, 'NUSANTARA', 28.8, 34.7, {size: 70, color: '#d8fbff', stroke: '#0b3a4a', serif: true, spacing: 5})}

      {/* forest city + price tag */}
      {t > 28.9 && t < 35.2 && [[116.25, -0.62], [117.15, -0.6], [116.2, -1.15], [117.2, -1.2], [116.45, -0.42], [116.95, -0.4], [116.0, -0.85], [117.4, -0.9]].map((p, i) => {
        const s = pop(29.1 + i * 0.1, 34.8);
        return s > 0.01 ? at(p[0], p[1], <div style={{transform: `scale(${s})`, transformOrigin: '50% 100%'}}><Tree w={74} /></div>, 'tr' + i, 'translate(-50%,-90%)') : null;
      })}
      {panel(pop(29.2, 31.0, 11), '#f5c542', (
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Coins w={150} />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Label text="PRICE TAG" size={50} color="#fff" serif={false} spacing={3} stroke="#111" />
            <Label text="$30+" size={150} color="#f5c542" serif={false} spacing={0} stroke="#111" />
            <Label text="BILLION" size={64} color="#fff" serif={false} spacing={4} stroke="#111" />
          </div>
        </div>
      ), 'price')}

      {/* 2028 political capital */}
      {stampTop('2028', win(t, 33.35, 33.65, 34.7, 35.0), 230, '#ffffff', 170)}
      {screenTag(540, 280, 'POLITICAL CAPITAL', 31.3, 32.9, {size: 70, color: '#ffd23f', stroke: '#111', spacing: 1})}
      {t > 31.2 && t < 35.2 && at(NUS[0], NUS[1], <div style={{transform: `scale(${pop(31.3, 34.8)})`, transformOrigin: '50% 100%'}}><Dome w={190} /></div>, 'dome2', 'translate(-50%,-80%)')}
      {charAt(NUS[0] - 0.62, -0.92, 'off1', 31.6, 34.8, {talking: t > 31.7 && t < 33.0, mood: 'happy', seed: 4, size: 170})}
      {charAt(NUS[0] + 0.62, -0.92, 'off2', 32.0, 34.8, {mood: 'happy', flip: true, seed: 5, size: 170})}

      {/* outro: "isn't going anywhere, except down" */}
      {t > 35.9 && t < 37.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: win(t, 35.9, 36.2, 36.9, 37.25)}}>
          <Label text="JAKARTA STAYS" size={78} color="#fff" stroke="#7a1f14" serif={false} spacing={1} />
        </div>
      )}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
