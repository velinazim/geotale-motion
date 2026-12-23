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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Mountain, Stamp, Label, Captions, SatImages, starPts} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const RED = '#d8392b';
const BOER = '#e08a3c';

const SPECS: Record<string, CharSpec> = {
  king: {skin: '#7a4a2c', coat: '#2b3a5e', trim: '#e8c547', hat: 'cone', hatColor: '#e2c27c', hatBand: '#8a5a2a', hair: '#1a1210', beard: true, prop: 'none'},
  folk1: {skin: '#8a5634', coat: '#c8553d', trim: '#f2d24b', hat: 'cone', hatColor: '#d9b56a', hatBand: '#7a4a1e', hair: '#1a1210', prop: 'none'},
  folk2: {skin: '#6e4026', coat: '#3f6b3a', trim: '#e8e2d0', hat: 'cone', hatColor: '#d9b56a', hatBand: '#7a4a1e', hair: '#1a1210', prop: 'none'},
  boer1: {skin: '#f0c49b', coat: '#6b5a3e', trim: '#d8c7a0', hat: 'wide', hatColor: '#4a3a28', hair: '#7a5230', beard: true, prop: 'none'},
  boer2: {skin: '#efc29a', coat: '#4f5b3a', trim: '#e8dcc0', hat: 'wide', hatColor: '#3a2e22', hair: '#5a3b26', mustache: true, prop: 'none'},
  queen: {skin: '#f2d0b0', coat: '#1d1d24', trim: '#ffffff', hat: 'crown', hatColor: '#f5c542', hatBand: '#c8302a', hair: '#9a948a', prop: 'scroll'},
};

// framings
const HOOK = {lon: 25.2, lat: -30.4, z: 62}; // all of South Africa, Lesotho glowing in it (settled hook = loop frame)
const MID = {lon: 28.2, lat: -29.9, z: 150};
const KING = {lon: 27.7, lat: -29.85, z: 225};
const BOERS = {lon: 27.5, lat: -29.6, z: 185};
const BRIT = {lon: 28.0, lat: -29.85, z: 165};
const UNION = {lon: 25.2, lat: -30.4, z: 58};
const FREE = {lon: 28.2, lat: -30.0, z: 150};
const HIGH = {lon: 28.25, lat: -30.05, z: 290};

const KEYS: Key[] = [
  {t: 0, ...HOOK, lat: -29.9, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 3.45, ...HOOK, z: 64},
  {t: 4.6, ...MID},
  {t: 5.2, ...MID, z: 156},
  {t: 6.0, ...KING},
  {t: 9.4, ...KING, z: 235},
  {t: 10.2, ...BOERS},
  {t: 15.9, ...BOERS, z: 195},
  {t: 16.7, ...BRIT},
  {t: 23.6, ...BRIT, z: 172},
  {t: 24.5, ...UNION},
  {t: 27.45, ...UNION, z: 61},
  {t: 28.4, ...FREE},
  {t: 32.6, ...FREE, z: 160},
  {t: 33.5, ...HIGH},
  {t: 37.2, ...HIGH, z: 310},
  {t: 38.5, ...HOOK},
  {t: 41.2, ...HOOK},
];
const cam = makeCam(KEYS, P);

const THABA = [27.68, -29.36];
const LC: number[] = G.LSO_C; // Lesotho centroid

const LesothoFlag: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={90} height={18} fill="#00209f" />
    <rect y={18} width={90} height={24} fill="#fff" />
    <rect y={42} width={90} height={18} fill="#009543" />
    <path d="M30,38 Q45,41 60,38 L46,20 Q45,18 44,20 Z" fill="#111" />
    <rect x={43} y={16} width={4} height={5} rx={1} fill="#111" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const UKFlag: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w / 2} viewBox="0 0 60 30">
    <rect width={60} height={30} fill="#012169" />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth={6} />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" strokeWidth={2.4} />
    <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth={10} />
    <path d="M30,0 V30 M0,15 H60" stroke="#c8102e" strokeWidth={6} />
    <rect width={60} height={30} fill="none" stroke={INK} strokeWidth={2.5} />
  </svg>
);
const Swords: React.FC<{w?: number}> = ({w = 150}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    {[45, -45].map((a) => (
      <g key={a} transform={`rotate(${a} 50 50)`}>
        <path d="M44,12 L50,2 L56,12 L56,66 L44,66 Z" fill="#e8edf2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={32} y={66} width={36} height={8} rx={3} fill="#f5c542" stroke={INK} strokeWidth={4} />
        <rect x={45} y={74} width={10} height={18} rx={3} fill="#8a5a32" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </svg>
);
const Burst: React.FC<{w?: number; c1?: string; c2?: string}> = ({w = 200, c1 = '#ffcf33', c2 = '#ff6b2c'}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <polygon points={starPts(50, 50, 48, 26)} fill={c1} stroke={INK} strokeWidth={3} />
    <polygon points={starPts(50, 50, 28, 15)} fill={c2} />
  </svg>
);
const Wheat: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 60 80">
    <path d="M30,78 L30,20" stroke="#8a6a2a" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ellipse cx={22} cy={24 + i * 12} rx={8} ry={5} fill="#f2c94c" stroke={INK} strokeWidth={2.5} transform={`rotate(-35 22 ${24 + i * 12})`} />
        <ellipse cx={38} cy={24 + i * 12} rx={8} ry={5} fill="#f2c94c" stroke={INK} strokeWidth={2.5} transform={`rotate(35 38 ${24 + i * 12})`} />
      </g>
    ))}
    <ellipse cx={30} cy={14} rx={5} ry={8} fill="#f2c94c" stroke={INK} strokeWidth={2.5} />
  </svg>
);
const Arrow: React.FC<{rot: number; w?: number}> = ({rot, w = 96}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`}}>
    <path d="M50,6 L88,46 L66,46 L66,94 L34,94 L34,46 L12,46 Z" fill="#ffd23f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Bubble: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'relative', background: '#fffdf4', border: `6px solid ${INK}`, borderRadius: 34, padding: '10px 28px'}}>
    <Label text={text} size={64} color={RED} serif={false} spacing={1} stroke="#fffdf4" />
    <div style={{position: 'absolute', left: 40, bottom: -30, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `30px solid ${INK}`}} />
  </div>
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

  // satellite (0-5, 32.6-end) / paper (5-32.6)
  const paper = Math.min(ramp(t, 4.95, 5.6), 1 - ramp(t, 32.6, 33.3));
  const sat = 1 - paper;
  const pulse = Math.max(0, Math.sin(t * 9)) * 6;

  // hook / loop glow on Lesotho and South Africa
  const hookGlow = t < 6 ? 1 : ramp(t, 37.6, 38.6);
  const zafGlow = t < 6 ? 1 - ramp(t, 3.6, 4.4) : ramp(t, 38.0, 38.8);

  // paper story
  const oldLand = win(t, 5.4, 6.0, 20.8, 21.4); // Basotho land before the wars (Lesotho + Conquered Territory)
  const farm = win(t, 10.0, 10.5, 999, 1000) * (1 - ramp(t, 23.9, 24.4)); // farmland glow
  const conquer = ramp(t, 12.3, 15.0, Easing.inOut(Easing.quad)); // Boers take nearly all
  const keepR = 0.18;
  const brit = ramp(t, 20.3, 21.0); // British protection for modern Lesotho
  const lost = ramp(t, 21.5, 22.0) * (1 - ramp(t, 24.0, 24.6));
  const union = ramp(t, 24.6, 26.6, Easing.inOut(Easing.quad)); // South Africa grows around it
  const free = ramp(t, 29.8, 30.3);
  const NEIGH = ['NAM', 'BWA', 'ZWE', 'MOZ', 'SWZ', 'AGO', 'ZMB', 'MWI', 'TZA', 'MDG', 'COD'];
  const tc = [X(THABA[0]), Y(THABA[1])];
  const unionR = 0.3 + union * 16;

  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}}); // ~0.6 already on frame 0
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.8, 3.15, Easing.in(Easing.cubic)));
  const jitter = t < 0.35 ? Math.sin(t * 90) * 6 : 0;
  const arrowsOn = t < 6 ? 1 - ramp(t, 3.3, 3.7) : ramp(t, 39.4, 39.9);
  const arrowsIn = t < 6 ? ramp(t, 0, 0.8, Easing.out(Easing.cubic)) : ramp(t, 39.4, 40.2, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7 / c.z} /></filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={RED} fillOpacity={0.35} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.6} />
          </pattern>
          <pattern id="hatchB" patternUnits="userSpaceOnUse" width={14 / c.z} height={14 / c.z} patternTransform="rotate(-45)">
            <rect width={14 / c.z} height={14 / c.z} fill={BOER} />
            <rect width={6 / c.z} height={14 / c.z} fill="#b85f1c" />
          </pattern>
          <mask id="keepMask" maskUnits="userSpaceOnUse" x={-40} y={-40} width={80} height={80}>
            <rect x={-40} y={-40} width={80} height={80} fill="#fff" />
            <circle cx={tc[0]} cy={tc[1]} r={keepR} fill="#000" />
          </mask>
          <clipPath id="conqClip"><circle cx={tc[0]} cy={tc[1]} r={0.15 + conquer * 2.6} /></clipPath>
          <clipPath id="unionClip"><circle cx={X(LC[0])} cy={Y(LC[1])} r={unionR} /></clipPath>
        </defs>

        {/* satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.16} />
          {NEIGH.map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
          <path d={G.ZAF} fill="#5ee7ff" fillOpacity={0.1 * zafGlow} fillRule="evenodd" />
          <path d={G.ZAF} fill="none" stroke="#5ee7ff" strokeWidth={8} strokeOpacity={0.55 * zafGlow} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.ZAF} fill="none" stroke="#d8fbff" strokeWidth={2} strokeOpacity={Math.max(0.35, zafGlow)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <g opacity={Math.max(0.55, hookGlow)}>
            <path d={G.LSO_M} fill="url(#hatch)" opacity={t > 32 && t < 38 ? 0.35 : 1} />
            <path d={G.LSO_M} fill="none" stroke="#ff4a3a" strokeWidth={12 + pulse * hookGlow} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
            <path d={G.LSO_M} fill="none" stroke="#ffd2c8" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
        </g>

        {/* paper */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {[...NEIGH, 'ZAF', 'LSO'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="#ead9b4" fillRule="evenodd" stroke="#8a6f4d" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null))}
          {/* Basotho land before the wars */}
          <path d={G.OLD} fill="#5f9e4f" fillOpacity={0.85 * oldLand} />
          <path d={G.CONQ} fill="#f2d36b" fillOpacity={0.55 * farm * (1 - conquer)} />
          {/* Boers take nearly all of it, except the mountain fortress */}
          <g clipPath="url(#conqClip)" mask="url(#keepMask)" opacity={conquer * (1 - ramp(t, 20.3, 21.0))}>
            <path d={G.OLD} fill="url(#hatchB)" />
          </g>
          {/* British protection (modern borders) */}
          <path d={G.LSO_M} fill={RED} fillOpacity={0.78 * brit * (1 - free)} />
          <path d={G.CONQ} fill="url(#hatchB)" opacity={brit * (1 - ramp(t, 24.0, 24.6))} />
          <path d={G.CONQ} fill="none" stroke="#7a3a10" strokeWidth={3 + pulse} strokeOpacity={lost} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* 1910: South Africa forms all around */}
          <g clipPath="url(#unionClip)" opacity={union > 0 ? 1 - ramp(t, 32.4, 33.0) : 0}>
            <path d={G.ZAF} fill={BOER} fillOpacity={0.82} fillRule="evenodd" />
          </g>
          <path d={G.LSO_M} fill="#009543" fillOpacity={0.85 * free} />
          <path d={G.LSO_M} fill="none" stroke={INK} strokeWidth={3 + (t > 24.6 && t < 27.4 ? pulse : 0)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {G.CALEDON && <path d={G.CALEDON} fill="none" stroke="#2f7fd0" strokeWidth={7} strokeOpacity={win(t, 20.4, 20.9, 23.6, 24.0)} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
          <path d={G.ZAF} fill="none" stroke="#5c4630" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </g>
      </svg>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK + LOOP ===== */}
      {arrowsOn > 0.001 && [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const p = S(LC[0], LC[1]);
        const r = 250 - 95 * arrowsIn + Math.sin(t * 8 + a) * 6;
        const rad = (a * Math.PI) / 180;
        return (
          <div key={'ar' + a} style={{position: 'absolute', left: p.x + Math.sin(rad) * r, top: p.y - Math.cos(rad) * r, transform: 'translate(-50%,-50%)', opacity: arrowsOn}}>
            <Arrow rot={a + 180} w={70} />
          </div>
        );
      })}
      {tag(LC[0], -26.5, 'LESOTHO', -1, 3.3, {size: 64, color: '#ffd2c8', stroke: '#7a1f14', serif: true, spacing: 6})}
      {tag(LC[0], -26.5, 'LESOTHO', 38.6, 50, {size: 64, color: '#ffd2c8', stroke: '#7a1f14', serif: true, spacing: 6})}
      {tag(22.0, -31.8, 'SOUTH AFRICA', -1, 3.3, {size: 54, color: '#d8fbff', stroke: '#0b3a4a', spacing: 2})}
      {tag(22.0, -31.8, 'SOUTH AFRICA', 38.8, 50, {size: 54, color: '#d8fbff', stroke: '#0b3a4a', spacing: 2})}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', transform: `translateX(${jitter}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.86)', border: '6px solid #ff4a3a', borderRadius: 30, padding: '16px 34px 20px', boxShadow: '0 0 40px #ff4a3a'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}><LesothoFlag w={96} /><Label text="LESOTHO" size={74} serif={false} spacing={3} stroke="#111" /></div>
            <Label text="TRAPPED INSIDE" size={92} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <Label text="SOUTH AFRICA" size={92} color="#fff" serif={false} spacing={0} stroke="#111" />
          </div>
        </div>
      )}
      {/* "So how did that happen?" */}
      {t > 3.9 && t < 5.4 && <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', transform: `scale(${pop(4.0, 5.0)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>}

      {/* ===== KING (c. 1824) ===== */}
      {stampTop('1820s', win(t, 5.6, 6.0, 8.8, 9.2))}
      {t > 5.8 && t < 16.5 && at(THABA[0], THABA[1], <div style={{transform: `scale(${pop(6.2, 16.0)})`, transformOrigin: '50% 100%'}}><Mountain size={150} /></div>, 'thaba', 'translate(-50%,-92%)')}
      {tag(THABA[0] + 0.95, -29.25, 'THABA BOSIU', 6.6, 9.2, {size: 40, color: '#fff3c4', stroke: '#3a2414', spacing: 1})}
      {charAt(26.75, -29.95, 'king', 6.4, 9.5, {talking: t > 6.5 && t < 9.2, mood: 'happy', seed: 1})}
      {charAt(28.3, -30.05, 'king', 14.0, 16.0, {mood: 'sad', seed: 1, size: 170})}
      {charAt(26.05, -30.3, 'folk1', 7.4, 9.6, {mood: 'happy', seed: 2, size: 150})}
      {charAt(25.6, -29.95, 'folk2', 7.8, 9.6, {mood: 'happy', seed: 3, size: 150})}
      {tag(28.75, -30.25, 'BASOTHO', 6.0, 9.3, {size: 58, color: '#fff', stroke: '#24491f', serif: true, spacing: 4})}

      {/* ===== BOERS (rich land below) ===== */}
      {t > 9.9 && t < 12.6 && [[27.3, -28.9], [27.75, -28.75], [27.05, -29.35], [28.15, -28.55]].map((p, i) => at(p[0], p[1], <div style={{transform: `scale(${pop(10.3 + i * 0.12, 12.2)})`, transformOrigin: '50% 100%'}}><Wheat w={60} /></div>, 'wh' + i, 'translate(-50%,-90%)'))}
      {tag(28.0, -27.95, 'RICH FARMLAND', 10.6, 12.2, {size: 50, color: '#fff3c4', stroke: '#6b4a10', spacing: 1})}
      {charAt(25.35, -29.25, 'boer1', 9.6, 15.9, {talking: t > 9.7 && t < 11.8, mood: 'happy', flip: false, seed: 4})}
      {charAt(24.95, -29.85, 'boer2', 10.0, 15.9, {mood: 'happy', seed: 5, size: 180})}

      {/* ===== THREE WARS ===== */}
      {[['1858', 12.2], ['1865', 12.85], ['1867', 13.5]].map(([y, s]: any, i) => (
        <React.Fragment key={y}>
          {stampTop(y, win(t, s, s + 0.25, 15.5, 15.9), 210 + i * 150, '#7a1f14', 120)}
        </React.Fragment>
      ))}
      {t > 12.2 && t < 15.6 && [[26.9, -28.8], [28.55, -29.1], [28.6, -30.15]].map((p, i) => at(p[0], p[1], <div style={{transform: `scale(${pop(12.25 + i * 0.65, 15.0)}) rotate(${Math.sin(t * 14 + i) * 8}deg)`}}><Swords w={120} /></div>, 'sw' + i))}
      {t > 14.4 && t < 16.2 && at(THABA[0], THABA[1] + 0.62, <div style={{transform: `scale(${pop(14.5, 15.8)})`}}><Label text="HELD OUT" size={44} color="#fff" stroke="#24491f" serif={false} spacing={1} /></div>, 'held')}

      {/* ===== 1868: QUEEN VICTORIA ===== */}
      {stampTop('1868', win(t, 16.3, 16.7, 19.6, 20.0))}
      {charAt(27.15, -29.75, 'king', 16.6, 20.6, {talking: t > 17.6 && t < 19.4, mood: t > 20.2 ? 'happy' : 'sad', seed: 1, size: 200})}
      {t > 17.7 && t < 19.9 && at(26.75, -28.55, <div style={{transform: `scale(${pop(17.8, 19.5)})`, transformOrigin: '20% 100%'}}><Bubble text="HELP!" /></div>, 'help', 'translate(-20%,-100%)')}
      {charAt(29.15, -29.85, 'queen', 18.4, 23.4, {talking: t > 20.1 && t < 21.0, mood: 'happy', flip: true, seed: 6, size: 210})}
      {t > 18.7 && t < 23.6 && at(29.3, -28.15, <div style={{transform: `scale(${pop(18.8, 23.2)})`}}><UKFlag w={120} /></div>, 'uk')}
      {tag(29.15, -30.25, 'QUEEN VICTORIA', 18.6, 21.0, {size: 40, color: '#fff', stroke: '#1d1d24', spacing: 0})}
      {tag(28.35, -30.75, 'BRITISH PROTECTION', 20.6, 23.4, {size: 46, color: '#fff', stroke: '#7a1f14', spacing: 0})}
      {tag(26.7, -28.3, 'LOST TO THE BOERS', 21.6, 23.4, {size: 46, color: '#fff3c4', stroke: '#7a3a10', spacing: 0})}
      {stampTop('1869', win(t, 21.6, 22.0, 23.3, 23.7), 230, '#7a3a10', 140)}

      {/* ===== 1910: SOUTH AFRICA FORMS AROUND IT ===== */}
      {stampTop('1910', win(t, 24.4, 24.8, 27.1, 27.5))}
      {tag(22.2, -31.4, 'SOUTH AFRICA', 25.4, 27.6, {size: 64, color: '#fff', stroke: '#7a3a10', serif: true, spacing: 3})}
      {tag(LC[0], -27.3, 'BASUTOLAND', 25.9, 29.6, {size: 50, color: '#fff', stroke: '#7a1f14', serif: true, spacing: 2})}
      {t > 26.0 && t < 29.8 && at(LC[0] + 0.1, -26.4, <div style={{transform: `scale(${pop(26.1, 29.4)})`}}><UKFlag w={100} /></div>, 'uk2')}

      {/* ===== 1966: FREE LESOTHO ===== */}
      {stampTop('1966', win(t, 29.8, 30.2, 32.2, 32.6))}
      {t > 29.8 && t < 32.9 && at(LC[0], LC[1] - 0.15, <div style={{transform: `scale(${pop(29.9, 32.5)}) translateY(${Math.sin(t * 4) * 5}px)`}}><LesothoFlag w={230} /></div>, 'lflag')}
      {tag(LC[0], -28.25, 'LESOTHO', 30.1, 32.5, {size: 76, color: '#fff', stroke: '#0b4a24', serif: true, spacing: 6})}
      {t > 30.3 && t < 32.7 && [[26.9, -29.0], [29.6, -29.2], [27.3, -31.0], [29.3, -30.9]].map((p, i) => at(p[0], p[1], <div style={{transform: `scale(${pop(30.4 + i * 0.15, 32.3)}) rotate(${t * 40}deg)`}}><Burst w={110} c1={['#00209f', '#ffffff', '#009543', '#ffd23f'][i]} c2="#ffd23f" /></div>, 'fw' + i))}

      {/* ===== HIGHEST LOW POINT ===== */}
      {t > 33.0 && t < 38.0 && [[27.6, -29.4], [28.1, -29.0], [28.7, -29.3], [29.0, -29.8], [28.4, -29.9], [27.8, -30.1], [28.3, -30.4], [27.5, -30.4], [28.9, -28.9]].map((p, i) => {
        const s = pop(33.2 + i * 0.12, 37.4);
        return s > 0.01 ? at(p[0], p[1], <div style={{transform: `scale(${s})`, transformOrigin: '50% 100%'}}><Mountain size={88} /></div>, 'm' + i, 'translate(-50%,-90%)') : null;
      })}
      {t > 34.0 && t < 37.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${pop(34.2, 37.3)}) rotate(-2deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.84)', border: '6px solid #ffd23f', borderRadius: 30, padding: '14px 34px 18px', boxShadow: '0 0 34px #ffd23f'}}>
            <Label text="LOWEST POINT" size={58} color="#fff" serif={false} spacing={2} stroke="#111" />
            <Label text="1,400 m" size={130} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <Label text="highest low point on Earth" size={40} color="#fff" serif={false} spacing={0} stroke="#111" />
          </div>
        </div>
      )}
      {t > 35.0 && t < 37.9 && (() => {
        const base = 1130, top = 760, p = ramp(t, 35.1, 35.9), y = base - (base - top) * p;
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: win(t, 35.0, 35.2, 37.4, 37.8)}}>
            <line x1={110} y1={base} x2={110} y2={y} stroke="#ffd23f" strokeWidth={10} strokeLinecap="round" />
            <line x1={80} y1={base} x2={140} y2={base} stroke="#5ee7ff" strokeWidth={8} strokeLinecap="round" />
            <line x1={80} y1={y} x2={140} y2={y} stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" />
            <text x={60} y={base + 48} fill="#5ee7ff" fontFamily="Montserrat" fontWeight={900} fontSize={34} textAnchor="start" stroke="#111" strokeWidth={6} paintOrder="stroke">SEA LEVEL</text>
          </svg>
        );
      })()}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
