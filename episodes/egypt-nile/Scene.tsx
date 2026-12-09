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
const GREEN = '#39ff88';
const GREEN_LT = '#d9ffe9';
const WATER = '#2f8bff';
const MUD = '#2b1d14';

const MY: Record<string, any> = {
  ...CHARS,
  pharaoh: {skin: '#c98a5a', coat: '#f3ead2', trim: '#e0b13a', hat: 'none', hatColor: '#1b1b1f', hair: '#1b1b1f', prop: 'none'},
  greek: {skin: '#f0c8a0', coat: '#ffffff', trim: '#3a6fd8', hat: 'none', hatColor: '#1b1b1f', hair: '#e8e8e8', beard: true, prop: 'scroll'},
};

// camera: z = pixels per map unit (~px per degree latitude)
const WIDE = {lon: 30.8, lat: 25.6, z: 92};
const VAL = {lon: 31.6, lat: 27.0, z: 260};
const LUX = {lon: 32.62, lat: 25.75, z: 1500};
const ASW = {lon: 32.75, lat: 23.6, z: 300};
const DELTA = {lon: 30.95, lat: 30.3, z: 420};
const CAIRO = {lon: 31.24, lat: 30.05, z: 1100};
const KEYS: Key[] = [
  {t: 0, ...WIDE, z: 98},
  {t: 4.8, ...WIDE},
  {t: 6.0, ...VAL},
  {t: 7.8, ...VAL, z: 285},
  {t: 8.8, ...WIDE, z: 90},
  {t: 11.0, ...WIDE, z: 95},
  {t: 13.9, ...WIDE, z: 99},
  {t: 15.2, lon: 32.0, lat: 26.4, z: 290},
  {t: 20.5, lon: 32.0, lat: 26.4, z: 330},
  {t: 21.5, lon: 31.5, lat: 27.3, z: 190},
  {t: 24.5, lon: 31.5, lat: 27.3, z: 205},
  {t: 25.5, lon: 31.0, lat: 29.7, z: 270},
  {t: 28.3, lon: 31.0, lat: 29.7, z: 290},
  {t: 30.4, ...LUX},
  {t: 32.2, ...LUX, z: 1650},
  {t: 33.5, ...ASW},
  {t: 36.6, ...ASW, z: 330},
  {t: 37.8, lon: 31.7, lat: 27.0, z: 210},
  {t: 38.7, lon: 31.7, lat: 27.0, z: 220},
  {t: 39.8, ...DELTA},
  {t: 43.5, ...DELTA, z: 460},
  {t: 44.6, ...CAIRO},
  {t: 47.9, ...CAIRO, z: 1250},
  {t: 49.5, ...WIDE},
  {t: 54.6, ...WIDE, z: 98},
  {t: 56.2, ...WIDE, z: 98},
];
const cam = makeCam(KEYS, P);

const Badge: React.FC<{children: React.ReactNode; s: number; bgc?: string}> = ({children, s, bgc = '#fff7e6'}) => (
  <div style={{transform: `scale(${s})`, background: bgc, border: `6px solid ${INK}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const People: React.FC<{w?: number; c1?: string; c2?: string}> = ({w = 70, c1 = '#2f7dff', c2 = '#ff8a3d'}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <circle cx={20} cy={18} r={9} fill={c1} stroke={INK} strokeWidth={3} /><path d="M6,52 Q20,26 34,52 Z" fill={c1} stroke={INK} strokeWidth={3} />
    <circle cx={40} cy={18} r={9} fill={c2} stroke={INK} strokeWidth={3} /><path d="M26,52 Q40,26 54,52 Z" fill={c2} stroke={INK} strokeWidth={3} />
  </svg>
);

const LandIcon: React.FC<{w?: number}> = ({w = 64}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <rect x={6} y={6} width={48} height={48} fill="#e8c77d" stroke={INK} strokeWidth={4} />
    <path d="M30,6 C26,20 34,34 28,54" stroke={GREEN} strokeWidth={8} fill="none" />
    <path d="M30,6 C26,20 34,34 28,54" stroke="#1d6b3c" strokeWidth={2.5} fill="none" />
  </svg>
);

const Sun: React.FC<{w?: number; t: number}> = ({w = 70, t}) => (
  <svg width={w} height={w} viewBox="0 0 60 60" style={{transform: `rotate(${t * 40}deg)`}}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={28} y={2} width={4} height={12} rx={2} fill="#ffb000" stroke={INK} strokeWidth={1.5} transform={`rotate(${i * 45} 30 30)`} />)}
    <circle cx={30} cy={30} r={14} fill="#ffd23f" stroke={INK} strokeWidth={4} />
  </svg>
);

const Wave: React.FC<{w?: number; t: number}> = ({w = 80, t}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 80 48">
    {[0, 1].map((r) => (
      <path key={r} d={`M2,${18 + r * 16} q10,-10 19,0 t19,0 t19,0 t19,0`} fill="none" stroke={WATER} strokeWidth={7} strokeLinecap="round" transform={`translate(${Math.sin(t * 5 + r) * 3},0)`} />
    ))}
  </svg>
);

const Gift: React.FC<{w?: number}> = ({w = 80}) => (
  <svg width={w} height={w} viewBox="0 0 60 60">
    <rect x={8} y={24} width={44} height={30} fill="#e0322a" stroke={INK} strokeWidth={4} />
    <rect x={4} y={16} width={52} height={10} fill="#ff5a4f" stroke={INK} strokeWidth={4} />
    <rect x={26} y={16} width={8} height={38} fill="#ffd23f" stroke={INK} strokeWidth={3} />
    <path d="M30,16 C20,2 10,10 22,16 M30,16 C40,2 50,10 38,16" fill="none" stroke={INK} strokeWidth={4} />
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
  const topBadge = (key: string, s: number, node: React.ReactNode, top = 250) =>
    s > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <Badge s={s}>{node}</Badge>
      </div>
    ) : null;

  // style mix: satellite (hook, space, today, outro) vs old paper (size, flood, Kemet, Herodotus)
  const paper = Math.min(ramp(t, 7.9, 8.7), 1 - ramp(t, 28.4, 29.2));
  const sat = 1 - paper;
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  // satellite states
  const noNile = win(t, 48.4, 48.5, 49.75, 50.0); // outro "No Nile": the green line switches off for a moment
  const stripGlow = (1 - ramp(t, 28.6, 29.4)) * (t < 30 ? 1 : 0) + ramp(t, 38.8, 39.6) * (1 - ramp(t, 43.7, 44.4)) + ramp(t, 48.3, 48.4) * (1 - noNile);
  const stripHook = t < 8.6 ? 1 : 0;
  const dimRest = Math.max(t < 8.6 ? 1 : 0, ramp(t, 48.3, 48.8)) * (1 - 0.5 * noNile);
  const lake = win(t, 33.0, 33.6, 36.5, 37.1);
  const nileSat = win(t, 36.9, 37.3, 38.6, 39.0) + win(t, 32.6, 33.2, 36.5, 37.0) * 0.6;

  // paper states
  const egyGlow = win(t, 8.8, 9.2, 10.9, 11.3);
  const nilePaper = Math.min(ramp(t, 11.3, 12.0) * (1 - ramp(t, 12.4, 12.8)) + ramp(t, 14.3, 14.9), 1);
  const nileDraw = t < 14 ? ramp(t, 11.3, 12.0) : ramp(t, 14.3, 14.9);
  const sandy = win(t, 12.9, 13.4, 14.2, 14.6);
  const flood = win(t, 15.6, 16.3, 17.7, 18.4);
  const mud = ramp(t, 18.0, 19.6) * (1 - ramp(t, 28.0, 28.6));
  const delta = Math.max(nilePaper, mud);

  const cap = (captions as any[]).find((k) => t >= k.s - 0.06 && t < k.e + 0.05);
  const CT = G.CITIES as Record<string, number[]>;

  const satTint = <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.14} />;

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="dunes" patternUnits="userSpaceOnUse" width={60 / c.z} height={34 / c.z}>
            <path d={`M0,${24 / c.z} q${15 / c.z},${-14 / c.z} ${30 / c.z},0 t${30 / c.z},0`} fill="none" stroke="#b8893f" strokeWidth={3.5 / c.z} />
          </pattern>
        </defs>

        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          {satTint}
          {/* the empty 96%: dimmed */}
          {dimRest > 0 && G.REST && <path d={G.REST} fill="#0a0604" fillOpacity={0.5 * dimRest} />}
          {['LBY', 'SDN', 'ISR', 'PSX', 'JOR', 'SAU'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
          {G.EGY && <path d={G.EGY} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
          {/* the inhabited 4%: neon green */}
          {stripGlow > 0 && (
            <g opacity={Math.min(1, stripGlow)}>
              <path d={G.STRIP} fill={GREEN} fillOpacity={0.28 + 0.1 * pulse * stripHook} />
              <path d={G.STRIP} fill="none" stroke={GREEN} strokeWidth={c.z < 200 ? 16 : 12} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
              <path d={G.STRIP} fill="none" stroke={GREEN_LT} strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          )}
          {/* Lake Nasser + the Nile in blue (Aswan scene, people scene) */}
          {lake > 0 && (
            <g opacity={lake}>
              <path d={G.NASSER} fill={WATER} fillOpacity={0.35} />
              <path d={G.NASSER} fill="none" stroke="#7cc4ff" strokeWidth={12} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.NASSER} fill="none" stroke="#e6f4ff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {nileSat > 0 && (
            <g opacity={Math.min(1, nileSat)}>
              {['NILE', 'ROSETTA', 'DAMIETTA'].map((k) => <path key={k} d={G[k]} fill="none" stroke="#7cc4ff" strokeWidth={14} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" filter="url(#neon)" />)}
              {['NILE', 'ROSETTA', 'DAMIETTA'].map((k) => <path key={k + 'c'} d={G[k]} fill="none" stroke="#e6f4ff" strokeWidth={3} vectorEffect="non-scaling-stroke" />)}
            </g>
          )}
        </g>

        {/* old paper map */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {['LBY', 'SDN', 'ISR', 'PSX', 'JOR', 'SAU', 'TCD', 'CYP', 'GRC', 'TUR', 'LBN', 'SYR', 'ERI', 'SSD', 'IRQ'].map((k) => (G[k] ? <path key={k} d={G[k]} fill="#e3d2ad" stroke="#8a6f4d" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null))}
          {G.EGY && <path d={G.EGY} fill="#efdcae" stroke="#5c4630" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
          {/* sand: without the Nile */}
          {sandy > 0 && G.EGY && (
            <g opacity={sandy}>
              <path d={G.EGY} fill="#e8b960" />
              <path d={G.EGY} fill="url(#dunes)" />
            </g>
          )}
          {/* the size outline */}
          {egyGlow > 0 && G.EGY && (
            <g opacity={egyGlow}>
              <path d={G.EGY} fill="#c8302a" fillOpacity={0.18} />
              <path d={G.EGY} fill="none" stroke="#c8302a" strokeWidth={10 + 4 * pulse} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <path d={G.EGY} fill="none" stroke="#3a2414" strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          )}
          {/* flood water spreading over the valley */}
          {flood > 0 && <path d={G.STRIP} fill={WATER} fillOpacity={(0.55 + 0.15 * pulse) * flood} stroke="#1d5fc4" strokeWidth={2} strokeOpacity={flood} vectorEffect="non-scaling-stroke" />}
          {/* black mud = Kemet */}
          {mud > 0 && <path d={G.STRIP} fill={MUD} fillOpacity={0.92 * mud} stroke="#000" strokeWidth={1.5} strokeOpacity={mud} vectorEffect="non-scaling-stroke" />}
          {/* the Nile */}
          {nilePaper > 0 && ['NILE', 'ROSETTA', 'DAMIETTA'].map((k) => (
            <g key={k} opacity={nilePaper * (k === 'NILE' ? 1 : delta)}>
              <path d={G[k]} pathLength={1} fill="none" stroke="#123f7a" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${nileDraw} 1`} vectorEffect="non-scaling-stroke" />
              <path d={G[k]} pathLength={1} fill="none" stroke="#5aaeff" strokeWidth={4} strokeLinecap="round" strokeDasharray={`${nileDraw} 1`} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </g>
      </svg>

      {/* paper grain + vignettes */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK ===== */}
      {t < 5.0 && topBadge('b95', pop(-0.4, 4.6), <><People w={66} /><span>95% OF PEOPLE</span></>, 200)}
      {t < 5.0 && topBadge('b4', pop(3.15, 4.6), <><LandIcon w={60} /><span>ONLY 4% OF THE LAND</span></>, 320)}
      {t < 5.2 && at(29.0, 26.3, <div style={{opacity: 1 - ramp(t, 4.4, 4.9), transform: `scale(${interpolate(t, [0, 4.8], [1.06, 0.95])})`}}><Label text="EGYPT" size={92} serif={false} spacing={6} stroke="#3a2414" /></div>, 'egy')}
      {t < 5.2 && at(32.0, 27.3, <div style={{opacity: 1 - ramp(t, 4.4, 4.9), transform: `rotate(-62deg)`}}><Label text="NILE" size={44} color={GREEN_LT} serif={false} spacing={6} stroke="#0b3d1f" /></div>, 'nl0', 'translate(-50%,-50%)')}
      {t > 4.9 && t < 8.0 && at(31.3, 27.2, <div style={{transform: `scale(${pop(5.95, 7.6)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={240} color="#ffd23f" /></div>, 'q', 'translate(-120%,-60%)')}
      {t > 5.8 && t < 8.0 && at(32.3, 28.3, <div style={{opacity: win(t, 6.6, 6.9, 7.6, 7.95)}}><Label text="THIN GREEN LINE" size={40} color={GREEN_LT} serif={false} spacing={2} stroke="#0b3d1f" /></div>, 'tg')}

      {/* ===== SIZE ===== */}
      {t > 9.2 && t < 11.2 && topBadge('size', pop(9.4, 10.9), <><svg width={60} height={60} viewBox="0 0 60 60"><rect x={6} y={6} width={48} height={48} fill="#c8302a" fillOpacity={0.3} stroke={INK} strokeWidth={4} /></svg><span>≈ 1,000,000 KM²</span></>)}
      {t > 8.9 && t < 11.2 && at(29.2, 26.4, <div style={{opacity: win(t, 9.0, 9.4, 10.8, 11.15)}}><Label text="EGYPT" size={84} color="#fff8ea" stroke="#3a2414" spacing={6} /></div>, 'egy2')}
      {t > 11.5 && t < 13.0 && at(32.1, 27.6, <div style={{opacity: win(t, 11.6, 11.9, 12.4, 12.8)}}><Label text="NILE" size={56} color="#d8ecff" stroke="#123f7a" spacing={5} /></div>, 'nl1', 'translate(0%,-50%)')}
      {t > 12.4 && t < 13.3 && at(31.6, 27.5, <div style={{transform: `scale(${pop(12.5, 12.95)})`}}><svg width={180} height={180} viewBox="0 0 100 100"><path d="M18,18 L82,82 M82,18 L18,82" stroke="#fff" strokeWidth={22} strokeLinecap="round" /><path d="M18,18 L82,82 M82,18 L18,82" stroke="#c8302a" strokeWidth={13} strokeLinecap="round" /></svg></div>, 'x')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="SAND" p={win(t, 13.35, 13.8, 14.1, 14.5)} color="#8a5a12" size={180} rot={-6} />
      </div>

      {/* ===== FLOOD ===== */}
      {t > 14.6 && t < 17.6 && topBadge('summer', pop(16.6, 17.3), <><Sun w={62} t={t} /><span>EVERY SUMMER</span><Wave w={80} t={t} /></>)}
      {t > 15.0 && t < 20.6 && at(31.2, 25.9, <div style={{opacity: win(t, 15.1, 15.5, 20.2, 20.6)}}><Label text="NILE VALLEY" size={46} color="#fff8ea" stroke="#3a2414" spacing={3} /></div>, 'nv')}
      {t > 19.6 && t < 20.7 && topBadge('mud', pop(19.8, 20.4), <><svg width={60} height={60} viewBox="0 0 60 60"><ellipse cx={30} cy={38} rx={24} ry={14} fill={MUD} stroke={INK} strokeWidth={4} /><ellipse cx={22} cy={34} rx={6} ry={3} fill="#5a4535" /></svg><span>BLACK MUD</span></>)}

      {/* ===== KEMET ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="KEMET" p={win(t, 22.95, 23.4, 24.3, 24.65)} color="#1b120c" size={190} rot={-4} />
      </div>
      {t > 23.5 && t < 24.7 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(23.7, 24.3)} bgc="#1b120c"><span style={{color: '#ffe08a'}}>= THE BLACK LAND</span></Badge>
        </div>
      )}
      {charAt(230, 1130, 'pharaoh', 20.8, 24.4, {talking: t > 21.9 && t < 23.2, mood: 'happy', seed: 1, size: 260})}

      {/* ===== HERODOTUS ===== */}
      {charAt(840, 1140, 'greek', 24.8, 28.1, {talking: t > 26.1 && t < 27.8, mood: 'happy', flip: true, seed: 2, size: 260})}
      {t > 24.9 && t < 28.2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: win(t, 25.0, 25.4, 27.8, 28.15), background: '#fff8ea', border: `5px solid #3a2414`, borderRadius: 18, padding: '8px 22px', fontFamily: 'Playfair Display', fontWeight: 900, fontSize: 44, color: '#3a2414'}}>HERODOTUS · c. 450 BC</div>
        </div>
      )}
      {t > 26.7 && t < 28.2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(26.9, 27.9)}><Gift w={70} /><span>“GIFT OF THE NILE”</span></Badge>
        </div>
      )}
      {t > 25.3 && t < 28.2 && at(31.1, 30.9, <div style={{opacity: win(t, 25.4, 25.8, 27.8, 28.15)}}><Label text="DELTA" size={52} color="#fff8ea" stroke="#3a2414" spacing={5} /></div>, 'dl', 'translate(-50%,-160%)')}

      {/* ===== FROM SPACE: Luxor ===== */}
      {t > 29.2 && t < 32.4 && (
        <>
          {at(CT.LUXOR[0], CT.LUXOR[1], <div style={{opacity: win(t, 29.4, 29.8, 32.0, 32.35), display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 20, height: 20, borderRadius: 10, background: '#fff', border: `4px solid ${INK}`}} /><Label text="LUXOR" size={40} serif={false} spacing={2} /></div>, 'lx', 'translate(-12px,-50%)')}
          {at(32.69, 25.76, <div style={{transform: `scale(${pop(29.6, 32.0)}) rotate(-45deg)`}}><Label text="FIELDS" size={54} color={GREEN_LT} serif={false} spacing={3} stroke="#0b3d1f" /></div>, 'fd')}
          {at(32.36, 25.8, <div style={{transform: `scale(${pop(30.4, 32.0)})`}}><Label text="SAND" size={58} color="#ffe2a8" serif={false} spacing={4} stroke="#5a3a10" /></div>, 'sw')}
          {at(32.9, 25.62, <div style={{transform: `scale(${pop(30.85, 32.0)})`}}><Label text="SAND" size={58} color="#ffe2a8" serif={false} spacing={4} stroke="#5a3a10" /></div>, 'se')}
          {t > 31.2 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
              <Badge s={pop(31.3, 32.0)}><svg width={60} height={60} viewBox="0 0 60 60"><circle cx={30} cy={30} r={22} fill="#ffd23f" stroke={INK} strokeWidth={4} /><rect x={27} y={14} width={6} height={20} fill={INK} /><circle cx={30} cy={42} r={4} fill={INK} /></svg><span>THE MUD STOPS HERE</span></Badge>
            </div>
          )}
        </>
      )}

      {/* ===== ASWAN 1970 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1970" p={win(t, 33.2, 33.7, 36.2, 36.6)} color="#3a2414" size={190} />
      </div>
      {t > 33.5 && t < 36.9 && at(32.88, 23.97, <div style={{transform: `scale(${pop(34.2, 36.5)})`}}><svg width={150} height={44} viewBox="0 0 150 44"><rect x={4} y={8} width={142} height={28} rx={6} fill="#e9e4da" stroke={INK} strokeWidth={6} /><path d="M20,22 L130,22" stroke="#9a9488" strokeWidth={4} strokeDasharray="10 8" /></svg></div>, 'dam')}
      {t > 33.5 && t < 36.9 && at(32.95, 24.05, <div style={{opacity: win(t, 34.2, 34.6, 36.4, 36.8)}}><Label text="ASWAN HIGH DAM" size={44} serif={false} spacing={2} stroke="#1b1b1f" /></div>, 'damL', 'translate(-50%,-160%)')}
      {t > 33.5 && t < 36.9 && at(32.85, 23.3, <div style={{opacity: win(t, 34.0, 34.5, 36.4, 36.8)}}><Label text="LAKE NASSER" size={42} color="#d8ecff" serif={false} spacing={3} stroke="#0d2a5a" /></div>, 'lnL')}
      {t > 35.3 && t < 36.9 && at(32.75, 25.0, <div style={{transform: `scale(${pop(35.45, 36.5)})`, position: 'relative'}}><Wave w={130} t={t} /><svg width={130} height={78} viewBox="0 0 130 78" style={{position: 'absolute', left: 0, top: 0}}><path d="M12,8 L118,70" stroke="#c8302a" strokeWidth={11} strokeLinecap="round" /></svg></div>, 'noflood')}

      {/* ===== PEOPLE STAYED ===== */}
      {t > 37.0 && t < 38.9 && [[31.3, 29.8, 37.3], [31.05, 29.0, 37.45], [30.75, 28.1, 37.6], [31.12, 27.2, 37.75], [31.8, 26.55, 37.9], [32.3, 26.05, 38.05]].map(([lon, lat, st], i) =>
        at(lon, lat, <div style={{transform: `scale(${pop(st, 38.6)})`}}><People w={92} c1={i % 2 ? '#2f7dff' : '#e0322a'} c2={i % 2 ? '#ff8a3d' : '#ffd23f'} /></div>, 'pp' + i, i % 2 ? 'translate(10%,-50%)' : 'translate(-110%,-50%)'))}

      {/* ===== DELTA: 100 million ===== */}
      {t > 40.0 && t < 43.7 && topBadge('100m', pop(40.3, 43.4), <><People w={66} /><span>100,000,000+</span></>)}
      {t > 39.6 && t < 43.7 && (
        <>
          {at(CT.CAIRO[0], CT.CAIRO[1], <div style={{opacity: win(t, 40.9, 41.2, 43.3, 43.65), display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 22, height: 22, borderRadius: 11, background: '#fff', border: `4px solid ${INK}`}} /><Label text="CAIRO" size={44} serif={false} spacing={2} /></div>, 'cai', 'translate(-13px,-50%)')}
          {at(CT.ALEXANDRIA[0], CT.ALEXANDRIA[1], <div style={{opacity: win(t, 41.3, 41.6, 43.3, 43.65), display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 20, height: 20, borderRadius: 10, background: '#fff', border: `4px solid ${INK}`}} /><Label text="ALEXANDRIA" size={36} serif={false} spacing={2} /></div>, 'alx', 'translate(-12px,60%)')}
          {at(31.6, 30.95, <div style={{opacity: win(t, 42.6, 42.9, 43.3, 43.65)}}><Label text="NILE DELTA" size={50} color={GREEN_LT} serif={false} spacing={3} stroke="#0b3d1f" /></div>, 'ndl')}
        </>
      )}

      {/* ===== CAIRO: 1,500 per km² ===== */}
      {t > 44.7 && t < 48.1 && (() => {
        const n = Math.round(1500 * ramp(t, 45.3, 46.9, Easing.out(Easing.quad)));
        const dots = Math.round(150 * ramp(t, 45.3, 46.9, Easing.out(Easing.quad)));
        const s = pop(44.9, 47.8);
        return (
          <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: `scale(${s})`, background: '#fff7e6', border: `6px solid ${INK}`, borderRadius: 26, padding: '16px 26px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 22}}>
              <svg width={170} height={170} viewBox="0 0 150 150">
                <rect x={3} y={3} width={144} height={144} fill="#fff" stroke={INK} strokeWidth={5} />
                {Array.from({length: dots}).map((_, i) => <circle key={i} cx={10 + (i % 15) * 9 + ((i * 7) % 3)} cy={12 + Math.floor(i / 15) * 13.5 + ((i * 5) % 4)} r={3.4} fill={i % 3 === 0 ? '#e0322a' : i % 3 === 1 ? '#2f7dff' : '#ff8a3d'} />)}
              </svg>
              <div style={{fontFamily: 'Montserrat', fontWeight: 900, color: INK, lineHeight: 1.05}}>
                <div style={{fontSize: 74, minWidth: 260}}>{n.toLocaleString('en-US')}{n >= 1500 ? '+' : ''}</div>
                <div style={{fontSize: 40}}>PEOPLE / KM²</div>
              </div>
            </div>
          </div>
        );
      })()}
      {t > 44.4 && t < 48.1 && at(CT.CAIRO[0], CT.CAIRO[1], <div style={{opacity: win(t, 44.6, 44.9, 47.8, 48.1), display: 'flex', alignItems: 'center', gap: 10}}><svg width={70} height={70} viewBox="0 0 70 70"><circle cx={35} cy={35} r={16 + 12 * pulse} fill="none" stroke={GREEN} strokeWidth={5} /><circle cx={35} cy={35} r={10} fill="#fff" stroke={INK} strokeWidth={4} /></svg><Label text="CAIRO" size={50} serif={false} spacing={2} /></div>, 'cai2', 'translate(-35px,-50%)')}

      {/* ===== OUTRO ===== */}
      {t > 48.3 && t < 50.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 30}}>
          <Badge s={pop(48.45, 49.9)} bgc="#1b1b1f"><span style={{color: '#fff'}}>NO NILE</span></Badge>
          <Badge s={pop(49.1, 49.9)} bgc="#c8302a"><span style={{color: '#fff'}}>NO EGYPT</span></Badge>
        </div>
      )}
      {t > 50.2 && topBadge('o95', pop(50.45), <><People w={66} /><span>95% OF PEOPLE</span></>, 200)}
      {t > 53.4 && topBadge('o4', pop(53.65), <><LandIcon w={60} /><span>ONLY 4% OF THE LAND</span></>, 320)}
      {t > 50.0 && at(29.0, 26.3, <div style={{opacity: ramp(t, 50.1, 50.6)}}><Label text="EGYPT" size={92} serif={false} spacing={6} stroke="#3a2414" /></div>, 'egy3')}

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
