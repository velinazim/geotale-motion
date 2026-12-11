import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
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

// Map note: Russia (and the far Aleutians) are shifted by -360° in geo_extra.py, so St Petersburg sits at lon -329.7.
const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const PT = G.PTS as Record<string, number[]>;
const GOLD = '#ffd23f';
const GOLD_LT = '#fff3c4';
const RED = '#ff3b3b';
const BLUE = '#3d8bff';

const MY: Record<string, any> = {
  ...CHARS,
  tsar: {skin: '#f2c9a0', coat: '#f4f1e8', trim: '#d9a520', hat: 'none', hatColor: '#1b1b1f', hair: '#7a5230', mustache: true, beard: true, prop: 'flag', flag: [['#ffffff', '#1f4fd1', '#d52b1e']], flagType: 'h'},
  rusSol: {skin: '#efc29a', coat: '#2f5a3a', trim: '#d52b1e', hat: 'kepi', hatColor: '#2f5a3a', hatBand: '#d52b1e', hair: '#3b2a1e', mustache: true, prop: 'flag', flag: [['#ffffff', '#1f4fd1', '#d52b1e']], flagType: 'h'},
  britSol: {skin: '#f2c9a0', coat: '#c8302a', trim: '#f4d35e', hat: 'kepi', hatColor: '#1b1b1f', hatBand: '#f4d35e', hair: '#7a5230', mustache: true, prop: 'flag', flag: [['#24366b', '#c8302a', '#24366b']], flagType: 'h'},
  frSol: {skin: '#f2c9a0', coat: '#24366b', trim: '#ffffff', hat: 'kepi', hatColor: '#c8302a', hatBand: '#24366b', hair: '#3b2a1e', prop: 'flag', flag: [['#24366b', '#ffffff', '#c8302a']], flagType: 'v'},
  rusDip: {skin: '#f2c9a0', coat: '#1b1b1f', trim: '#d9a520', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#d52b1e', hair: '#e8e8e8', mustache: true, prop: 'scroll'},
  usDip: {skin: '#efc29a', coat: '#24366b', trim: '#ffffff', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#b22234', hair: '#d8d0c0', prop: 'flag', flag: [['#b22234', '#ffffff', '#b22234', '#ffffff', '#b22234']], flagType: 'h'},
};

// camera: z = pixels per map unit (~px per degree latitude)
const AK = {lon: -156, lat: 60.8, z: 46};
const STRAIT = {lon: -168.85, lat: 65.85, z: 430};
const WORLD = {lon: -232.5, lat: 23, z: 10};
const AKP = {lon: -151, lat: 61.5, z: 38};
const OTTER = {lon: -156, lat: 58.5, z: 46};
const CANV = {lon: -136, lat: 56, z: 21};
const DEAL = {lon: -152, lat: 58.5, z: 34};
const NOME = {lon: -165.2, lat: 64.6, z: 215};
const OIL = {lon: -148.6, lat: 70.0, z: 200};
const KEYS: Key[] = [
  {t: 0, ...AK, z: 42},
  {t: 3.9, ...AK, z: 50},
  {t: 4.6, ...AK, z: 50},
  {t: 6.8, ...AK, z: 46},
  {t: 7.1, ...AK, z: 46},
  {t: 8.4, ...STRAIT},
  {t: 11.6, ...STRAIT, z: 470},
  {t: 13.4, ...WORLD},
  {t: 14.4, ...WORLD, z: 10.4},
  {t: 15.4, ...AKP},
  {t: 17.6, ...AKP, z: 41},
  {t: 18.4, ...OTTER},
  {t: 21.4, ...OTTER, z: 52},
  {t: 22.6, ...WORLD},
  {t: 24.9, ...WORLD, z: 10.5},
  {t: 26.0, ...CANV},
  {t: 28.1, ...CANV, z: 22},
  {t: 31.7, ...CANV, z: 24},
  {t: 32.7, ...DEAL},
  {t: 38.6, ...DEAL, z: 37},
  {t: 39.5, ...AK, z: 48},
  {t: 40.8, ...AK, z: 52},
  {t: 42.0, ...NOME},
  {t: 43.9, ...NOME, z: 240},
  {t: 45.0, ...OIL},
  {t: 49.1, ...OIL, z: 225},
  {t: 50.2, ...AK, z: 44},
  {t: 54.0, ...AK, z: 50},
];
const cam = makeCam(KEYS, P);

const Badge: React.FC<{children: React.ReactNode; s: number; bgc?: string}> = ({children, s, bgc = '#fff7e6'}) => (
  <div style={{transform: `scale(${s})`, background: bgc, border: `6px solid ${INK}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Coin: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <circle cx={30} cy={30} r={25} fill="#c98a3a" stroke={INK} strokeWidth={4} />
    <circle cx={30} cy={30} r={18} fill="none" stroke="#8a5a1a" strokeWidth={2.5} />
    <path d="M36,22 A10,10 0 1 0 36,38 M30,16 L30,44" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
  </svg>
);

const MoneyBag: React.FC<{w?: number; empty?: boolean}> = ({w = 80, empty = false}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <path d={empty ? 'M18,22 C6,34 8,54 30,54 C52,54 54,34 42,22 Z' : 'M18,20 C2,32 6,56 30,56 C54,56 58,32 42,20 Z'} fill={empty ? '#cbb994' : '#9bc46a'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M20,20 L40,20 L46,8 L36,12 L30,6 L24,12 L14,8 Z" fill={empty ? '#cbb994' : '#9bc46a'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {!empty && <text x={30} y={46} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={INK}>$</text>}
  </svg>
);

const Otter: React.FC<{w?: number; t: number; seed?: number}> = ({w = 90, t, seed = 0}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 80 64" style={{transform: `translateY(${Math.sin(t * 4 + seed) * 4}px) rotate(${Math.sin(t * 3 + seed) * 5}deg)`}}>
    <path d="M2,46 q10,-8 19,0 t19,0 t19,0 t19,0" fill="none" stroke="#2f8bff" strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={40} cy={38} rx={26} ry={12} fill="#7a4e2d" stroke={INK} strokeWidth={4} />
    <circle cx={22} cy={28} r={13} fill="#a8774f" stroke={INK} strokeWidth={4} />
    <circle cx={14} cy={20} r={4} fill="#7a4e2d" stroke={INK} strokeWidth={2.5} />
    <circle cx={28} cy={18} r={4} fill="#7a4e2d" stroke={INK} strokeWidth={2.5} />
    <circle cx={18} cy={27} r={2.2} fill={INK} /><circle cx={27} cy={27} r={2.2} fill={INK} />
    <ellipse cx={22} cy={33} rx={4} ry={3} fill={INK} />
    <path d="M10,33 L2,31 M10,35 L2,37 M34,33 L42,31 M34,35 L42,37" stroke={INK} strokeWidth={1.6} />
    <ellipse cx={46} cy={30} rx={7} ry={5} fill="#d8b48a" stroke={INK} strokeWidth={3} />
  </svg>
);

const Nugget: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <path d="M8,40 L14,22 L28,14 L44,18 L54,32 L46,48 L26,52 Z" fill="#ffc21a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M18,26 L28,20 L36,24" fill="none" stroke="#fff3b0" strokeWidth={4} strokeLinecap="round" />
    <path d="M30,40 L44,34" fill="none" stroke="#c78a00" strokeWidth={3} strokeLinecap="round" />
  </svg>
);

const Derrick: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 60 78">
    <path d="M30,4 L12,70 M30,4 L48,70 M18,48 L42,48 M22,30 L38,30 M15,60 L45,60 M18,48 L38,30 M42,48 L22,30" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <rect x={6} y={68} width={48} height={8} fill="#5a5a5a" stroke={INK} strokeWidth={3} />
    <path d="M30,2 C22,-8 38,-8 30,2 Z" fill="#111" />
  </svg>
);

const Drop: React.FC<{w?: number}> = ({w = 60}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <path d="M30,4 C30,4 10,30 10,40 A20,18 0 0 0 50,40 C50,30 30,4 30,4 Z" fill="#111" stroke="#fff" strokeWidth={3} />
    <ellipse cx={22} cy={40} rx={4} ry={7} fill="#555" />
  </svg>
);

const People: React.FC<{w?: number}> = ({w = 70}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <circle cx={20} cy={18} r={9} fill="#ffffff" stroke={INK} strokeWidth={3} /><path d="M6,52 Q20,26 34,52 Z" fill="#1f4fd1" stroke={INK} strokeWidth={3} />
    <circle cx={40} cy={18} r={9} fill="#ffffff" stroke={INK} strokeWidth={3} /><path d="M26,52 Q40,26 54,52 Z" fill="#d52b1e" stroke={INK} strokeWidth={3} />
  </svg>
);

const Arrow: React.FC<{w: number; color?: string}> = ({w, color = '#c8302a'}) => (
  <svg width={w} height={60} viewBox={`0 0 ${w} 60`}>
    <path d={`M6,30 L${w - 34},30`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d={`M6,30 L${w - 34},30`} stroke={color} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${w - 44},8 L${w - 4},30 L${w - 44},52 Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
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
  const topBadge = (key: string, s: number, node: React.ReactNode, top = 250, bgc?: string) =>
    s > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <Badge s={s} bgc={bgc}>{node}</Badge>
      </div>
    ) : null;
  const centerStamp = (text: string, p: number, top = 240, color = INK, size = 190, rot = -5) => (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
      <Stamp text={text} p={p} color={color} size={size} rot={rot} />
    </div>
  );
  const pin = (lon: number, lat: number, text: string, o: number, key: string, size = 44, color = '#fff', stroke = INK, below = false) =>
    o > 0.001
      ? at(lon, lat, <div style={{opacity: o, display: 'flex', flexDirection: below ? 'column' : 'row', alignItems: 'center', gap: 10}}><div style={{width: 22, height: 22, borderRadius: 11, background: '#fff', border: `5px solid ${INK}`}} /><Label text={text} size={size} color={color} serif={false} spacing={2} stroke={stroke} /></div>, key, below ? 'translate(-50%,-11px)' : 'translate(-13px,-50%)')
      : null;

  // style mix: satellite (hook, strait, gold, oil, outro) vs old paper (history: 12–39 s)
  const paper = Math.min(ramp(t, 11.8, 12.6), 1 - ramp(t, 38.7, 39.5));
  const sat = 1 - paper;
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  // Alaska: Russian (red) until the sale at 34.3 s, then American (blue); satellite scenes glow gold
  const sold = ramp(t, 34.2, 35.0);
  const akGlowSat = t < 7.6 ? 1 : t > 39.0 ? 1 - win(t, 41.6, 42.2, 48.9, 49.6) * 0.75 : 0;
  const rusGlow = win(t, 21.9, 22.4, 24.6, 25.0) + win(t, 12.7, 13.2, 14.2, 14.6) * 0.8;
  const canGlow = win(t, 26.1, 26.6, 31.4, 31.9);
  const akThreat = win(t, 29.9, 30.2, 31.3, 31.7);

  const cap = (captions as any[]).find((k) => t >= k.s - 0.06 && t < k.e + 0.05);
  const fullRect = (fill: string, op = 1) => <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill={fill} opacity={op} />;

  // route St Petersburg -> Sitka (half a world away), drawn in map units
  const spb = PT.SPB, sitka = PT.SITKA;
  const route = `M${X(spb[0])},${Y(spb[1])} Q${X(-232)},${Y(86)} ${X(sitka[0])},${Y(sitka[1])}`;
  const routeDraw = ramp(t, 13.0, 14.3);

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
        </defs>

        {/* SENTINEL-2 satellite */}
        {sat > 0.001 && (
          <g opacity={sat}>
            <SatImages s2={s2} src={staticFile} />
            {fullRect('#06101c', 0.12)}
            {/* Russia: tinted red (also hides the gap where the imagery stops at 180°) */}
            {G.RUS && <path d={G.RUS} fill="#3a2a22" fillOpacity={0.55} stroke="none" />}
            {G.RUS && <path d={G.RUS} fill={RED} fillOpacity={0.2} stroke="#ffb0a8" strokeOpacity={0.9} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {G.CAN && <path d={G.CAN} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />}
            {/* Alaska neon */}
            {G.AK && (
              <g>
                <path d={G.AK} fill={GOLD} fillOpacity={(0.16 + 0.08 * pulse) * akGlowSat} />
                <path d={G.AK} fill="none" stroke={GOLD} strokeWidth={14} strokeOpacity={0.75 * akGlowSat} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
                <path d={G.AK} fill="none" stroke={akGlowSat > 0.3 ? GOLD_LT : '#ffffff'} strokeOpacity={0.5 + 0.5 * akGlowSat} strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {/* Bering Strait: the border between the Diomedes */}
            {t > 7 && t < 12.5 && (
              <path d={G.BORDER_LINE} stroke="#ffffff" strokeWidth={4} strokeDasharray="14 10" vectorEffect="non-scaling-stroke" opacity={win(t, 8.3, 8.8, 11.6, 12.0)} />
            )}
          </g>
        )}

        {/* old paper map */}
        {paper > 0.001 && (
          <g opacity={paper}>
            {fullRect('#b7cdc6')}
            {G.OTHER && <path d={G.OTHER} fill="#e3d2ad" stroke="#8a6f4d" strokeWidth={1.1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {G.USA48 && <path d={G.USA48} fill={sold > 0 ? '#cfdcef' : '#e3d2ad'} stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {G.CAN && <path d={G.CAN} fill="#ecdcb0" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {canGlow > 0 && G.CAN && (
              <g opacity={canGlow}>
                <path d={G.CAN} fill="#c8302a" fillOpacity={0.3} />
                <path d={G.CAN} fill="none" stroke="#c8302a" strokeWidth={10 + 4 * pulse} strokeOpacity={0.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {G.RUS && <path d={G.RUS} fill="#e8c3a8" stroke="#6b3a2a" strokeWidth={1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {rusGlow > 0 && G.RUS && (
              <g opacity={Math.min(1, rusGlow)}>
                <path d={G.RUS} fill="#c8302a" fillOpacity={0.25} />
                <path d={G.RUS} fill="none" stroke="#c8302a" strokeWidth={9 + 4 * pulse} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {G.AK && (
              <g>
                <path d={G.AK} fill="#e8c3a8" stroke="#6b3a2a" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                <path d={G.AK} fill={BLUE} fillOpacity={0.55 * sold} />
                <path d={G.AK} fill="none" stroke={sold > 0.5 ? '#1d4fb0' : '#c8302a'} strokeWidth={8 + 4 * pulse} strokeOpacity={0.35 + 0.4 * akThreat} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                <path d={G.AK} fill="none" stroke="#3a2414" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {/* half a world away */}
            {t > 12.6 && t < 15.2 && (
              <g opacity={1 - ramp(t, 14.6, 15.1)}>
                <path d={route} pathLength={1} fill="none" stroke="#fff8ea" strokeWidth={16} strokeLinecap="round" strokeDasharray={`${routeDraw} 1`} vectorEffect="non-scaling-stroke" />
                <path d={route} pathLength={1} fill="none" stroke="#c8302a" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${routeDraw} 1`} vectorEffect="non-scaling-stroke" />
              </g>
            )}
          </g>
        )}
      </svg>

      {/* paper grain + vignettes */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK (0–6.7) ===== */}
      {t < 7.4 && at(-151, 64.6, <div style={{opacity: 1 - ramp(t, 6.9, 7.3), transform: `scale(${interpolate(t, [0, 6.8], [1.04, 0.96])})`}}><Label text="ALASKA" size={96} color={GOLD_LT} serif={false} spacing={6} stroke="#3a2a00" /></div>, 'ak')}
      {t < 7.4 && at(-173.5, 66.9, <div style={{opacity: 1 - ramp(t, 6.9, 7.3)}}><Label text="RUSSIA" size={60} color="#ffd9d4" serif={false} spacing={4} stroke="#5a0c0c" /></div>, 'ru')}
      {t < 4.0 && at(-150, 61.6, <div style={{transform: 'rotate(-12deg)'}}><Stamp text="SOLD" p={ramp(t, 0.35, 0.75)} color="#c8302a" size={150} rot={-12} /></div>, 'sold')}
      {t < 4.0 && topBadge('flags', pop(-0.4, 3.75), <><svg width={84} height={56} viewBox="0 0 84 56"><rect x={2} y={2} width={80} height={52} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={4} y={19} width={76} height={18} fill="#1f4fd1" /><rect x={4} y={37} width={76} height={15} fill="#d52b1e" /></svg><Arrow w={110} color={GOLD} /><svg width={84} height={56} viewBox="0 0 84 56"><rect x={2} y={2} width={80} height={52} fill="#fff" stroke={INK} strokeWidth={4} />{[0, 2, 4, 6].map((i) => <rect key={i} x={4} y={4 + i * 7.1} width={76} height={7.1} fill="#b22234" />)}<rect x={4} y={4} width={34} height={28} fill="#24366b" /></svg></>, 200)}
      {t < 4.0 && topBadge('2c', pop(2.5, 3.75), <><Coin w={70} /><span>2¢ AN ACRE</span></>, 340, GOLD)}
      {t > 4.0 && t < 7.0 && charAt(250, 1130, 'tsar', 4.75, 6.75, {talking: false, mood: 'happy', seed: 1, size: 270})}
      {t > 4.0 && t < 7.0 && at(-151, 61.0, <div style={{transform: `scale(${pop(5.6, 6.75)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={250} color={GOLD} /></div>, 'q')}
      {t > 4.0 && t < 7.0 && topBadge('cheap', pop(5.9, 6.75), <><MoneyBag w={70} empty /><span>SO CHEAP?</span></>, 250)}

      {/* ===== BERING STRAIT (7.2–11.7) ===== */}
      {t > 7.8 && t < 12.2 && (
        <>
          {at(-170.3, 66.75, <div style={{opacity: win(t, 8.3, 8.7, 11.6, 12.0)}}><Label text="RUSSIA" size={64} color="#ffd9d4" serif={false} spacing={4} stroke="#5a0c0c" /></div>, 'ru2')}
          {at(-167.75, 66.45, <div style={{opacity: win(t, 8.9, 9.3, 11.6, 12.0)}}><Label text="ALASKA" size={64} color={GOLD_LT} serif={false} spacing={4} stroke="#3a2a00" /></div>, 'ak2')}
          {at(-168.9, 67.05, <div style={{opacity: win(t, 8.0, 8.4, 11.6, 12.0)}}><Label text="BERING STRAIT" size={46} color="#e6f4ff" serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'bs')}
          {(() => {
            const a = S(PT.DEZHNEV[0], PT.DEZHNEV[1]), b = S(PT.PWALES[0], PT.PWALES[1]);
            const d = ramp(t, 9.85, 10.6);
            const o = 1 - ramp(t, 11.6, 12.0);
            if (t < 9.8) return null;
            const mx = a.x + (b.x - a.x) * d, my = a.y + (b.y - a.y) * d;
            return (
              <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
                <line x1={a.x} y1={a.y} x2={mx} y2={my} stroke={INK} strokeWidth={16} strokeLinecap="round" />
                <line x1={a.x} y1={a.y} x2={mx} y2={my} stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
                <circle cx={a.x} cy={a.y} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
                <circle cx={mx} cy={my} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
              </svg>
            );
          })()}
          {t > 10.3 && topBadge('82', pop(10.4, 11.65), <><svg width={70} height={40} viewBox="0 0 70 40"><path d="M6,20 L64,20 M6,8 L6,32 M64,8 L64,32" stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg><span>ONLY 82 KM</span></>, 250, GOLD)}
        </>
      )}

      {/* ===== HALF A WORLD AWAY (12.2–14.5) ===== */}
      {t > 12.7 && t < 15.1 && (
        <>
          {at(spb[0], spb[1], <div style={{opacity: win(t, 12.8, 13.1, 14.6, 15.0), display: 'flex', flexDirection: 'column', alignItems: 'center'}}><svg width={70} height={70} viewBox="0 0 60 60"><path d="M30,4 L37,22 L56,22 L41,34 L47,53 L30,42 L13,53 L19,34 L4,22 L23,22 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></svg></div>, 'spbstar')}
          {at(spb[0], spb[1], <div style={{opacity: win(t, 12.9, 13.2, 14.6, 15.0), textAlign: 'center'}}><Label text="ST. PETERSBURG" size={40} color="#fff8ea" stroke="#3a2414" spacing={2} /><div style={{height: 6}} /><Label text="CAPITAL" size={34} color={GOLD} serif={false} stroke="#3a2414" spacing={3} /></div>, 'spbl', 'translate(-12%,30%)')}
          {at(sitka[0], sitka[1], <div style={{opacity: win(t, 13.9, 14.2, 14.6, 15.0)}}><Label text="ALASKA" size={42} color="#fff8ea" stroke="#3a2414" spacing={3} /></div>, 'akw', 'translate(-88%,40%)')}
          {topBadge('half', pop(13.4, 14.6), <><svg width={64} height={64} viewBox="0 0 60 60"><circle cx={30} cy={30} r={25} fill="#7cc4ff" stroke={INK} strokeWidth={4} /><path d="M30,5 L30,55" stroke={INK} strokeWidth={3} /><path d="M12,18 C20,26 18,34 10,40 M40,10 C36,22 46,30 52,26" fill="none" stroke="#2f7d3a" strokeWidth={7} strokeLinecap="round" /></svg><span>HALF A WORLD AWAY</span></>, 250)}
        </>
      )}

      {/* ===== FEWER THAN 1,000 RUSSIANS (14.7–17.6) ===== */}
      {t > 15.0 && t < 17.9 && (
        <>
          {pin(PT.SITKA[0], PT.SITKA[1], 'SITKA', win(t, 15.2, 15.5, 17.5, 17.85), 'sitka', 40, '#fff8ea', '#3a2414')}
          {at(-152, 64.5, <div style={{opacity: win(t, 15.0, 15.4, 17.5, 17.85)}}><Label text="RUSSIAN AMERICA" size={52} color="#fff8ea" stroke="#3a2414" spacing={3} /></div>, 'ra')}
          {topBadge('1000', pop(15.45, 17.5), <><People w={70} /><span>FEWER THAN 1,000</span></>, 250)}
          {[[-160, 61.5, 16.4], [-150, 62.5, 16.55], [-145, 66, 16.7], [-156, 66.5, 16.85]].map(([lon, lat, st], i) =>
            at(lon, lat, <div style={{transform: `scale(${pop(st, 17.5)})`}}><People w={64} /></div>, 'pp' + i))}
        </>
      )}

      {/* ===== SEA OTTERS (18.0–21.3) ===== */}
      {t > 18.0 && t < 21.7 && (
        <>
          {topBadge('otter', pop(18.35, 21.3), <><Otter w={92} t={t} /><span>SEA OTTER FUR</span></>, 250)}
          {[[-154.5, 56.2, 18.5], [-163.5, 54.6, 18.7], [-147.5, 59.4, 18.9], [-136.5, 57.6, 19.1], [-158.5, 55.9, 19.3]].map(([lon, lat, st], i) => {
            const gone = ramp(t, 20.4 + i * 0.08, 20.8 + i * 0.08);
            return at(lon, lat, <div style={{transform: `scale(${pop(st, 21.3) * (1 - gone)})`}}><Otter w={96} t={t} seed={i} /></div>, 'ot' + i);
          })}
          {at(-152, 56.2, <div style={{transform: `scale(${pop(20.6, 21.3)})`}}><svg width={220} height={220} viewBox="0 0 100 100"><path d="M18,18 L82,82 M82,18 L18,82" stroke="#fff" strokeWidth={22} strokeLinecap="round" /><path d="M18,18 L82,82 M82,18 L18,82" stroke="#c8302a" strokeWidth={13} strokeLinecap="round" /></svg></div>, 'otx')}
        </>
      )}

      {/* ===== CRIMEAN WAR (21.8–24.9) ===== */}
      {t > 21.9 && t < 25.2 && (
        <>
          {centerStamp('1853–56', win(t, 22.2, 22.6, 24.7, 25.1), 230, '#3a2414', 150, -4)}
          {at(-326, 45.2, <div style={{opacity: win(t, 22.6, 22.9, 24.7, 25.1), display: 'flex', flexDirection: 'column', alignItems: 'center'}}><svg width={90} height={90} viewBox="0 0 60 60" style={{transform: `scale(${1 + 0.12 * pulse})`}}><path d="M30,2 L36,20 L56,14 L42,30 L58,44 L38,42 L32,58 L26,42 L6,46 L20,30 L4,16 L24,20 Z" fill="#ff8a1a" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /><circle cx={30} cy={31} r={8} fill={GOLD} /></svg><Label text="CRIMEA" size={36} color="#fff8ea" stroke="#3a2414" spacing={2} /></div>, 'crimea', 'translate(-35%,-50%)')}
          {charAt(340, 1140, 'rusSol', 22.1, 24.9, {mood: t > 23.5 ? 'sad' : 'neutral', seed: 3, size: 240})}
          {charAt(640, 1140, 'britSol', 23.55, 24.9, {mood: 'happy', flip: true, seed: 4, size: 240})}
          {charAt(880, 1140, 'frSol', 24.1, 24.9, {mood: 'happy', flip: true, seed: 5, size: 240})}
          {topBadge('lost', pop(22.45, 24.75), <><span style={{color: '#c8302a'}}>RUSSIA LOSES</span></>, 420)}
        </>
      )}

      {/* ===== BROKE + CANADA NEXT DOOR (25.1–28.1) ===== */}
      {t > 25.0 && t < 28.4 && topBadge('broke', pop(25.35, 28.1), <><MoneyBag w={72} empty /><span>BROKE</span></>, 250)}
      {t > 25.9 && t < 32.0 && at(-112, 61.5, <div style={{opacity: win(t, 26.2, 26.6, 31.5, 31.95)}}><Label text="BRITISH CANADA" size={50} color="#fff8ea" stroke="#5a0c0c" spacing={3} /></div>, 'canl')}
      {t > 25.9 && t < 32.0 && at(-153, 67.0, <div style={{opacity: win(t, 26.2, 26.6, 31.5, 31.95)}}><Label text="RUSSIAN ALASKA" size={42} color="#fff8ea" stroke="#3a2414" spacing={2} /></div>, 'rakl')}
      {t > 26.8 && t < 28.4 && at(-141, 60.0, <div style={{transform: `scale(${pop(27.0, 28.1)})`}}><svg width={120} height={120} viewBox="0 0 60 60"><path d="M6,56 L6,24 L30,6 L54,24 L54,56 Z" fill="#fff8ea" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><rect x={23} y={34} width={14} height={22} fill="#c8302a" stroke={INK} strokeWidth={3} /></svg></div>, 'door')}

      {/* ===== BRITAIN COULD TAKE IT (28.3–31.6) ===== */}
      {t > 28.3 && t < 32.0 && (
        <>
          {charAt(840, 1160, 'britSol', 28.9, 31.6, {mood: 'happy', flip: true, seed: 6, size: 220})}
          {charAt(230, 1160, 'tsar', 28.4, 31.6, {mood: t > 29.9 ? 'shock' : 'neutral', seed: 7, size: 220})}
          {at(-129, 57.3, <div style={{opacity: ramp(t, 29.8, 30.1) * (1 - ramp(t, 31.4, 31.8)), transform: `translateX(${-60 * ramp(t, 29.9, 31.0)}px) scaleX(-1)`}}><Arrow w={260} /></div>, 'grab')}
          {topBadge('war', pop(30.9, 31.55), <><svg width={60} height={60} viewBox="0 0 60 60"><circle cx={30} cy={30} r={24} fill={GOLD} stroke={INK} strokeWidth={4} /><rect x={27} y={13} width={6} height={22} fill={INK} /><circle cx={30} cy={44} r={4} fill={INK} /></svg><span>NEXT WAR?</span></>, 250)}
        </>
      )}

      {/* ===== THE DEAL 1867 (32.0–38.6) ===== */}
      {centerStamp('1867', win(t, 32.85, 33.3, 38.2, 38.6), 220, '#3a2414', 200, -4)}
      {charAt(230, 1140, 'rusDip', 33.6, 38.5, {talking: t > 33.9 && t < 35.0, mood: 'happy', seed: 8, size: 250})}
      {charAt(850, 1140, 'usDip', 34.9, 38.5, {talking: t > 35.2 && t < 37.9, mood: 'happy', flip: true, seed: 9, size: 250})}
      {t > 34.0 && t < 38.7 && at(-152, 66.3, <div style={{opacity: win(t, 34.3, 34.8, 38.2, 38.6)}}><Label text="ALASKA · USA" size={52} color="#ffffff" stroke="#0d2a5a" spacing={3} /></div>, 'akus')}
      {t > 36.0 && t < 38.7 && topBadge('72', pop(36.2, 38.4), <><MoneyBag w={74} /><span>$7.2 MILLION</span></>, 470, GOLD)}

      {/* ===== THE BARGAIN GOT BETTER (39.0–40.7) ===== */}
      {t > 38.9 && t < 41.3 && at(-151, 64.6, <div style={{opacity: win(t, 39.1, 39.5, 40.9, 41.2)}}><Label text="ALASKA" size={96} color={GOLD_LT} serif={false} spacing={6} stroke="#3a2a00" /></div>, 'ak3')}
      {t > 38.9 && t < 41.3 && topBadge('better', pop(39.5, 40.9), <><svg width={64} height={64} viewBox="0 0 60 60"><path d="M30,54 L30,10 M14,26 L30,8 L46,26" fill="none" stroke="#1d8a3c" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg><span>EVEN BETTER</span></>, 250, GOLD)}

      {/* ===== GOLD AT NOME (41.2–43.9) ===== */}
      {t > 41.8 && t < 44.4 && (
        <>
          {pin(PT.NOME[0], PT.NOME[1], 'NOME', win(t, 42.0, 42.3, 43.9, 44.25), 'nome', 56)}
          {[[-165.9, 64.75, 42.6], [-164.9, 64.9, 42.75], [-165.6, 64.25, 42.9], [-164.6, 64.35, 43.05]].map(([lon, lat, st], i) =>
            at(lon, lat, <div style={{transform: `scale(${pop(st, 43.95)}) rotate(${Math.sin(t * 5 + i) * 10}deg)`}}><Nugget w={80} /></div>, 'ng' + i))}
          {topBadge('gold', pop(42.6, 43.95), <><Nugget w={66} /><span>GOLD! 1898</span></>, 250, GOLD)}
        </>
      )}

      {/* ===== OIL (44.4–49.0) ===== */}
      {t > 44.6 && t < 49.6 && (
        <>
          {centerStamp('1968', win(t, 45.1, 45.5, 49.0, 49.4), 220, '#1b1b1f', 190, -4)}
          {at(PT.PRUDHOE[0], PT.PRUDHOE[1], <div style={{transform: `scale(${pop(46.4, 49.1)})`, transformOrigin: '50% 100%'}}><Derrick w={130} /></div>, 'der', 'translate(-50%,-100%)')}
          {[0, 1, 2].map((i) => at(PT.PRUDHOE[0] + 0.25, PT.PRUDHOE[1] + 0.05, <div style={{opacity: win(t, 46.9 + i * 0.15, 47.1 + i * 0.15, 48.9, 49.3), transform: `translate(${(i - 1) * 70}px, ${-200 - 30 * Math.sin(t * 4 + i)}px)`}}><Drop w={56} /></div>, 'dr' + i))}
          {pin(PT.PRUDHOE[0], PT.PRUDHOE[1], 'PRUDHOE BAY', win(t, 47.5, 47.9, 49.0, 49.4), 'pb', 50, '#fff', INK, true)}
          {at(-149.0, 69.35, <div style={{opacity: win(t, 47.9, 48.3, 49.0, 49.4)}}><Label text="ARCTIC COAST" size={42} color="#e6f4ff" serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'ac')}
          {topBadge('oil', pop(46.4, 49.1), <><Drop w={56} /><span>GIANT OIL FIELD</span></>, 470)}
        </>
      )}

      {/* ===== OUTRO (49.5–) loops to the hook ===== */}
      {t > 49.8 && at(-151, 64.6, <div style={{opacity: ramp(t, 49.9, 50.4)}}><Label text="ALASKA" size={96} color={GOLD_LT} serif={false} spacing={6} stroke="#3a2a00" /></div>, 'ak4')}
      {t > 49.8 && at(-173.5, 66.9, <div style={{opacity: ramp(t, 50.0, 50.5)}}><Label text="RUSSIA" size={60} color="#ffd9d4" serif={false} spacing={4} stroke="#5a0c0c" /></div>, 'ru4')}
      {t > 50.4 && at(-150, 61.6, <div style={{transform: 'rotate(-12deg)'}}><Stamp text="SOLD" p={ramp(t, 50.55, 50.95)} color="#c8302a" size={150} rot={-12} /></div>, 'sold2')}
      {t > 51.6 && topBadge('2c2', pop(51.85), <><Coin w={70} /><span>2¢ AN ACRE</span></>, 340, GOLD)}
      {t > 49.6 && topBadge('gold2', pop(49.75), <><Nugget w={56} /><span>GOLD</span><span style={{opacity: 0.4}}>+</span><Drop w={50} /><span>OIL</span></>, 200)}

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
