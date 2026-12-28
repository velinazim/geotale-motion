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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, Captions} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const RED = '#ff3b2f';
const BLUE = '#2f6fff';

// zones by UTC offset; 4 colours so neighbours never share one
const ZONES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const NEON = ['#ffd23f', '#7dff6a', '#5ee7ff', '#ff4fd8'];
const PAST = ['#ecc98f', '#c4d9a0', '#a9cde3', '#e7b2c6'];
const col = (z: number) => NEON[z % 4];
const pcol = (z: number) => PAST[z % 4];
// where each zone's number sits (lon, lat), hand-placed so they don't touch
const ZPOS: Record<number, number[]> = {
  2: [22.0, 57.6], 3: [39.0, 62.0], 4: [49.0, 50.6], 5: [69.0, 63.5], 6: [74.5, 55.3], 7: [95.0, 64.0],
  8: [107.5, 57.0], 9: [124.5, 62.5], 10: [135.5, 53.0], 11: [150.0, 66.0], 12: [168.0, 63.0],
};

const SPECS: Record<string, CharSpec> = {
  worker: {skin: '#f0c9a4', coat: '#3a5a8c', trim: '#ffffff', hat: 'none', hatColor: '#000', hair: '#5a3b26', prop: 'none'},
  worker2: {skin: '#e8bf98', coat: '#b4472f', trim: '#ffe9c4', hat: 'wide', hatColor: '#6b4a2b', hatBand: '#2a1f17', hair: '#2e2118', prop: 'none'},
  official: {skin: '#f1cba6', coat: '#23262e', trim: '#ffffff', hat: 'none', hatColor: '#000', hair: '#6b5544', prop: 'scroll'},
};

const MOS = G.PTS.MOSCOW as number[];
const KAM = G.PTS.KAMCHATKA as number[];
const KAL = G.PTS.KALININGRAD as number[];
const BER = G.PTS.BERING as number[];

// framings
const HOOK = {lon: 106, lat: 60.5, z: 9.6}; // all of Russia, 11 zones (settled hook = loop frame)
const WIDTH = {lon: 105, lat: 59, z: 9.9};
const CLK = {lon: 99, lat: 57, z: 10.4};
const WORLD = {lon: 5, lat: 2, z: 4.6};
const FRA = {lon: 2.6, lat: 46.6, z: 30};

const KEYS: Key[] = [
  {t: 0, ...HOOK, lat: 61.5, z: HOOK.z * 1.6},
  {t: 0.7, ...HOOK},
  {t: 6.3, ...HOOK, z: 10.7},
  {t: 7.0, ...WIDTH},
  {t: 11.7, ...WIDTH, z: 10.1},
  {t: 12.3, ...CLK},
  {t: 16.4, ...CLK, z: 10.9},
  {t: 17.0, ...HOOK},
  {t: 23.2, ...HOOK, z: 10.6},
  {t: 24.4, ...WORLD},
  {t: 32.3, ...WORLD, z: 4.85},
  {t: 33.0, ...FRA},
  {t: 34.6, ...FRA, z: 33},
  {t: 36.6, ...HOOK},
  {t: 50, ...HOOK},
];
const cam = makeCam(KEYS, P);

const Clock: React.FC<{h: number; w?: number; ring?: string; night?: boolean}> = ({h, w = 170, ring = '#ffd23f', night = false}) => {
  const ha = ((h % 12) / 12) * 360, ma = ((h % 1) * 360);
  return (
    <svg width={w} height={w} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={45} fill={night ? '#1c2440' : '#fffdf5'} stroke={INK} strokeWidth={6} />
      <circle cx={50} cy={50} r={45} fill="none" stroke={ring} strokeWidth={3} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={50 + Math.sin(a) * 34} y1={50 - Math.cos(a) * 34} x2={50 + Math.sin(a) * 40} y2={50 - Math.cos(a) * 40} stroke={night ? '#fff' : INK} strokeWidth={i % 3 === 0 ? 4 : 2} />;
      })}
      <line x1={50} y1={50} x2={50 + Math.sin((ha * Math.PI) / 180) * 22} y2={50 - Math.cos((ha * Math.PI) / 180) * 22} stroke={night ? '#fff' : INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={50} y1={50} x2={50 + Math.sin((ma * Math.PI) / 180) * 32} y2={50 - Math.cos((ma * Math.PI) / 180) * 32} stroke={night ? '#ffd23f' : RED} strokeWidth={4} strokeLinecap="round" />
      <circle cx={50} cy={50} r={4} fill={INK} />
    </svg>
  );
};
const RusFlag: React.FC<{w?: number}> = ({w = 100}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={90} height={20} fill="#fff" />
    <rect y={20} width={90} height={20} fill="#0039a6" />
    <rect y={40} width={90} height={20} fill="#d52b1e" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const FraFlag: React.FC<{w?: number}> = ({w = 100}) => (
  <svg width={w} height={w * (2 / 3)} viewBox="0 0 90 60">
    <rect width={30} height={60} fill="#0055a4" />
    <rect x={30} width={30} height={60} fill="#fff" />
    <rect x={60} width={30} height={60} fill="#ef4135" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={4} />
  </svg>
);
const Scissors: React.FC<{w?: number; snip: number}> = ({w = 150, snip}) => {
  const a = 14 * Math.abs(Math.sin(snip));
  return (
    <svg width={w} height={w} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
      <g transform={`rotate(${-a} 50 50)`}>
        <path d="M50,50 L94,30" stroke="#d9dde3" strokeWidth={8} strokeLinecap="round" />
        <path d="M50,50 L94,30" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <circle cx={26} cy={64} r={14} fill="none" stroke={RED} strokeWidth={8} />
        <path d="M50,50 L34,58" stroke={RED} strokeWidth={8} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${a} 50 50)`}>
        <path d="M50,50 L94,70" stroke="#d9dde3" strokeWidth={8} strokeLinecap="round" />
        <path d="M50,50 L94,70" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <circle cx={26} cy={36} r={14} fill="none" stroke={RED} strokeWidth={8} />
        <path d="M50,50 L34,42" stroke={RED} strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
};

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
  type LO = {size?: number; color?: string; stroke?: string; serif?: boolean; spacing?: number};
  const tag = (lon: number, lat: number, text: string, a: number, b: number, o: LO = {}) =>
    t > a && t < b + 0.5 ? at(lon, lat, <div style={{opacity: win(t, a, a + 0.3, b, b + 0.4), transform: `scale(${0.6 + 0.4 * Math.min(1, pop(a, 999, 12))})`}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div>, text + a) : null;
  const screenTag = (x: number, y: number, text: string, a: number, b: number, o: LO = {}) =>
    t > a && t < b + 0.5 ? <div key={'sx' + text + a} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * Math.min(1, pop(a, 999, 12))})`, opacity: win(t, a, a + 0.3, b, b + 0.4)}}><Label text={text} size={o.size ?? 56} color={o.color ?? '#fff'} stroke={o.stroke ?? '#111'} serif={o.serif ?? false} spacing={o.spacing ?? 2} /></div> : null;
  const charAt = (lon: number, lat: number, spec: string, start: number, end: number, o: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const p = S(lon, lat), size = o.size ?? 200;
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

  // looks: satellite (0-16.7, 35.9-end) / paper (16.7-35.9)
  const paper = Math.min(ramp(t, 16.5, 17.1), 1 - ramp(t, 35.2, 36.0));
  const sat = 1 - paper;
  const pulse = Math.max(0, Math.sin(t * 9)) * 5;
  const shake = (t < 0.4 ? Math.sin(t * 80) * 7 : 0) + (t > 36.15 && t < 36.5 ? Math.sin(t * 80) * 5 : 0);

  // zone glow on the satellite: all 11 (hook + loop), dim during the ruler, only +3/+12 for the clocks
  const allGlow = t < 6.6 ? 1 : t < 12 ? 0.35 : t > 35.8 ? ramp(t, 35.8, 36.5) : 0;
  const clockGlow = win(t, 12.0, 12.5, 16.3, 16.8);
  const zGlow = (z: number) => Math.max(allGlow, (z === 3 || z === 12) ? clockGlow : 0);
  const count = (z: number) => ramp(t, 0.12 + (z - 2) * 0.17, 0.3 + (z - 2) * 0.17); // numbers pop west -> east
  const numsOn = t < 6.6 ? 1 - ramp(t, 6.1, 6.5) : 0;

  // 2010 merge / 2014 split (paper)
  const merged = Math.min(ramp(t, 18.7, 19.3), 1 - ramp(t, 22.2, 22.7));
  const flashCut = win(t, 18.6, 18.8, 19.2, 19.5) + win(t, 22.2, 22.35, 22.7, 23.0);
  const fillOf = (z: number) => {
    if (merged > 0 && (z === 4 || z === 12)) return z === 4 ? pcol(3) : pcol(11);
    return pcol(z);
  };
  const worldOn = ramp(t, 23.6, 24.4); // world paper map
  const russiaDim = 1 - 0.45 * Math.min(worldOn, 1 - ramp(t, 34.6, 35.4));

  // hook badge
  const s0 = spring({frame: frame + 0.38 * fps, fps, config: {damping: 9, mass: 0.6}});
  const badge = Math.max(0, Math.min(1.08, s0)) * (1 - ramp(t, 3.7, 4.0, Easing.in(Easing.cubic)));

  // ruler Kaliningrad -> Bering Strait
  const rul = ramp(t, 7.1, 8.4, Easing.inOut(Easing.quad)) * (1 - ramp(t, 11.5, 11.9));
  const A = S(KAL[0], KAL[1]), B = S(BER[0], BER[1]);
  const Rx = A.x + (B.x - A.x) * ramp(t, 7.1, 8.4, Easing.inOut(Easing.quad)), Ry = A.y + (B.y - A.y) * ramp(t, 7.1, 8.4, Easing.inOut(Easing.quad));

  // clocks
  const mosClock = pop(12.3, 16.3, 10), kamClock = pop(13.95, 16.3, 10);
  const mosH = 9 + 0.0 * t, kamH = 18;
  const arcP = ramp(t, 14.4, 15.2, Easing.out(Easing.cubic)) * (1 - ramp(t, 16.2, 16.5));

  // France
  const fraGlow = win(t, 25.3, 25.8, 34.6, 35.1);
  const pinT = (i: number) => 27.3 + i * 0.22;

  const Pin: React.FC<{p: number; hi?: number}> = ({p, hi = 0}) => (
    <div style={{width: 26, height: 26, borderRadius: 13, background: BLUE, border: '5px solid #fff', boxShadow: `0 0 ${16 + hi * 20}px #5ee7ff`, transform: `scale(${p * (1 + hi * 0.5)})`}} />
  );

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${Math.abs(shake) * 0.6}px)`}}>
        <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 / c.z} /></filter>
            <linearGradient id="topfade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={(bg as any).bg} stopOpacity={1} />
              <stop offset="1" stopColor={(bg as any).bg} stopOpacity={0} />
            </linearGradient>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width={14 / c.z} height={14 / c.z} patternTransform="rotate(45)">
              <rect width={5 / c.z} height={14 / c.z} fill={RED} fillOpacity={0.55} />
            </pattern>
          </defs>

          {/* satellite */}
          <g opacity={sat}>
            {Object.keys(s2).map((k) => {
              const m = (s2 as any)[k];
              const dx = k === 'east' ? 360 * P.C : 0; // the part east of 180 deg sits after Chukotka
              return <image key={k} href={staticFile('s2_' + k + '.jpg')} x={m.x + dx} y={m.y} width={m.w} height={m.h} preserveAspectRatio="none" />;
            })}
            <rect x={-400} y={Y(86)} width={800} height={4} fill="url(#topfade)" />
            <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.22} />
            <path d={G.OTHER} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            {ZONES.map((z) => {
              const g = zGlow(z);
              return (
                <g key={'zs' + z}>
                  <path d={G['Z' + z]} fill={col(z)} fillOpacity={0.3 * g} />
                  <path d={G['Z' + z]} fill="none" stroke="#fff" strokeOpacity={0.35 + 0.3 * g} strokeWidth={1.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </g>
              );
            })}
            {ZONES.map((z) => {
              const g = zGlow(z);
              return g > 0.01 ? <path key={'zn' + z} d={G['Z' + z]} fill="none" stroke={col(z)} strokeWidth={7 + pulse} strokeOpacity={0.55 * g} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" /> : null;
            })}
            <path d={G.RUS} fill="none" stroke="#fff" strokeWidth={2.4} strokeOpacity={0.9} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>

          {/* paper */}
          <g opacity={paper}>
            <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
            <path d={G.OTHER} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <g opacity={russiaDim}>
              {ZONES.map((z) => (
                <path key={'zp' + z} d={G['Z' + z]} fill={fillOf(z)} stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              ))}
              {[4, 12].map((z) => (flashCut > 0 ? <path key={'cut' + z} d={G['Z' + z]} fill="url(#hatch)" opacity={Math.min(1, flashCut)} /> : null))}
              {[4, 12].map((z) => (flashCut > 0 ? <path key={'cutn' + z} d={G['Z' + z]} fill="none" stroke={RED} strokeWidth={5} opacity={Math.min(1, flashCut)} vectorEffect="non-scaling-stroke" /> : null))}
              <path d={G.RUS} fill="none" stroke={INK} strokeWidth={3.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
            {fraGlow > 0 && (
              <g opacity={fraGlow}>
                <path d={G.FRA} fill={BLUE} fillOpacity={0.55} />
                <path d={G.FRA} fill="none" stroke="#5ee7ff" strokeWidth={8 + pulse} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
                <path d={G.FRA} fill="none" stroke="#0b2a6a" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
          </g>
        </svg>
      </div>

      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK + LOOP: 11 zones counted west -> east ===== */}
      {numsOn > 0.01 && ZONES.map((z) => {
        const p = count(z);
        if (p <= 0.01) return null;
        const q = ZPOS[z];
        const k = Math.min(1, pop(0.12 + (z - 2) * 0.17, 999, 10)) * numsOn;
        return at(q[0], q[1], (
          <div style={{transform: `scale(${Math.max(0, k)})`}}>
            <Label text={String(z - 1)} size={58} color={col(z)} stroke="#111" serif={false} spacing={0} />
          </div>
        ), 'num' + z);
      })}
      {badge > 0.001 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 215, display: 'flex', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
          <div style={{transform: `scale(${badge}) rotate(-3deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(10,14,22,0.86)', border: '6px solid #5ee7ff', borderRadius: 30, padding: '12px 40px 16px', boxShadow: '0 0 40px #5ee7ff'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 20}}><RusFlag w={90} /><Label text="RUSSIA" size={70} serif={false} spacing={4} stroke="#111" /></div>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <Clock h={10.2 + t * 2} w={120} />
              <Label text="11" size={170} color="#ffd23f" serif={false} spacing={0} stroke="#111" />
            </div>
            <Label text="TIME ZONES" size={62} color="#fff" serif={false} spacing={3} stroke="#111" />
          </div>
        </div>
      )}
      {/* "but one country has even more" */}
      {t > 2.0 && t < 4.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 632, display: 'flex', justifyContent: 'center', opacity: win(t, 2.05, 2.25, 3.75, 4.0)}}>
          <Label text="...BUT NOT THE MOST?" size={58} color="#ffd23f" stroke="#111" serif={false} spacing={1} />
        </div>
      )}
      {/* So how wide is Russia, and who beats it? */}
      {t > 4.1 && t < 6.6 && <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', transform: `scale(${pop(4.15, 6.2)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>}

      {/* ===== WIDTH: 9,000 km ===== */}
      {rul > 0.001 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: rul}}>
          <line x1={A.x} y1={A.y} x2={Rx} y2={Ry} stroke="#111" strokeWidth={16} strokeLinecap="round" />
          <line x1={A.x} y1={A.y} x2={Rx} y2={Ry} stroke="#ffd23f" strokeWidth={8} strokeDasharray="22 12" strokeLinecap="round" />
          <circle cx={A.x} cy={A.y} r={14} fill="#ffd23f" stroke="#111" strokeWidth={5} />
          <circle cx={Rx} cy={Ry} r={14} fill="#ffd23f" stroke="#111" strokeWidth={5} />
        </svg>
      )}
      {t > 7.9 && t < 12.0 && (() => {
        const m = {x: (A.x + B.x) / 2, y: (A.y + B.y) / 2};
        return <div style={{position: 'absolute', left: m.x, top: m.y - 95, transform: `translate(-50%,-50%) scale(${pop(7.95, 11.5)}) rotate(-5deg)`}}><Label text="9,000 km" size={110} color="#ffd23f" serif={false} spacing={0} stroke="#111" /></div>;
      })()}
      {screenTag(Math.max(170, A.x + 110), A.y + 70, 'BALTIC SEA', 9.95, 11.5, {size: 46, color: '#d8fbff', stroke: '#0b3a4a', serif: true, spacing: 4})}
      {tag(160, 44.5, 'PACIFIC', 10.85, 11.5, {size: 54, color: '#d8fbff', stroke: '#0b3a4a', serif: true, spacing: 6})}

      {/* ===== CLOCKS: Moscow 9:00, Kamchatka 18:00 ===== */}
      {mosClock > 0.01 && (() => {
        const p = S(MOS[0], MOS[1]);
        return (
          <>
            <div style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%,-50%)'}}><div style={{width: 24, height: 24, borderRadius: 12, background: '#ff4fd8', border: '5px solid #fff', transform: `scale(${mosClock})`}} /></div>
            <div style={{position: 'absolute', left: Math.max(150, p.x), top: 690, transform: `translate(-50%,-50%) scale(${mosClock})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <Label text="MOSCOW" size={48} color="#fff" stroke="#111" serif={false} spacing={2} />
              <Clock h={mosH} w={170} ring="#ff4fd8" />
              <Label text="9:00" size={72} color="#ffd23f" stroke="#111" serif={false} spacing={0} />
            </div>
          </>
        );
      })()}
      {kamClock > 0.01 && (() => {
        const p = S(KAM[0], KAM[1]);
        return (
          <>
            <div style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%,-50%)'}}><div style={{width: 24, height: 24, borderRadius: 12, background: '#ff4fd8', border: '5px solid #fff', transform: `scale(${kamClock})`}} /></div>
            <div style={{position: 'absolute', left: Math.min(850, p.x), top: 690, transform: `translate(-50%,-50%) scale(${kamClock})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <Label text="KAMCHATKA" size={48} color="#fff" stroke="#111" serif={false} spacing={2} />
              <Clock h={kamH} w={170} ring="#ff4fd8" night />
              <Label text="18:00" size={72} color="#ffd23f" stroke="#111" serif={false} spacing={0} />
            </div>
          </>
        );
      })()}
      {arcP > 0.001 && (() => {
        const x0 = Math.max(150, S(MOS[0], MOS[1]).x) + 60, x1 = Math.min(850, S(KAM[0], KAM[1]).x) - 60;
        const pts = Array.from({length: 31}, (_, i) => {
          const u = (i / 30) * arcP;
          return `${x0 + (x1 - x0) * u},${520 - Math.sin(u * Math.PI) * 140}`;
        }).join(' ');
        return (
          <>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <polyline points={pts} fill="none" stroke="#111" strokeWidth={14} strokeLinecap="round" />
              <polyline points={pts} fill="none" stroke="#ffd23f" strokeWidth={7} strokeDasharray="20 12" strokeLinecap="round" />
            </svg>
            <div style={{position: 'absolute', left: (x0 + x1) / 2, top: 300, transform: `translate(-50%,-50%) scale(${pop(14.6, 16.2)})`}}>
              <Label text="+9 HOURS" size={84} color="#ffd23f" stroke="#111" serif={false} spacing={1} />
            </div>
          </>
        );
      })()}
      {charAt(MOS[0] + 3, 49.5, 'worker', 12.4, 16.2, {talking: t > 12.4 && t < 13.6, mood: 'happy', seed: 1, size: 150})}
      {charAt(KAM[0] - 9, 50.5, 'worker2', 14.0, 16.2, {mood: 'happy', flip: true, seed: 2, size: 150})}

      {/* ===== 2010: cut to 9 / 2014: back to 11 (paper) ===== */}
      {stampTop('2010', win(t, 16.85, 17.15, 19.9, 20.2), 230, '#3a2414', 170)}
      {stampTop('2014', win(t, 20.25, 20.55, 23.0, 23.3), 230, '#3a2414', 170)}
      {charAt(62, 47, 'official', 17.6, 20.1, {talking: t > 17.6 && t < 19.5, mood: 'neutral', seed: 3, size: 170})}
      {[4, 12].map((z) => (t > 18.3 && t < 19.6 ? at(ZPOS[z][0] + (z === 4 ? -4 : 0), ZPOS[z][1] + (z === 4 ? 3 : 0), <div style={{transform: `scale(${pop(18.35, 19.25)})`}}><Scissors w={130} snip={t * 14} /></div>, 'sc' + z) : null))}
      {panel(pop(19.45, 20.1, 11), RED, (
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Label text="11" size={130} color="#fff" serif={false} spacing={0} stroke="#111" />
          <Label text="→" size={100} color="#fff" serif={false} spacing={0} stroke="#111" />
          <Label text="9" size={150} color={RED} serif={false} spacing={0} stroke="#111" />
        </div>
      ), 'cut', 440)}
      {charAt(62, 47, 'official', 21.2, 23.0, {mood: 'happy', seed: 4, size: 170})}
      {panel(pop(22.2, 23.1, 11), '#7dff6a', (
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Label text="9" size={130} color="#fff" serif={false} spacing={0} stroke="#111" />
          <Label text="→" size={100} color="#fff" serif={false} spacing={0} stroke="#111" />
          <Label text="11" size={150} color="#7dff6a" serif={false} spacing={0} stroke="#111" />
        </div>
      ), 'back', 440)}

      {/* ===== BUT... the world view ===== */}
      {t > 23.4 && t < 25.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${pop(23.5, 24.95)}) rotate(${Math.sin(t * 6) * 5}deg)`}}><Label text="?!" size={260} color="#ffd23f" stroke="#3a2414" /></div>}
      {tag(100, 64, 'RUSSIA 11', 24.4, 34.4, {size: 44, color: '#fff', stroke: '#3a2414', spacing: 2})}

      {/* ===== FRANCE: 12 zones ===== */}
      {panel(pop(25.4, 32.2, 11), BLUE, (
        <>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}><FraFlag w={90} /><Label text="FRANCE" size={70} serif={false} spacing={4} stroke="#111" /></div>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <Clock h={10 + t * 2} w={110} ring={BLUE} />
            <Label text="12" size={160} color="#5ee7ff" serif={false} spacing={0} stroke="#111" />
          </div>
          <Label text="TIME ZONES" size={58} color="#fff" serif={false} spacing={3} stroke="#111" />
        </>
      ), 'fra', 215)}
      {(G.FTER as any[]).concat([['Paris', 2.35, 48.86, '+1']]).map((f, i) => {
        const [name, lon, lat, off] = f;
        const a = name === 'Paris' ? 25.5 : pinT(i);
        if (t < a || t > 35.0) return null;
        const p = pop(a, 34.6, 10);
        const hi = name === 'Tahiti' ? win(t, 30.9, 31.1, 31.6, 31.9) : name === 'Réunion' ? win(t, 31.45, 31.65, 32.3, 32.6) : 0;
        const poly = ['Marquesas', 'Gambier'].includes(name);
        const left = ['Mayotte', 'New Caledonia', 'Paris', 'St Pierre'].includes(name);
        const above = name === 'Wallis';
        const below = ['Guadeloupe', 'Gambier'].includes(name);
        return (
          <React.Fragment key={'pin' + name}>
            {at(lon, lat, <Pin p={p} hi={hi} />)}
            {!poly && at(lon, lat, (
              <div style={{transform: `scale(${p})`, opacity: t > 32.4 && name !== 'Paris' ? 1 - ramp(t, 32.4, 32.8) : 1}}>
                <Label text={name === 'Tahiti' ? '-10 -9:30 -9' : off} size={42} color="#ffffff" stroke="#0b2a6a" serif={false} spacing={0} />
              </div>
            ), 'lab' + name, left ? 'translate(-112%,-50%)' : below ? 'translate(-50%,40%)' : above ? 'translate(-50%,-140%)' : name === 'Tahiti' ? 'translate(-22%,-150%)' : 'translate(12%,-50%)')}
          </React.Fragment>
        );
      })}
      {tag(-150, 28, 'PACIFIC', 29.95, 32.3, {size: 44, color: '#2f5f7a', stroke: '#f3ead2', serif: true, spacing: 5})}
      {tag(-38, 28, 'ATLANTIC', 30.1, 32.3, {size: 44, color: '#2f5f7a', stroke: '#f3ead2', serif: true, spacing: 5})}
      {tag(78, -4, 'INDIAN', 30.25, 32.3, {size: 44, color: '#2f5f7a', stroke: '#f3ead2', serif: true, spacing: 5})}
      {tag(-140, -33, 'TAHITI', 30.9, 32.3, {size: 48, color: '#fff', stroke: '#0b2a6a', spacing: 2})}
      {tag(55.5, -33, 'RÉUNION', 31.45, 32.3, {size: 48, color: '#fff', stroke: '#0b2a6a', spacing: 2})}
      {/* mainland: one zone */}
      {panel(pop(32.55, 34.5, 11), BLUE, (
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <Clock h={12 + t * 0.5} w={120} ring={BLUE} />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Label text="MAINLAND" size={58} color="#fff" serif={false} spacing={2} stroke="#111" />
            <Label text="1 ZONE" size={96} color="#5ee7ff" serif={false} spacing={0} stroke="#111" />
          </div>
        </div>
      ), 'main', 250)}

      {/* ===== OUTRO: scoreboard, then back to frame 0 ===== */}
      {panel(pop(35.3, 36.75, 11), '#ffd23f', (
        <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><FraFlag w={110} /><Label text="12" size={120} color="#5ee7ff" serif={false} spacing={0} stroke="#111" /></div>
          <Label text=">" size={110} color="#fff" serif={false} spacing={0} stroke="#111" />
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><RusFlag w={110} /><Label text="11" size={120} color="#ffd23f" serif={false} spacing={0} stroke="#111" /></div>
        </div>
      ), 'score', 250)}

      <Captions captions={captions as any[]} t={Math.max(t, 0.06)} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
