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
const BE = '#ff3b30'; // Belgium: red neon
const NL = '#38b6ff'; // Netherlands: blue neon
const BE_P = '#c8302a'; // paper red
const NL_P = '#2f6fb8'; // paper blue

const SPECS: Record<string, CharSpec> = {
  duke: {skin: '#f2c9a0', coat: '#a8231c', trim: '#f5c542', hat: 'crown', hatColor: '#f5c542', hatBand: '#a8231c', hair: '#6b4426', beard: true, prop: 'none'},
  lord: {skin: '#efc49c', coat: '#2b5aa0', trim: '#f2e6c8', hat: 'wide', hatColor: '#3a2e22', hair: '#3a2a1c', mustache: true, prop: 'none'},
  dipBE: {skin: '#f2cfae', coat: '#1d1d24', trim: '#ffffff', hat: 'tophat', hatColor: '#1d1d24', hair: '#5a3b26', mustache: true, prop: 'scroll'},
  dipNL: {skin: '#f0c8a4', coat: '#2a2a33', trim: '#ffffff', hat: 'tophat', hatColor: '#2a2a33', hair: '#8a5a32', beard: true, prop: 'scroll'},
  owner: {skin: '#f2cfae', coat: '#e07b39', trim: '#fff3c4', hat: 'none', hair: '#3a2a1c', prop: 'none'},
};

// framings
const HOOK = {lon: 4.931, lat: 51.4405, z: 24000}; // the enclave cluster, glowing (settled hook = loop frame)
const WIDE = {lon: 4.893, lat: 51.428, z: 11500};
const H1Z = {lon: 4.9285, lat: 51.4375, z: 42000};
const PAPER = {lon: 4.893, lat: 51.428, z: 12000};
const TOWN = {lon: 4.9265, lat: 51.442, z: 60000};

const KEYS: Key[] = [
  {t: 0, ...HOOK, lat: 51.438, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 3.3, ...HOOK, z: 25000},
  {t: 4.3, ...WIDE},
  {t: 7.5, ...WIDE, z: 12000},
  {t: 8.4, ...H1Z},
  {t: 10.8, ...H1Z, z: 44000},
  {t: 11.7, ...PAPER},
  {t: 20.6, ...PAPER, z: 12500},
  {t: 21.3, ...PAPER, z: 12000},
  {t: 24.5, ...PAPER, z: 12800},
  {t: 25.6, ...TOWN},
  {t: 35.9, ...TOWN, z: 64000},
  {t: 36.9, ...HOOK},
  {t: DUR + 0.6, ...HOOK},
];
const cam = makeCam(KEYS, P);

const BEFlag: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={30} height={60} fill="#111" />
    <rect x={30} width={30} height={60} fill="#fdda24" />
    <rect x={60} width={30} height={60} fill="#ef3340" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const NLFlag: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={90} height={20} fill="#ae1c28" />
    <rect y={20} width={90} height={20} fill="#fff" />
    <rect y={40} width={90} height={20} fill="#21468b" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const DoorIcon: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 60 84">
    <rect x={6} y={4} width={48} height={76} rx={4} fill="#8a4b23" stroke={INK} strokeWidth={5} />
    <rect x={13} y={12} width={34} height={24} rx={2} fill="#a8622f" stroke={INK} strokeWidth={3} />
    <rect x={13} y={44} width={34} height={28} rx={2} fill="#a8622f" stroke={INK} strokeWidth={3} />
    <circle cx={45} cy={44} r={4} fill="#f5c542" stroke={INK} strokeWidth={2} />
  </svg>
);
const Swap: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 100 80">
    <path d="M10,26 L70,26 L70,10 L94,32 L70,54 L70,38 L10,38 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M90,54 L30,54 L30,70 L6,48 L30,26" fill="none" stroke="none" />
  </svg>
);
const Coin: React.FC<{w?: number}> = ({w = 60}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <circle cx={30} cy={30} r={25} fill="#f5c542" stroke={INK} strokeWidth={5} />
    <circle cx={30} cy={30} r={16} fill="none" stroke="#b8861b" strokeWidth={3} />
    <path d="M30,18 L30,42 M24,24 Q30,19 36,24 M24,36 Q30,41 36,36" stroke="#8a5a10" strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);
const Wheat: React.FC<{w?: number}> = ({w = 60}) => (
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
const Plaque: React.FC<{n: string; flag: 'be' | 'nl'; glow: number}> = ({n, flag, glow}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
    {flag === 'be' ? <BEFlag w={78} /> : <NLFlag w={78} />}
    <div style={{background: '#1f4fa0', border: `5px solid #fff`, borderRadius: 12, padding: '0 18px', boxShadow: `0 0 ${10 + glow * 40}px ${flag === 'be' ? BE : NL}`, outline: `4px solid ${INK}`}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#fff'}}>{n}</span>
    </div>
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

  // satellite (0-11, 24.7-end) / paper (11-24.7)
  const paper = Math.min(ramp(t, 10.95, 11.55), 1 - ramp(t, 24.6, 25.2));
  const sat = 1 - paper;
  const pulse = Math.max(0, Math.sin(t * 9)) * 6;

  // hook / loop glow
  const hookGlow = t < 11 ? 1 : ramp(t, 36.2, 37.0);
  const ENCL: any[] = G.ENCL_L;
  const nPieces = ENCL.length;
  const popT = (i: number) => 4.25 + (i * 1.95) / nPieces; // pieces counted up while "twenty-two" comes
  const counting = t > 3.6 && t < 7.6;
  const shown = t < 4.25 ? nPieces : Math.min(nPieces, ENCL.filter((_, i) => t >= popT(i)).length);
  const nlGlow = t < 7.6 ? 0.55 : t < 11 ? 1 : 0.55;

  // paper story
  const dukeLand = ramp(t, 12.6, 13.2); // the farms that paid rent (gold)
  const beRed = ramp(t, 18.1, 18.6);
  const lordLand = ramp(t, 15.4, 16.0);
  const nlBlue = ramp(t, 19.7, 20.2);
  const dukeFill = interpolateColors(beRed, [0, 1], ['#e9c75a', BE_P]);
  const restFill = interpolateColors(nlBlue, [0, 1], [interpolateColors(lordLand, [0, 1], ['#ead9b4', '#9fc38a']), '#a9c1e0']);
  const gridOn = win(t, 22.3, 22.5, 24.1, 24.6);
  const gridT = (o: number) => 22.4 + o * 1.4;

  // house (25.2 - 36.6)
  const houseIn = spring({frame: frame - 25.15 * fps, fps, config: {damping: 12, mass: 0.8}});
  const houseOut = ramp(t, 36.1, 36.75, Easing.in(Easing.cubic));
  const house = t > 25.1 ? Math.max(0, Math.min(1.02, houseIn) * (1 - houseOut)) : 0;
  const living = 1 - ramp(t, 28.85, 29.25); // cut-away living room, then the facade
  const doorX = 540 - 215 * ramp(t, 33.6, 34.1, Easing.inOut(Easing.back(1.4))) + 430 * ramp(t, 35.05, 35.65, Easing.inOut(Easing.back(1.4)));
  const side = t < 33.8 ? 0 : t < 35.35 ? -1 : 1; // -1 Belgian, +1 Dutch
  const tintBE = t > 33.7 && t < 35.4 ? ramp(t, 33.8, 34.2) * (1 - ramp(t, 35.2, 35.45)) : 0;
  const tintNL = ramp(t, 35.35, 35.75);
  const plaques = win(t, 29.6, 29.9, 32.3, 32.6);

  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}}); // ~0.6 already on frame 0
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 2.85, 3.2, Easing.in(Easing.cubic)));
  const jitter = t < 0.35 ? Math.sin(t * 90) * 6 : 0;

  const neonPath = (d: string, col: string, light: string, a: number, w = 9, key?: string, fillA = 0.35) => (
    <g key={key} opacity={a}>
      <path d={d} fill={col} fillOpacity={fillA} />
      <path d={d} fill="none" stroke={col} strokeWidth={w + pulse * 0.6} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
      <path d={d} fill="none" stroke={light} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 / c.z} /></filter>
        </defs>

        {/* satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.22 + 0.25 * house} />
          {/* Belgian mainland (south) */}
          {neonPath(G.BEL_MAIN, BE, '#ffd0cc', t > 3.5 && t < 8.2 ? win(t, 3.6, 4.2, 7.6, 8.2) : 0, 8, 'main', 0.18)}
          {/* the 22 Belgian pieces */}
          {ENCL.map((e, i) => {
            const vis = counting ? (t >= popT(i) ? 1 : 0.35) : Math.max(0.5, hookGlow);
            const s = counting && t >= popT(i) ? 1 + 0.6 * (1 - ramp(t, popT(i), popT(i) + 0.3)) : 1;
            return neonPath(e[0], BE, '#ffe1dc', vis * (0.6 + 0.4 * (s - 1 > 0 ? 1 : 1)), 9 * s, 'e' + i, 0.38);
          })}
          {/* Dutch bits inside them */}
          {neonPath(G.NL_IN, NL, '#dff4ff', nlGlow * Math.max(0.5, hookGlow), 10, 'nl', 0.55)}
        </g>

        {/* paper */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill={restFill} />
          {/* fields */}
          {(G.GRID as number[][]).map((g, i) => (
            <rect key={'f' + i} x={g[0]} y={g[1]} width={g[2]} height={g[3]} fill="none" stroke="#8a6f4d" strokeOpacity={0.22} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={G.BEL_MAIN} fill={dukeFill} fillOpacity={0.9 * dukeLand} />
          <path d={G.ENCL} fill={dukeFill} fillOpacity={0.95 * dukeLand} />
          <path d={G.NL_IN} fill={restFill} />
          {/* 1843: field by field */}
          {gridOn > 0 && (G.GRID as number[][]).map((g, i) => {
            const p = ramp(t, gridT(g[5]), gridT(g[5]) + 0.25);
            if (p <= 0) return null;
            return <rect key={'g' + i} x={g[0] + (g[2] * (1 - p)) / 2} y={g[1] + (g[3] * (1 - p)) / 2} width={g[2] * p} height={g[3] * p} fill={g[4] ? BE_P : NL_P} fillOpacity={0.62 * gridOn} stroke="#fff8ea" strokeWidth={1.2} strokeOpacity={gridOn} vectorEffect="non-scaling-stroke" />;
          })}
          <path d={G.BEL_MAIN} fill="none" stroke="#5c4630" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <path d={G.ENCL} fill="none" stroke="#5c4630" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          <path d={G.NL_IN} fill="none" stroke="#5c4630" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK + LOOP ===== */}
      {tag(4.9305, 51.4335, 'BELGIUM', -1, 3.2, {size: 54, color: '#ffe1dc', stroke: '#7a1f14', spacing: 4})}
      {tag(4.9305, 51.4335, 'BELGIUM', 36.9, 50, {size: 54, color: '#ffe1dc', stroke: '#7a1f14', spacing: 4})}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center', transform: `translateX(${jitter}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.86)', border: '6px solid #ffd23f', borderRadius: 30, padding: '18px 36px 20px', boxShadow: '0 0 40px #ffd23f'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <BEFlag w={110} />
              <Swap w={64} />
              <DoorIcon w={70} />
              <div style={{transform: 'scaleX(-1)'}}><Swap w={64} /></div>
              <NLFlag w={110} />
            </div>
            <Label text="DOOR = COUNTRY" size={88} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
          </div>
        </div>
      )}

      {/* ===== 22 PIECES ===== */}
      {tag(4.885, 51.49, 'NETHERLANDS', 4.0, 7.5, {size: 60, color: '#dff4ff', stroke: '#0b3a5a', serif: true, spacing: 4})}
      {tag(4.855, 51.384, 'BELGIUM', 4.0, 7.5, {size: 60, color: '#ffe1dc', stroke: '#7a1f14', serif: true, spacing: 4})}
      {tag(4.93, 51.4185, 'BAARLE', 5.6, 7.5, {size: 50, color: '#fff', stroke: '#111', spacing: 3})}
      {t > 4.1 && t < 7.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', opacity: win(t, 4.1, 4.3, 7.4, 7.8)}}>
          <div style={{transform: `scale(${0.9 + 0.25 * (1 - ramp(t, Math.max(4.25, popT(Math.max(0, shown - 1))), Math.max(4.25, popT(Math.max(0, shown - 1))) + 0.2))}) rotate(-2deg)`, display: 'flex', alignItems: 'baseline', gap: 16, background: 'rgba(10,14,22,0.82)', border: `6px solid ${BE}`, borderRadius: 26, padding: '6px 30px 10px', boxShadow: `0 0 30px ${BE}`}}>
            <Label text={String(t > 6.2 ? 22 : Math.round((shown * 22) / nPieces))} size={130} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <Label text="PIECES" size={60} color="#fff" serif={false} spacing={2} stroke="#111" />
          </div>
        </div>
      )}

      {/* ===== 7 DUTCH BITS ===== */}
      {t > 8.7 && t < 11.0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${pop(8.95, 10.6)}) rotate(2deg)`, display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(10,14,22,0.84)', border: `6px solid ${NL}`, borderRadius: 26, padding: '10px 30px 12px', boxShadow: `0 0 30px ${NL}`}}>
            <Label text="7" size={120} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            <NLFlag w={100} />
            <Label text="INSIDE" size={56} color="#fff" serif={false} spacing={1} stroke="#111" />
            <BEFlag w={100} />
          </div>
        </div>
      )}
      {t > 9.5 && t < 11.0 && (G.NL_IN_L as number[][]).map((p, i) => {
        const s = pop(9.6 + i * 0.12, 10.6);
        return s > 0.01 ? at(p[0], p[1], <div style={{transform: `scale(${s})`, width: 54, height: 54, borderRadius: 27, border: `6px solid #dff4ff`, boxShadow: `0 0 22px ${NL}`}} />, 'ring' + i) : null;
      })}

      {/* ===== 1198: DUKE AND LORD ===== */}
      {stampTop('1198', win(t, 11.3, 11.7, 14.6, 15.0))}
      {charAt(4.857, 51.412, 'duke', 11.6, 20.6, {talking: t > 12.4 && t < 14.6, mood: 'happy', seed: 1})}
      {tag(4.857, 51.4085, 'DUKE OF BRABANT', 12.3, 15.0, {size: 40, color: '#fff3c4', stroke: '#6b1a12', spacing: 0})}
      {t > 13.4 && t < 15.2 && ENCL.slice(0, 5).map((e, i) => at(e[1], e[2] + 0.002, <div style={{transform: `scale(${pop(13.5 + i * 0.12, 14.9)}) translateY(${-ramp(t, 13.5 + i * 0.12, 14.9) * 40}px)`}}><Coin w={56} /></div>, 'coin' + i))}
      {t > 12.8 && t < 15.3 && [[4.84, 51.392], [4.875, 51.398], [4.905, 51.394], [4.95, 51.41]].map((p, i) => at(p[0], p[1], <div style={{transform: `scale(${pop(12.9 + i * 0.12, 14.9)})`, transformOrigin: '50% 100%'}}><Wheat w={56} /></div>, 'wh' + i, 'translate(-50%,-90%)'))}
      {charAt(4.936, 51.412, 'lord', 15.0, 20.6, {talking: t > 15.2 && t < 16.4, mood: 'happy', flip: true, seed: 2})}
      {tag(4.936, 51.4085, 'LORD OF BREDA', 15.3, 17.0, {size: 40, color: '#fff', stroke: '#1d3a6b', spacing: 0})}
      {tag(4.865, 51.462, 'THE REST', 15.8, 17.2, {size: 56, color: '#fff', stroke: '#2d5a1e', serif: true, spacing: 3})}
      {/* became Belgian / Dutch */}
      {t > 18.2 && t < 20.9 && at(4.93, 51.4555, <div style={{transform: `scale(${pop(18.3, 20.5)})`, display: 'flex', alignItems: 'center', gap: 12}}><BEFlag w={90} /><Label text="BELGIAN" size={54} color="#fff" stroke="#6b1a12" serif={false} spacing={1} /></div>, 'beL')}
      {t > 19.8 && t < 20.9 && at(4.862, 51.466, <div style={{transform: `scale(${pop(19.9, 20.5)})`, display: 'flex', alignItems: 'center', gap: 12}}><NLFlag w={90} /><Label text="DUTCH" size={54} color="#fff" stroke="#1d3a6b" serif={false} spacing={1} /></div>, 'nlL')}

      {/* ===== 1843: FIELD BY FIELD ===== */}
      {stampTop('1843', win(t, 21.0, 21.4, 24.1, 24.5))}
      {charAt(4.857, 51.412, 'dipBE', 21.2, 24.4, {talking: t > 22.3 && t < 23.0, mood: 'neutral', seed: 3, size: 200})}
      {charAt(4.936, 51.412, 'dipNL', 21.4, 24.4, {talking: t > 23.0 && t < 23.9, mood: 'neutral', flip: true, seed: 4, size: 200})}
      {tag(4.893, 51.452, 'FIELD BY FIELD', 23.3, 24.3, {size: 64, color: '#fff3c4', stroke: '#3a2414', serif: true, spacing: 2})}

      {/* ===== THE HOUSE ===== */}
      {house > 0.001 && (
        <AbsoluteFill style={{transform: `scale(${house})`, transformOrigin: '50% 60%'}}>
          {/* side flags */}
          <div style={{position: 'absolute', left: 90, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
            <BEFlag w={120} />
            <Label text="BELGIUM" size={42} color="#ffe1dc" stroke="#7a1f14" serif={false} spacing={1} />
          </div>
          <div style={{position: 'absolute', right: 70, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
            <NLFlag w={120} />
            <Label text="NETHERLANDS" size={42} color="#dff4ff" stroke="#0b3a5a" serif={false} spacing={0} />
          </div>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <defs>
              <filter id="glowH" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
              <clipPath id="walls"><rect x={170} y={570} width={740} height={570} /></clipPath>
            </defs>
            {/* ground */}
            <rect x={60} y={1136} width={960} height={26} rx={10} fill="#5f9e4f" stroke={INK} strokeWidth={5} />
            {/* roof + chimney */}
            <rect x={720} y={380} width={70} height={150} fill="#8a3b22" stroke={INK} strokeWidth={6} />
            <path d="M120,590 L540,330 L960,590 Z" fill="#b5482b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            {/* walls */}
            <rect x={170} y={570} width={740} height={570} fill="#f3e3c3" stroke={INK} strokeWidth={8} />
            <g clipPath="url(#walls)">
              <rect x={170} y={570} width={740} height={570} fill={BE} opacity={0.38 * tintBE} />
              <rect x={170} y={570} width={740} height={570} fill={NL} opacity={0.38 * tintNL} />
              {/* living room cut-away */}
              <g opacity={living}>
                <rect x={200} y={610} width={680} height={500} fill="#fbeed6" stroke={INK} strokeWidth={6} />
                <rect x={200} y={610} width={340} height={500} fill={BE} opacity={0.16} />
                <rect x={540} y={610} width={340} height={500} fill={NL} opacity={0.16} />
                <rect x={200} y={1040} width={680} height={70} fill="#c99b6b" />
                {/* lamp (Belgian side) */}
                <path d="M262,1040 L262,800" stroke={INK} strokeWidth={6} />
                <path d="M222,800 L302,800 L282,740 L242,740 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                {/* TV (Dutch side) */}
                <rect x={760} y={850} width={96} height={20} fill="#6b4a2c" stroke={INK} strokeWidth={4} />
                <rect x={750} y={760} width={116} height={86} rx={8} fill="#1d2430" stroke={INK} strokeWidth={5} />
                <rect x={762} y={772} width={92} height={62} rx={4} fill="#38b6ff" opacity={0.6 + 0.3 * Math.sin(t * 7)} />
                <rect x={782} y={870} width={52} height={170} fill="#8a5a32" stroke={INK} strokeWidth={4} />
                {/* sofa across the border */}
                <rect x={340} y={900} width={400} height={80} rx={20} fill="#3f8a5a" stroke={INK} strokeWidth={6} />
                <rect x={320} y={960} width={440} height={80} rx={18} fill="#4fa36b" stroke={INK} strokeWidth={6} />
                <rect x={300} y={930} width={60} height={110} rx={18} fill="#3f8a5a" stroke={INK} strokeWidth={6} />
                <rect x={720} y={930} width={60} height={110} rx={18} fill="#3f8a5a" stroke={INK} strokeWidth={6} />
                {/* picture frames */}
                <rect x={330} y={680} width={110} height={80} fill="#fff8ea" stroke={INK} strokeWidth={5} />
                <rect x={640} y={680} width={110} height={80} fill="#fff8ea" stroke={INK} strokeWidth={5} />
              </g>
              {/* facade */}
              <g opacity={1 - living}>
                {[[230, 650], [700, 650]].map(([x, y], i) => (
                  <g key={'w' + i}>
                    <rect x={x} y={y} width={150} height={140} fill="#bfe6ff" stroke={INK} strokeWidth={6} />
                    <path d={`M${x + 75},${y} L${x + 75},${y + 140} M${x},${y + 70} L${x + 150},${y + 70}`} stroke={INK} strokeWidth={5} />
                  </g>
                ))}
                <rect x={doorX - 70} y={880} width={140} height={258} rx={8} fill="#8a4b23" stroke={INK} strokeWidth={7} />
                <rect x={doorX - 50} y={905} width={100} height={80} rx={4} fill="#a8622f" stroke={INK} strokeWidth={4} />
                <rect x={doorX - 50} y={1005} width={100} height={110} rx={4} fill="#a8622f" stroke={INK} strokeWidth={4} />
                <circle cx={doorX + 44} cy={1020} r={8} fill="#f5c542" stroke={INK} strokeWidth={3} />
                {side !== 0 && <rect x={doorX - 82} y={868} width={164} height={282} rx={12} fill="none" stroke="#ffd23f" strokeWidth={8 + pulse} opacity={0.9} />}
              </g>
            </g>
            {/* the border line */}
            <line x1={540} y1={180} x2={540} y2={1170} stroke={'#ffffff'} strokeWidth={22} strokeOpacity={0.55} filter="url(#glowH)" />
            <line x1={540} y1={180} x2={540} y2={1170} stroke="#ffffff" strokeWidth={9} strokeDasharray="34 22" strokeDashoffset={-t * 60} />
          </svg>
          {/* character on the sofa, half in each country */}
          {t > 27.4 && t < 29.2 && (
            <div style={{position: 'absolute', left: 540 - 120, top: 640, width: 240, height: 324, transform: `scale(${pop(27.6, 28.9, 11)})`, transformOrigin: '50% 95%'}}>
              <Character spec={SPECS.owner} frame={frame} talking={false} mood="happy" seed={5} />
            </div>
          )}
          {/* two house numbers */}
          {plaques > 0.001 && (
            <>
              <div style={{position: 'absolute', left: 360, top: 790, transform: `translate(-50%,0) scale(${pop(29.75, 32.3)})`, opacity: plaques}}><Plaque n="2" flag="be" glow={win(t, 30.7, 30.9, 31.4, 31.6)} /></div>
              <div style={{position: 'absolute', left: 720, top: 790, transform: `translate(-50%,0) scale(${pop(29.9, 32.3)})`, opacity: plaques}}><Plaque n="19" flag="nl" glow={win(t, 31.5, 31.7, 32.2, 32.4)} /></div>
            </>
          )}
          {/* the rule */}
          {t > 33.7 && t < 36.2 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center'}}>
              <div style={{transform: `scale(${pop(33.85, 35.9)})`, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(10,14,22,0.86)', border: `6px solid ${side < 0 ? BE : NL}`, borderRadius: 24, padding: '8px 26px', boxShadow: `0 0 30px ${side < 0 ? BE : NL}`}}>
                <DoorIcon w={50} />
                <Label text="=" size={70} color="#fff" serif={false} spacing={0} stroke="#111" />
                {side < 0 ? <BEFlag w={96} /> : <NLFlag w={96} />}
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {t > 25.3 && t < 27.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${pop(25.55, 26.9)}) rotate(-3deg)`, background: 'rgba(10,14,22,0.86)', border: '6px solid #ffd23f', borderRadius: 24, padding: '8px 28px', boxShadow: '0 0 30px #ffd23f'}}>
            <Label text="STRANGEST PART" size={70} color="#ffd23f" serif={false} spacing={1} stroke="#111" />
          </div>
        </div>
      )}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
