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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Mountain, Stamp, Label, SatImages, starPts} from '../lib/kit';

// Why Bolivia has a navy but no sea. Map centre lon0 -67, lat0 -20.
const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const PT = G.PTS as Record<string, number[]>;
const BOL_G = '#2bd96b';
const BOL_LT = '#d6ffe2';
const CHILE_RED = '#d8392b';
const GOLD = '#ffd23f';
const CYAN = '#5ff2ff';
const BOL_FLAG = [['#d52b1e', '#f9e300', '#007934']];

const MY: Record<string, any> = {
  ...CHARS,
  sailor: {skin: '#c98d62', coat: '#f4f4f0', trim: '#1f3a8a', hat: 'kepi', hatColor: '#ffffff', hatBand: '#1f3a8a', hair: '#1e1612', prop: 'flag', flag: BOL_FLAG, flagType: 'h'},
  sailor2: {skin: '#b97f56', coat: '#f4f4f0', trim: '#1f3a8a', hat: 'kepi', hatColor: '#ffffff', hatBand: '#1f3a8a', hair: '#2a1d14', mustache: true, prop: 'none'},
  bolDip: {skin: '#c98d62', coat: '#2f5a33', trim: '#f2d24b', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#007934', hair: '#1e1612', mustache: true, prop: 'scroll'},
  chileBiz: {skin: '#f2c9a0', coat: '#3a3a44', trim: '#d52b1e', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#d52b1e', hair: '#7a5230', mustache: true, beard: true, prop: 'none'},
};

// camera (z = px per map unit ≈ px per degree latitude)
const KEYS: Key[] = [
  {t: 0, lon: -64.6, lat: -19.2, z: 66},
  {t: 3.7, lon: -65.6, lat: -20.3, z: 55},
  {t: 6.6, lon: -66.6, lat: -21.0, z: 47},
  {t: 7.2, lon: -66.6, lat: -21.0, z: 47},
  {t: 8.5, lon: -68.9, lat: -22.6, z: 80},
  {t: 14.0, lon: -69.2, lat: -22.8, z: 84},
  {t: 15.4, lon: -69.5, lat: -23.0, z: 112},
  {t: 19.4, lon: -69.5, lat: -23.0, z: 118},
  {t: 20.6, lon: -67.2, lat: -21.6, z: 52},
  {t: 23.4, lon: -67.2, lat: -21.6, z: 54},
  {t: 24.6, lon: -69.0, lat: -23.0, z: 70},
  {t: 28.3, lon: -69.0, lat: -23.0, z: 74},
  {t: 29.4, lon: -67.6, lat: -20.6, z: 50},
  {t: 32.0, lon: -67.6, lat: -20.6, z: 52},
  {t: 33.4, lon: -66.0, lat: -19.6, z: 52},
  {t: 37.6, lon: -67.0, lat: -20.4, z: 50},
  {t: 39.0, lon: -68.2, lat: -17.7, z: 96},
  {t: 41.2, lon: -68.4, lat: -17.5, z: 100},
  {t: 42.6, lon: -69.2, lat: -16.6, z: 200},
  {t: 45.4, lon: -69.2, lat: -16.6, z: 215},
  {t: 46.9, lon: -67.0, lat: -21.6, z: 40},
  {t: 50.2, lon: -67.0, lat: -21.6, z: 42},
  {t: 51.6, lon: -69.0, lat: -19.4, z: 68},
  {t: 56.6, lon: -69.0, lat: -19.4, z: 72},
];
const cam = makeCam(KEYS, P);

const Badge: React.FC<{children: React.ReactNode; s: number; bgc?: string}> = ({children, s, bgc = '#fff7e6'}) => (
  <div style={{transform: `scale(${s})`, background: bgc, border: `6px solid ${INK}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Anchor: React.FC<{w?: number; color?: string}> = ({w = 70, color = '#1f3a8a'}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <circle cx={30} cy={11} r={6} fill="none" stroke={color} strokeWidth={5} />
    <path d="M30,17 L30,52 M18,26 L42,26 M8,36 Q12,52 30,52 Q48,52 52,36 M8,36 L4,42 M8,36 L14,40 M52,36 L56,42 M52,36 L46,40" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Boat: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 100 70">
    <path d="M6,40 L94,40 L82,60 L16,60 Z" fill="#e9eef2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={34} y={22} width={30} height={18} fill="#c9d3da" stroke={INK} strokeWidth={4} />
    <rect x={44} y={10} width={6} height={13} fill={INK} />
    <rect x={50} y={10} width={16} height={10} fill="#f9e300" />
    <rect x={50} y={10} width={16} height={3.4} fill="#d52b1e" />
    <rect x={50} y={16.6} width={16} height={3.4} fill="#007934" />
    <path d="M20,50 L80,50" stroke="#1f3a8a" strokeWidth={4} />
  </svg>
);

const Ship: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 100 80">
    <path d="M8,56 L92,56 L80,74 L18,74 Z" fill="#6b4a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M50,8 L50,56 M28,18 L28,56 M72,18 L72,56" stroke={INK} strokeWidth={4} />
    <path d="M52,12 Q68,26 52,48 Z M30,22 Q42,32 30,50 Z M74,22 Q86,32 74,50 Z" fill="#fff7e6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

const Crystal: React.FC<{w?: number}> = ({w = 46}) => (
  <svg width={w} height={w} viewBox="0 0 40 40"><polygon points="20,2 30,14 26,36 14,36 10,14" fill="#ffffff" stroke={INK} strokeWidth={3} /><line x1={20} y1={2} x2={20} y2={36} stroke="#9bb" strokeWidth={2} /></svg>
);

const Sack: React.FC<{w?: number}> = ({w = 110}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <path d="M30,22 Q50,30 70,22 L74,30 Q92,60 82,88 Q50,98 18,88 Q8,60 26,30 Z" fill="#e8d3a6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M30,22 Q50,12 70,22" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M50,48 Q40,58 50,74 Q60,58 50,48 Z M50,74 L50,82" fill="#3f8a3a" stroke={INK} strokeWidth={3} />
  </svg>
);

const Gavel: React.FC<{w?: number; rot?: number}> = ({w = 170, rot = 0}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <g transform={`rotate(${rot} 70 80)`}>
      <rect x={22} y={14} width={44} height={24} rx={5} fill="#8a5a2b" stroke={INK} strokeWidth={4} transform="rotate(-35 44 26)" />
      <path d="M50,36 L80,78" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M50,36 L80,78" stroke="#b07a3f" strokeWidth={5} strokeLinecap="round" />
    </g>
    <rect x={8} y={84} width={60} height={10} rx={3} fill="#6b4422" stroke={INK} strokeWidth={4} />
  </svg>
);

const Lock: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <path d="M18,28 L18,18 Q18,6 30,6 Q42,6 42,18 L42,28" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={10} y={26} width={40} height={30} rx={5} fill={GOLD} stroke={INK} strokeWidth={4} />
    <circle cx={30} cy={39} r={4} fill={INK} />
    <path d="M30,40 L30,48" stroke={INK} strokeWidth={4} />
  </svg>
);

const Calendar: React.FC = () => (
  <svg width={92} height={92} viewBox="0 0 60 60">
    <rect x={6} y={10} width={48} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
    <rect x={6} y={10} width={48} height={13} rx={4} fill="#d52b1e" stroke={INK} strokeWidth={4} />
    <path d="M18,5 L18,16 M42,5 L42,16" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <path d="M14,40 Q20,34 26,40 T38,40 T50,40" fill="none" stroke="#1f7ac8" strokeWidth={4} strokeLinecap="round" />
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

  // looks: satellite (0–19.6, 37.6–end) ↔ paper (19.6–37.6)
  const paper = Math.min(ramp(t, 19.5, 20.3), 1 - ramp(t, 37.5, 38.3));
  const sat = 1 - paper;

  // satellite overlays
  const bolGlow = 1 - 0.55 * ramp(t, 8.3, 9.0) * (1 - ramp(t, 14.2, 15.0)) - 0.5 * ramp(t, 41.6, 42.6) * (1 - ramp(t, 45.6, 46.4));
  const litSat = ramp(t, 8.45, 9.0) * (1 - ramp(t, 19.2, 19.8));
  const litLost = ramp(t, 46.6, 47.6); // in 2018 scene: Litoral shown as Chile (red hatch)
  const coastDraw = ramp(t, 9.8, 11.2, Easing.inOut(Easing.quad));
  const titiDraw = ramp(t, 42.3, 43.4, Easing.inOut(Easing.quad));
  const chileGlow = win(t, 46.6, 47.4, 50.2, 51.0);

  // paper
  const annex = ramp(t, 30.4, 31.7, Easing.out(Easing.cubic));
  const landlocked = ramp(t, 33.6, 34.2);
  const pulse = Math.max(0, Math.sin(t * 8)) * 8;

  // caption
  const cap = (captions as any[]).find((k) => t >= k.s - 0.06 && t < k.e + 0.05);

  const wave = (i: number, x0: number, x1: number, y0: number) => {
    let d = `M ${x0} ${y0}`;
    for (let x = x0; x <= x1; x += 18) d += ` L ${x} ${y0 + Math.sin(x / 36 + t * 3 + i) * 9}`;
    return d;
  };

  const ac = S(-70.4, -23.65);
  const litN = S(-70.2, -21.45);
  const litS = S(-70.5, -24.0);

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="hatchG" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={BOL_G} fillOpacity={0.12} />
            <rect width={6 / c.z} height={16 / c.z} fill={BOL_LT} fillOpacity={0.45} />
          </pattern>
          <pattern id="hatchR" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={CHILE_RED} fillOpacity={0.18} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.55} />
          </pattern>
          <clipPath id="annexClip">
            <rect x={-30} y={Y(-24.2) - 7.2 * annex} width={60} height={7.4 * annex + 0.01} />
          </clipPath>
        </defs>

        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.12} />
          {['CHL', 'PER', 'ARG', 'BRA', 'PRY', 'URY', 'ECU', 'COL'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null,
          )}
          {/* Chile in the court scene */}
          {chileGlow > 0 && (
            <g opacity={chileGlow}>
              <path d={G.CHL} fill="url(#hatchR)" />
              <path d={G.CHL} fill="none" stroke="#ff4a3a" strokeWidth={9} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={G.CHL} fill="none" stroke="#ffd2c8" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          )}
          {/* Bolivia today */}
          <g opacity={bolGlow}>
            <path d={G.BOL} fill="url(#hatchG)" />
            <path d={G.BOL} fill="none" stroke={BOL_G} strokeWidth={10} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
            <path d={G.BOL} fill="none" stroke={BOL_LT} strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
          {/* Bolivia before 1879: the Litoral */}
          {litSat > 0 && (
            <g opacity={litSat}>
              <path d={G.BOL_OLD} fill="url(#hatchG)" />
              <path d={G.BOL_OLD} fill="none" stroke={BOL_G} strokeWidth={11} strokeOpacity={0.65} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={G.BOL_OLD} fill="none" stroke={BOL_LT} strokeWidth={2.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={G.LITORAL} fill={BOL_G} fillOpacity={0.22 + 0.12 * Math.sin(t * 6)} />
            </g>
          )}
          {coastDraw > 0 && (
            <g opacity={1 - ramp(t, 19.0, 19.6)}>
              <path d={G.LIT_COAST} pathLength={1} fill="none" stroke={CYAN} strokeWidth={16} strokeOpacity={0.7} strokeDasharray={`${coastDraw} 1`} strokeLinecap="round" vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.LIT_COAST} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray={`${coastDraw} 1`} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {litLost > 0 && <path d={G.LITORAL} fill="#ff4a3a" fillOpacity={0.35 * litLost} />}
          {G.TITICACA && titiDraw > 0 && (
            <g opacity={1 - ramp(t, 56, 57)}>
              <path d={G.TITICACA} fill={CYAN} fillOpacity={0.18 * titiDraw} />
              <path d={G.TITICACA} pathLength={1} fill="none" stroke={CYAN} strokeWidth={12} strokeOpacity={0.7} strokeDasharray={`${titiDraw} 1`} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.TITICACA} pathLength={1} fill="none" stroke="#e8feff" strokeWidth={3} strokeDasharray={`${titiDraw} 1`} vectorEffect="non-scaling-stroke" />
            </g>
          )}
        </g>

        {/* paper map */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {['ARG', 'BRA', 'PRY', 'URY', 'ECU', 'COL', 'PER', 'BOL', 'CHL'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null,
          )}
          <path d={G.BOL} fill="#7fb069" fillOpacity={0.92} />
          <path d={G.PER} fill="#e9a35b" fillOpacity={0.9} />
          <path d={G.CHL_OLD} fill={CHILE_RED} fillOpacity={0.85} />
          <path d={G.LITORAL} fill="#7fb069" fillOpacity={0.92} />
          <path d={G.TARAPACA} fill="#e9a35b" fillOpacity={0.9} />
          <g clipPath="url(#annexClip)">
            <path d={G.LITORAL + G.TARAPACA} fill={CHILE_RED} fillOpacity={0.95} />
          </g>
          <path d={G.LITORAL + G.TARAPACA} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" opacity={win(t, 29.0, 29.6, 33.0, 33.6)} />
          {['ARG', 'PER', 'BOL', 'CHL'].map((k) => (
            <path key={'o' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          <path d={G.BOL} fill="none" stroke="#2f6b2a" strokeWidth={6 + pulse} strokeOpacity={win(t, 33.6, 34.1, 37.2, 37.8)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </g>
      </svg>

      {/* paper grain + vignettes */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK 0–6.6 ===== */}
      {topBadge('navy', t < 0.2 ? 1 : pop(-0.3, 6.3, 12), <><Anchor w={74} /><span>BOLIVIAN NAVY</span></>, 230)}
      {t < 3.2 && at(-64.8, -16.6, <div style={{opacity: 1 - ramp(t, 2.7, 3.1)}}><Label text="BOLIVIA" size={92} color="#ffffff" stroke="#0d4d24" /></div>)}
      {t > 1.3 && t < 6.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', transform: `scale(${pop(1.35, 6.3, 10)})`}}>
          <Label text={`${Math.round(interpolate(t, [1.4, 2.2], [0, 5000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})).toLocaleString('en-US')} SAILORS`} size={92} serif={false} spacing={2} color={GOLD} stroke="#111" />
        </div>
      )}
      {/* no coast: waves on the ocean + crossed anchor */}
      {t > 2.7 && t < 6.8 && (
        <AbsoluteFill style={{opacity: win(t, 2.75, 3.1, 6.2, 6.7)}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3, 4].map((i) => {
              const p = S(-73.5, -17.5 - i * 1.6);
              return <path key={i} d={wave(i, p.x - 120, p.x + 110, p.y)} fill="none" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={5} strokeLinecap="round" />;
            })}
          </svg>
        </AbsoluteFill>
      )}
      {t > 2.8 && t < 6.8 &&
        at(-72.6, -17.0, <div style={{transform: `scale(${pop(2.85, 6.3)})`}}>
          <svg width={150} height={150} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={46} fill="#fff" stroke={INK} strokeWidth={4} />
            <g transform="translate(20,18)"><path d="M30,6 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 M30,12 L30,52 M18,24 L42,24 M8,36 Q12,52 30,52 Q48,52 52,36" fill="none" stroke="#1f3a8a" strokeWidth={5} strokeLinecap="round" /></g>
            <line x1={18} y1={18} x2={82} y2={82} stroke="#d52b1e" strokeWidth={10} strokeLinecap="round" />
          </svg>
        </div>)}
      {t > 2.9 && t < 6.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center'}}>
          <Stamp text="NO COAST" p={win(t, 2.95, 3.45, 6.2, 6.7)} color="#b3261e" size={120} rot={-6} />
        </div>
      )}
      {charAt(330, 1160, 'sailor', 0.6, 6.6, {mood: t > 4.9 ? 'shock' : 'happy', seed: 1, size: 220})}
      {charAt(540, 1170, 'sailor2', 0.85, 6.6, {mood: t > 3.0 ? 'shock' : 'happy', seed: 2, size: 230})}
      {charAt(750, 1160, 'sailor', 1.1, 6.6, {mood: t > 4.9 ? 'shock' : 'happy', flip: true, seed: 3, size: 220})}
      {t > 5.8 && t < 6.9 &&
        at(-64.8, -18.6, <div style={{transform: `scale(${pop(5.9, 6.5, 8)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color={GOLD} /></div>)}

      {/* ===== COAST 6.9–14 ===== */}
      {t > 8.4 && t < 14.4 && at(-72.2, -19.4, <div style={{opacity: win(t, 8.5, 9.0, 13.9, 14.3)}}><Label text="PACIFIC" size={64} color="#ffffff" stroke="#24507a" /></div>)}
      {t > 8.5 && t < 9.6 &&
        at(-69.3, -22.7, <div style={{transform: `scale(${pop(8.55, 9.3)})`}}><svg width={120} height={120} viewBox="0 0 60 60"><path d="M30,56 C30,56 10,34 10,22 A20,20 0 0 1 50,22 C50,34 30,56 30,56 Z" fill={BOL_G} stroke={INK} strokeWidth={4} /><circle cx={30} cy={22} r={7} fill="#fff" /></svg></div>, 'pin', 'translate(-50%,-95%)')}
      {t > 8.7 && t < 14.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: win(t, 8.75, 9.2, 13.9, 14.3)}}>
          <Badge s={1} bgc="#eafff0"><svg width={74} height={50} viewBox="0 0 74 50"><rect width={74} height={17} fill="#d52b1e" /><rect y={16.6} width={74} height={17} fill="#f9e300" /><rect y={33.3} width={74} height={16.7} fill="#007934" /><rect width={74} height={50} fill="none" stroke={INK} strokeWidth={4} /></svg><span>BOLIVIA BEFORE 1879</span></Badge>
        </div>
      )}
      {/* 400 km bracket next to the coast */}
      {t > 9.8 && t < 14.4 && (
        <div style={{position: 'absolute', inset: 0, opacity: win(t, 9.85, 10.3, 13.9, 14.3)}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <line x1={litN.x - 70} y1={litN.y} x2={litN.x - 70} y2={litN.y + (litS.y - litN.y) * coastDraw} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            <line x1={litN.x - 92} y1={litN.y} x2={litN.x - 48} y2={litN.y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            {coastDraw > 0.98 && <line x1={litN.x - 92} y1={litS.y} x2={litN.x - 48} y2={litS.y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
          </svg>
          <div style={{position: 'absolute', left: litN.x - 90, top: (litN.y + litS.y) / 2, transform: 'translate(-100%,-50%)', opacity: ramp(t, 10.4, 10.9)}}>
            <Label text="400 KM" size={78} serif={false} spacing={2} color="#ffffff" stroke="#111" />
          </div>
        </div>
      )}
      {[0, 1].map((i) =>
        t > 11.3 + i * 0.3 && t < 14.4
          ? at(-73.0 + i * 0.6 + interpolate(t, [11.3, 14.4], [0, 0.5]), -20.4 - i * 0.8, <div style={{transform: `scale(${pop(11.35 + i * 0.3, 13.95)})`}}><Ship w={86} /></div>, 'sh' + i)
          : null,
      )}
      {t > 12.9 && t < 14.4 && at(-70.4, -23.65, <div style={{transform: `scale(${pop(12.95, 13.95)})`, background: '#fff', borderRadius: 60, border: `5px solid ${INK}`, padding: 8}}><Anchor w={60} /></div>)}
      {t > 13.0 && t < 14.4 && (
        <div style={{position: 'absolute', left: ac.x + 46, top: ac.y - 32, opacity: win(t, 13.05, 13.4, 13.9, 14.3)}}>
          <Label text="ANTOFAGASTA" size={52} color="#ffffff" stroke="#0d4d24" spacing={3} />
        </div>
      )}

      {/* ===== ATACAMA / NITRATE 14.5–19.4 ===== */}
      {t > 14.7 && t < 19.6 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: win(t, 14.75, 15.2, 19.1, 19.5)}}>
          <Label text="ATACAMA DESERT" size={84} color="#fff3c4" stroke="#6b4a1a" spacing={4} />
        </div>
      )}
      {[[-69.6, -22.6], [-69.1, -23.3], [-69.9, -23.9], [-68.8, -22.4], [-69.4, -24.4]].map(([lo, la], i) =>
        t > 16.3 && t < 19.6 ? at(lo, la, <div style={{transform: `scale(${pop(16.4 + i * 0.12, 19.1)})`}}><Crystal w={56} /></div>, 'n' + i) : null,
      )}
      {t > 16.4 && t < 19.6 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(16.45, 19.1)} bgc="#ffffff"><Crystal w={56} /><span>NITRATE</span></Badge>
        </div>
      )}
      {t > 17.2 && t < 19.6 && <div style={{position: 'absolute', left: 760, top: 560, transform: `scale(${pop(17.3, 19.1)})`}}><Sack w={150} /></div>}
      {[0, 1, 2].map((i) =>
        t > 18.0 && t < 19.6
          ? at(-70.9 - interpolate(t, [18.0, 19.6], [0, 1.4]), -22.2 - i * 0.9, <div style={{transform: `scale(${pop(18.05 + i * 0.15, 19.15)})`}}><Ship w={80} /></div>, 'sx' + i)
          : null,
      )}

      {/* ===== TAX 19.8–23.4 (paper) ===== */}
      {t > 20.4 && t < 23.6 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(20.5, 23.2)} bgc="#fff7e6">
            <svg width={70} height={70} viewBox="0 0 60 60"><circle cx={30} cy={30} r={25} fill="#c98a3a" stroke={INK} strokeWidth={4} /><path d="M36,22 A10,10 0 1 0 36,38 M30,16 L30,44" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></svg>
            <span>TAX</span>
            <svg width={60} height={70} viewBox="0 0 40 50"><path d="M20,4 L36,24 L26,24 L26,46 L14,46 L14,24 L4,24 Z" fill="#d52b1e" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></svg>
          </Badge>
        </div>
      )}
      {t > 21.5 && t < 23.6 && at(-70.4, -23.65, <div style={{transform: `scale(${pop(21.6, 23.2)})`, background: '#fff', borderRadius: 14, border: `5px solid ${INK}`, padding: '6px 12px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 34, color: INK, whiteSpace: 'nowrap'}}>NITRATE CO.</div>, 'nco', 'translate(-50%,-50%)')}
      {charAt(620, 1150, 'bolDip', 19.9, 23.3, {talking: t > 19.9 && t < 21.4, mood: 'neutral', seed: 4, size: 240})}
      {charAt(880, 1150, 'chileBiz', 21.5, 23.3, {talking: t > 22.5 && t < 23.2, mood: t > 21.7 ? 'shock' : 'neutral', flip: true, seed: 5, size: 240})}

      {/* ===== WAR 23.6–31.9 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1879" p={win(t, 23.75, 24.3, 28.3, 28.7)} color="#3a2414" />
      </div>
      {(() => {
        if (t < 25.1 || t > 28.6) return null;
        const k = interpolate(t, [25.25, 26.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        const p0 = S(-71.6, -26.6), p1 = S(-70.0, -23.95);
        return charAt(p0.x + (p1.x - p0.x) * k, p0.y + (p1.y - p0.y) * k, 'chileSol', 25.25, 28.3, {talking: t > 25.3 && t < 26.2, mood: 'happy', seed: 6, size: 230});
      })()}
      {t > 26.6 && t < 28.7 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 470, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(26.65, 28.3)} bgc="#fff7e6"><span style={{fontFamily: 'Playfair Display', fontSize: 58}}>War of the Pacific</span></Badge>
        </div>
      )}
      {t > 27.1 && t < 28.6 &&
        at(-66.8, -24.0, <div style={{opacity: win(t, 27.15, 27.3, 28.2, 28.5), transform: `scale(${1 + Math.sin(t * 20) * 0.08})`}}>
          <svg width={210} height={210} viewBox="0 0 100 100"><polygon points={starPts(50, 50, 48, 26)} fill="#ffcf33" stroke={INK} strokeWidth={3} /><polygon points={starPts(50, 50, 28, 15)} fill="#ff6b2c" /></svg>
        </div>)}
      {t > 29.0 && t < 32.0 && (
        <>
          {at(-73.0, -15.6, <div style={{opacity: win(t, 29.1, 29.5, 31.6, 32.0)}}><Label text="PERU" size={60} color="#fff" stroke="#8a4a14" /></div>)}
          {at(-64.6, -16.6, <div style={{opacity: win(t, 29.1, 29.5, 31.6, 32.0)}}><Label text="BOLIVIA" size={64} color="#fff" stroke="#2f6b2a" /></div>)}
        </>
      )}
      {charAt(230, 1150, 'chileSol', 28.8, 31.9, {mood: 'happy', seed: 7, size: 230})}
      {charAt(560, 1150, 'bolSol', 29.25, 31.9, {mood: t > 30.6 ? 'sad' : 'shock', flip: true, seed: 8, size: 230})}
      {charAt(860, 1150, 'peruSol', 29.85, 31.9, {mood: t > 30.6 ? 'sad' : 'shock', flip: true, seed: 9, size: 215})}

      {/* ===== 1904 + LANDLOCKED 32.3–37.6 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1904" p={win(t, 32.4, 32.9, 34.9, 35.3)} color="#3a2414" />
      </div>
      {t > 32.5 && t < 34.2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', transform: `scale(${pop(32.6, 33.7)})`}}>
          <svg width={260} height={190} viewBox="0 0 130 95">
            <rect x={14} y={10} width={102} height={74} fill="#fff7e6" stroke={INK} strokeWidth={4} />
            <circle cx={14} cy={47} r={10} fill="#e8d3a6" stroke={INK} strokeWidth={4} />
            <circle cx={116} cy={47} r={10} fill="#e8d3a6" stroke={INK} strokeWidth={4} />
            <path d="M30,28 L100,28 M30,40 L100,40 M30,52 L84,52" stroke="#8a6f4d" strokeWidth={4} strokeLinecap="round" />
            <path d={`M58,70 q8,-${10 * ramp(t, 33.8, 34.4)} 16,0 t16,0`} stroke="#1f3a8a" strokeWidth={4} fill="none" strokeLinecap="round" />
            <circle cx={40} cy={70} r={8} fill="#b3261e" stroke={INK} strokeWidth={3} />
          </svg>
        </div>
      )}
      {t > 33.9 && t < 37.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
          <div style={{transform: `scale(${pop(34.0, 37.3)})`}}><Lock w={110} /></div>
          <Stamp text="LANDLOCKED" p={win(t, 34.0, 34.5, 37.2, 37.7)} color="#b3261e" size={96} rot={-6} />
        </div>
      )}
      {/* never stopped wanting it back */}
      {t > 35.6 && t < 37.8 && (() => {
        const a = S(-66.2, -19.6), b = S(-71.6, -22.6);
        const k = ramp(t, 35.8, 36.9);
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - ramp(t, 37.3, 37.7)}}>
            <path d={`M${a.x},${a.y} Q${(a.x + b.x) / 2},${a.y - 260} ${a.x + (b.x - a.x) * k},${a.y + (b.y - a.y) * k}`} fill="none" stroke="#2f6b2a" strokeWidth={14} strokeDasharray="26 18" strokeDashoffset={-t * 80} strokeLinecap="round" />
            {k > 0.95 && <circle cx={b.x} cy={b.y} r={26 + pulse} fill="none" stroke="#1f7ac8" strokeWidth={8} />}
          </svg>
        );
      })()}
      {charAt(780, 1150, 'bolSol', 35.3, 37.4, {talking: t > 35.4 && t < 37.0, mood: 'sad', flip: true, seed: 10, size: 240})}

      {/* ===== DAY OF THE SEA 37.9–41 ===== */}
      {t > 38.2 && t < 41.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(38.3, 41.0)} bgc="#ffffff"><Calendar /><span>MARCH 23</span></Badge>
        </div>
      )}
      {t > 39.9 && t < 41.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', transform: `scale(${pop(40.0, 41.0)})`}}>
          <Label text="DAY OF THE SEA" size={88} color={CYAN} stroke="#0b2a4a" spacing={3} />
          <div style={{marginTop: 4}}><Label text="Día del Mar" size={52} color="#ffffff" stroke="#0b2a4a" spacing={2} /></div>
        </div>
      )}
      {t > 38.3 && t < 41.4 && at(-68.15, -16.5, <div style={{opacity: win(t, 38.4, 38.8, 40.9, 41.3)}}><Label text="LA PAZ" size={56} color="#ffffff" stroke="#0d4d24" spacing={3} /></div>, 'lp', 'translate(-50%,-140%)')}
      {[0, 1, 2].map((i) => {
        if (t < 38.4 || t > 41.4) return null;
        const x = interpolate(t, [38.4, 41.3], [1180 + i * 230, 260 + i * 230]);
        return <div key={'pm' + i} style={{position: 'absolute', left: 0, top: Math.abs(Math.sin(t * 9 + i)) * -10}}>{charAt(x, 1160, i === 1 ? 'sailor2' : 'sailor', 38.5 + i * 0.1, 41.0, {mood: 'happy', flip: true, seed: 11 + i, size: 210})}</div>;
      })}

      {/* ===== TITICACA 41.4–45.6 ===== */}
      {t > 42.4 && t < 45.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center', opacity: win(t, 42.45, 42.9, 45.4, 45.8)}}>
          <Label text="LAKE TITICACA" size={92} color={CYAN} stroke="#0b2a4a" spacing={3} />
        </div>
      )}
      {t > 43.4 && t < 45.8 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(43.5, 45.4)} bgc="#ffffff"><Mountain size={70} /><span>3,810 m UP</span></Badge>
        </div>
      )}
      {[[-69.6, -15.75, 0], [-69.0, -16.05, 1], [-68.85, -16.35, 2]].map(([lo, la, i]) =>
        t > 41.9 && t < 45.8 ? at(lo + Math.sin(t * 0.9 + i) * 0.08 - (t - 42) * 0.03, la, <div style={{transform: `scale(${pop(42.0 + i * 0.25, 45.4)}) rotate(${Math.sin(t * 3 + i) * 3}deg)`}}><Boat w={100} /></div>, 'b' + i) : null,
      )}
      {t > 42.8 && t < 45.8 && at(-68.84, -16.22, <div style={{opacity: win(t, 42.9, 43.3, 45.4, 45.8), background: '#fff', borderRadius: 40, border: `4px solid ${INK}`, padding: 5}}><Anchor w={44} /></div>, 'tiq')}

      {/* ===== COURT 45.8–50.3 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="2018" p={win(t, 45.95, 46.5, 49.8, 50.3)} color="#ffffff" />
      </div>
      {t > 47.0 && t < 50.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, transform: `scale(${pop(47.1, 50.0)})`}}>
          <Gavel w={190} rot={t < 47.8 ? -30 : interpolate(t, [47.8, 47.95], [-30, 0], {extrapolateRight: 'clamp'})} />
          <Badge s={1} bgc="#ffffff"><span style={{fontSize: 44}}>WORLD COURT</span></Badge>
        </div>
      )}
      {t > 48.2 && t < 50.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center'}}>
          <Stamp text="12 – 3 FOR CHILE" p={win(t, 48.3, 48.8, 49.9, 50.3)} color="#b3261e" size={92} rot={-5} />
        </div>
      )}
      {charAt(270, 1150, 'chileDip', 47.6, 50.2, {mood: 'happy', seed: 14, size: 240})}
      {charAt(810, 1150, 'bolDip', 47.9, 50.2, {mood: t > 48.4 ? 'sad' : 'shock', flip: true, seed: 15, size: 240})}

      {/* ===== OUTRO 50.5–end ===== */}
      {t > 51.0 && (() => {
        const a = S(-69.35, -16.4), b = S(-71.8, -21.0);
        const k = ramp(t, 52.6, 53.4);
        return (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3].map((i) => {
              const p = S(-73.0, -19.6 - i * 1.0);
              return <path key={i} d={wave(i, p.x - 110, p.x + 100, p.y)} fill="none" stroke="#ffffff" strokeOpacity={0.6 * ramp(t, 52.9, 53.4)} strokeWidth={5} strokeLinecap="round" />;
            })}
            {k > 0 && <path d={`M${a.x},${a.y} Q${a.x - 220},${(a.y + b.y) / 2} ${a.x + (b.x - a.x) * k},${a.y + (b.y - a.y) * k}`} fill="none" stroke={CYAN} strokeWidth={12} strokeDasharray="24 16" strokeDashoffset={-t * 80} strokeLinecap="round" />}
          </svg>
        );
      })()}
      {t > 51.3 && at(-69.25 + Math.sin(t * 0.8) * 0.06, -16.0, <div style={{transform: `scale(${pop(51.4)}) rotate(${Math.sin(t * 3) * 3}deg)`}}><Boat w={92} /></div>, 'ob')}
      {charAt(300, 1160, 'sailor', 50.8, 99, {mood: 'neutral', flip: true, seed: 17, size: 210})}
      {charAt(520, 1170, 'sailor2', 51.0, 99, {mood: t > 53.0 ? 'happy' : 'neutral', flip: true, seed: 18, size: 220})}
      {charAt(740, 1160, 'sailor', 51.2, 99, {mood: 'neutral', flip: true, seed: 19, size: 210})}
      {t > 53.9 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(54.0)} bgc="#fff7e6"><Anchor w={64} /><span>5,000 SAILORS · 0 KM COAST</span></Badge>
        </div>
      )}

      {/* CAPTION */}
      {cap && (
        <div style={{position: 'absolute', left: 40, right: 40, top: 1240, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', transform: `scale(${interpolate(t - cap.s, [0, 0.09, 0.18], [0.85, 1.06, 1], {extrapolateRight: 'clamp'})})`}}>
          {cap.words.map((w: any, i: number) => {
            const active = t >= w.s - 0.03 && (i === cap.words.length - 1 || t < cap.words[i + 1].s - 0.03);
            return (
              <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 82, color: active ? GOLD : '#ffffff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)', letterSpacing: 1}}>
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
