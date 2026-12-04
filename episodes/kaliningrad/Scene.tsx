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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, SatImages, starPts} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {X, Y} = P;
const G = geo as unknown as Record<string, any>;
const RU_RED = '#e0322a';

const MY: Record<string, any> = {
  ...CHARS,
  knight: {skin: '#f2c9a0', coat: '#f4f1e8', trim: '#1b1b1f', hat: 'none', hatColor: '#888', hair: '#7a5230', beard: true, prop: 'flag', flag: [['#ffffff', '#1b1b1f', '#ffffff']], flagType: 'h'},
  sovSol: {skin: '#efc29a', coat: '#6b7044', trim: '#c8302a', hat: 'kepi', hatColor: '#6b7044', hatBand: '#c8302a', hair: '#3b2a1e', mustache: true, prop: 'flag', flag: [['#cc1f1f']], flagType: 'h'},
  polSol: {skin: '#f2c9a0', coat: '#7a8256', trim: '#ffffff', hat: 'kepi', hatColor: '#7a8256', hatBand: '#dc143c', hair: '#6b4a2b', prop: 'flag', flag: [['#ffffff', '#dc143c']], flagType: 'h'},
};

// camera: z = pixels per map unit (~px per degree latitude)
const HOOK_WIDE = {lon: 25.8, lat: 54.0, z: 72};
const KEYS: Key[] = [
  {t: 0, lon: 21.4, lat: 54.25, z: 340},
  {t: 0.9, lon: 21.4, lat: 54.25, z: 290},
  {t: 2.8, ...HOOK_WIDE},
  {t: 3.3, ...HOOK_WIDE, z: 75},
  {t: 4.6, lon: 21.3, lat: 54.3, z: 230},
  {t: 5.3, lon: 21.3, lat: 54.3, z: 240},
  {t: 6.3, lon: 21.0, lat: 53.6, z: 210},
  {t: 13.8, lon: 21.0, lat: 53.6, z: 228},
  {t: 15.0, lon: 21.2, lat: 54.1, z: 300},
  {t: 18.2, lon: 21.2, lat: 54.1, z: 318},
  {t: 19.0, lon: 21.0, lat: 53.6, z: 210},
  {t: 23.8, lon: 21.0, lat: 53.6, z: 222},
  {t: 24.5, lon: 20.9, lat: 54.1, z: 320},
  {t: 27.9, lon: 20.9, lat: 54.1, z: 335},
  {t: 29.3, lon: 28, lat: 53, z: 36},
  {t: 33.2, lon: 28, lat: 53, z: 39},
  {t: 34.0, lon: 25.5, lat: 54.3, z: 70},
  {t: 36.4, lon: 25.5, lat: 54.3, z: 73},
  {t: 37.4, lon: 21.4, lat: 54.2, z: 260},
  {t: 38.7, lon: 21.4, lat: 54.2, z: 272},
  {t: 39.6, lon: 22.0, lat: 54.0, z: 150},
  {t: 43.5, lon: 22.0, lat: 54.0, z: 158},
  {t: 44.4, lon: 20.3, lat: 54.35, z: 420},
  {t: 48.5, lon: 20.3, lat: 54.35, z: 440},
  {t: 49.6, lon: 21.3, lat: 54.3, z: 250},
  {t: 52.4, lon: 21.3, lat: 54.3, z: 262},
  {t: 54.0, ...HOOK_WIDE},
  {t: 59.0, ...HOOK_WIDE, z: 78},
];
const cam = makeCam(KEYS, P);

const RuFlag: React.FC<{w?: number}> = ({w = 90}) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 90 60">
    <rect width={90} height={20} fill="#fff" />
    <rect y={20} width={90} height={20} fill="#0039a6" />
    <rect y={40} width={90} height={20} fill="#d52b1e" />
    <rect width={90} height={60} fill="none" stroke={INK} strokeWidth={5} />
  </svg>
);

const Badge: React.FC<{children: React.ReactNode; s: number}> = ({children, s}) => (
  <div style={{transform: `scale(${s})`, background: '#fff7e6', border: `6px solid ${INK}`, borderRadius: 26, padding: '16px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 20, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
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
  const charBox = (lon: number, lat: number, spec: string, start: number, end: number, opts: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = pop(start, end, 11);
    if (e <= 0.001) return null;
    const p = S(lon, lat);
    const size = opts.size ?? 240;
    return (
      <div key={spec + start} style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={MY[spec]} frame={frame} talking={opts.talking} mood={opts.mood} flip={opts.flip} seed={opts.seed} />
      </div>
    );
  };

  // style mix: satellite (hook, cut off, today, outro) vs paper (history)
  const paper = Math.min(ramp(t, 5.4, 6.2), 1 - ramp(t, 36.7, 37.5));
  const sat = 1 - paper;

  // satellite layer states
  const kgdGlow = 1;
  const mainGlow = win(t, 1.5, 2.1, 3.6, 4.2) + ramp(t, 53.6, 54.4);
  const gapOn = win(t, 2.2, 2.6, 3.7, 4.1) + ramp(t, 54.6, 55.0);
  const neighbours = win(t, 39.3, 39.8, 48.4, 49.0);
  const polGlow = win(t, 41.5, 41.9, 43.4, 43.8);
  const ltuGlow = win(t, 42.5, 42.9, 43.4, 43.8);
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  // paper layer states
  const prussia = ramp(t, 6.0, 6.8) * (1 - ramp(t, 20.0, 20.8));
  const splitDraw = ramp(t, 19.2, 20.4, Easing.inOut(Easing.quad));
  const sovNorth = ramp(t, 20.9, 21.6) * (1 - ramp(t, 28.4, 29.2));
  const polSouth = ramp(t, 22.5, 23.2) * (1 - ramp(t, 28.4, 29.2));
  const ussr = ramp(t, 29.3, 30.0) * (1 - ramp(t, 32.9, 33.6));
  const rusOnly = ramp(t, 32.9, 33.6);
  const ltu = ramp(t, 34.1, 34.5), lva = ramp(t, 34.85, 35.25), blr = ramp(t, 35.4, 35.8);
  const shake = t > 32.8 && t < 33.5 ? Math.sin(t * 70) * 6 : 0;

  const city = {lon: 20.51, lat: 54.71};
  const baltiysk = {lon: 19.9, lat: 54.65};

  const cap = (captions as any[]).find((k) => t >= k.s - 0.02 && t < k.e + 0.05);

  const otherSat = ['LTU', 'LVA', 'EST', 'BLR', 'POL', 'DEU', 'UKR', 'DNK', 'SWE', 'FIN', 'CZE', 'SVK', 'NOR', 'MDA', 'ROU', 'HUN', 'AUT'];
  const paperLand = ['RUS', 'LTU', 'LVA', 'EST', 'BLR', 'POL', 'DEU', 'UKR', 'DNK', 'SWE', 'FIN', 'CZE', 'SVK', 'NOR', 'MDA', 'ROU', 'HUN', 'AUT', 'NLD', 'BEL', 'LUX', 'CHE', 'FRA', 'SVN', 'HRV', 'SRB', 'BIH', 'BGR', 'GBR', 'ESP', 'PRT', 'IRL', 'ITA', 'GRC', 'TUR', 'MKD', 'ALB', 'MNE', 'KOS', 'KAZ', 'GEO', 'ARM', 'AZE', 'ISL', 'DZA', 'TUN', 'LBY', 'MAR', 'CYP', 'SYR', 'IRQ', 'IRN'];

  const gapA = S(G.GAP[0][0], G.GAP[0][1]);
  const gapB = S(G.GAP[1][0], G.GAP[1][1]);

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={RU_RED} fillOpacity={0.2} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.55} />
          </pattern>
        </defs>

        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.18} />
          {otherSat.map((k) => (G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null))}
          {/* mainland Russia */}
          {mainGlow > 0 && (
            <g opacity={Math.min(1, mainGlow)}>
              <path d={G.RUS_MAIN} fill={RU_RED} fillOpacity={0.28} />
              <path d={G.RUS_MAIN} fill="none" stroke="#ff4a3a" strokeWidth={9} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.RUS_MAIN} fill="none" stroke="#ffd2c8" strokeWidth={2.2} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {/* neighbours today */}
          {neighbours > 0 && (
            <g opacity={neighbours}>
              <path d={G.POL} fill="#4aa3ff" fillOpacity={0.14 + 0.18 * polGlow} />
              <path d={G.LTU} fill="#4aa3ff" fillOpacity={0.14 + 0.18 * ltuGlow} />
              <path d={G.POL} fill="none" stroke="#5cc8ff" strokeWidth={6 + 6 * polGlow} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.LTU} fill="none" stroke="#5cc8ff" strokeWidth={6 + 6 * ltuGlow} strokeOpacity={0.7} vectorEffect="non-scaling-stroke" filter="url(#neon)" />
              <path d={G.POL + G.LTU} fill="none" stroke="#c8f0ff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </g>
          )}
          {/* the exclave */}
          <path d={G.KGD} fill="url(#hatch)" opacity={kgdGlow} />
          <path d={G.KGD} fill={RU_RED} fillOpacity={0.3} />
          <path d={G.KGD} fill="none" stroke="#ff4a3a" strokeWidth={t > 37.2 && t < 39 ? 10 + 6 * pulse : 10} strokeOpacity={0.65} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.KGD} fill="none" stroke="#ffd2c8" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </g>

        {/* paper map */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />
          {paperLand.map((k) => (G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null))}
          {/* East Prussia */}
          <path d={G.EPRUSSIA} fill="#4b5568" fillOpacity={0.85 * prussia} />
          <path d={G.EPRUSSIA} fill="none" stroke="#1f2533" strokeWidth={5} strokeOpacity={prussia} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {/* Potsdam split */}
          <path d={G.KGD} fill="#c8302a" fillOpacity={0.88 * sovNorth} />
          <path d={G.WARMIA} fill="#f19aa6" fillOpacity={0.9 * polSouth} />
          <path d={G.SPLIT} pathLength={1} fill="none" stroke="#1b1b1f" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${splitDraw} 1`} vectorEffect="non-scaling-stroke" opacity={1 - ramp(t, 23.6, 24.2)} />
          <path d={G.SPLIT} pathLength={1} fill="none" stroke="#ffe08a" strokeWidth={3} strokeLinecap="round" strokeDasharray={`${splitDraw} 1`} vectorEffect="non-scaling-stroke" opacity={1 - ramp(t, 23.6, 24.2)} />
          {/* Soviet Union, then its break-up */}
          <g transform={`translate(${shake / c.z},0)`}>
            <path d={G.USSR} fill="#c8302a" fillOpacity={0.8 * ussr} />
            <path d={G.USSR} fill="none" stroke="#7a1f14" strokeWidth={4} strokeOpacity={ussr} vectorEffect="non-scaling-stroke" />
          </g>
          <path d={G.RUS} fill="#c8302a" fillOpacity={0.8 * rusOnly * (1 - ramp(t, 36.7, 37.5))} />
          <path d={G.LTU} fill="#f2c230" fillOpacity={0.92 * ltu} />
          <path d={G.LVA} fill="#9e3039" fillOpacity={0.9 * lva} />
          <path d={G.BLR} fill="#5fa35a" fillOpacity={0.9 * blr} />
          {['RUS', 'LTU', 'LVA', 'BLR', 'POL', 'EST', 'UKR'].map((k) => (
            <path key={'o' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
        </g>
      </svg>

      {/* paper grain + vignettes */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* ===== HOOK ===== */}
      {t < 1.9 &&
        at(21.3, 54.85, <div style={{opacity: 1 - ramp(t, 1.4, 1.85), display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${interpolate(t, [0, 1.8], [1, 0.8])})`}}><RuFlag w={96} /><Label text="RUSSIA" size={104} serif={false} spacing={3} stroke="#7a1010" /></div>, 'h1', 'translate(-50%,-160%)')}
      {(gapOn > 0) && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: Math.min(1, gapOn)}}>
          <line x1={gapA.x} y1={gapA.y} x2={gapB.x} y2={gapB.y} stroke="#ffffff" strokeWidth={7} strokeDasharray="18 14" strokeLinecap="round" />
          <circle cx={gapA.x} cy={gapA.y} r={11} fill="#fff" />
          <circle cx={gapB.x} cy={gapB.y} r={11} fill="#fff" />
          <g transform={`translate(${(gapA.x + gapB.x) / 2},${(gapA.y + gapB.y) / 2}) scale(${pop(t < 10 ? 2.3 : 54.7)})`}>
            <circle r={44} fill="#d52b1e" stroke="#fff" strokeWidth={7} />
            <path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          </g>
        </svg>
      )}
      {(gapOn > 0 || mainGlow > 0) && (
        <>
          {at(21.4, 54.8, <div style={{opacity: Math.min(1, gapOn)}}><Label text="RUSSIA" size={40} serif={false} spacing={2} stroke="#7a1010" /></div>, 'r1', 'translate(-50%,70%)')}
          {at(34.5, 57.0, <div style={{opacity: Math.min(1, mainGlow)}}><Label text="RUSSIA" size={70} serif={false} spacing={3} stroke="#7a1010" /></div>, 'r2')}
          {at(24.4, 54.5, <div style={{opacity: Math.min(1, gapOn) * 0.95}}><Label text="LITHUANIA" size={30} serif={false} spacing={2} /></div>, 'l1')}
          {at(25.6, 56.95, <div style={{opacity: Math.min(1, gapOn) * 0.95}}><Label text="LATVIA" size={30} serif={false} spacing={2} /></div>, 'l2')}
          {at(27.8, 53.4, <div style={{opacity: Math.min(1, gapOn) * 0.95}}><Label text="BELARUS" size={30} serif={false} spacing={2} /></div>, 'l3')}
          {at(19.5, 52.3, <div style={{opacity: Math.min(1, gapOn) * 0.95}}><Label text="POLAND" size={30} serif={false} spacing={2} /></div>, 'l4')}
        </>
      )}
      {t > 3.4 && t < 5.4 &&
        at(21.4, 54.8, <div style={{transform: `scale(${pop(3.45, 5.0)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>, 'q', 'translate(-50%,-70%)')}

      {/* ===== PRUSSIA ===== */}
      {t > 6.4 && t < 24.4 && at(city.lon, city.lat, <div style={{width: 26, height: 26, borderRadius: 13, background: INK, border: '5px solid #fff8ea', opacity: ramp(t, 6.4, 6.8)}} />, 'dot')}
      {t > 6.9 && t < 24.4 &&
        at(city.lon, city.lat, <div style={{transform: `scale(${pop(7.0, 24.0)})`}}><Label text="KÖNIGSBERG" size={62} color="#fff8ea" stroke="#1f2533" spacing={3} /></div>, 'kb', 'translate(-50%,-150%)')}
      {t > 6.4 && t < 20.8 &&
        at(21.3, 53.75, <div style={{opacity: win(t, 6.6, 7.2, 19.9, 20.6)}}><Label text="EAST PRUSSIA" size={50} color="#ffffff" stroke="#1f2533" spacing={4} /></div>, 'ep')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1255" p={win(t, 10.3, 10.9, 13.5, 14.0)} color="#3a2414" />
      </div>
      {charBox(18.4, 53.3, 'knight', 9.3, 14.0, {talking: t > 9.4 && t < 10.3, mood: t > 11.5 ? 'happy' : 'neutral', seed: 1, size: 250})}
      {t > 12.6 && t < 14.1 &&
        at(city.lon, city.lat, <div style={{transform: `scale(${pop(12.7, 13.7)})`}}>
          <svg width={210} height={154} viewBox="0 0 120 88"><path d="M8,80 L4,22 L32,46 L60,8 L88,46 L116,22 L112,80 Z" fill="#ffcf33" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={60} cy={58} r={9} fill="#d52b1e" stroke={INK} strokeWidth={3} /><circle cx={30} cy={62} r={6} fill="#2a6fdb" stroke={INK} strokeWidth={3} /><circle cx={90} cy={62} r={6} fill="#2a6fdb" stroke={INK} strokeWidth={3} /></svg>
        </div>, 'crown', 'translate(-50%,25%)')}

      {/* ===== WAR 1945 ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1945" p={win(t, 14.3, 14.9, 18.0, 18.5)} color="#7a1f14" />
      </div>
      {charBox(23.15, 54.15, 'sovSol', 15.6, 18.4, {talking: t > 16.0 && t < 16.9, mood: 'neutral', flip: true, seed: 3, size: 240})}
      {t > 15.9 && t < 18.4 && [0, 1, 2].map((i) => {
        const p = ramp(t, 16.0 + i * 0.18, 16.9 + i * 0.18, Easing.out(Easing.cubic));
        const a = S(22.4, 54.45 + (i - 1) * 0.28), b = S(20.85, 54.71 + (i - 1) * 0.12);
        const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        return (
          <div key={'ar' + i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${ang}deg)`, opacity: Math.min(1, p * 4) * (1 - ramp(t, 17.9, 18.3))}}>
            <svg width={130} height={80} viewBox="0 0 170 110"><path d="M10,40 L100,40 L100,12 L160,55 L100,98 L100,70 L10,70 Z" fill="#c8302a" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /></svg>
          </div>
        );
      })}
      {t > 16.8 && t < 18.4 &&
        at(city.lon, city.lat, <div style={{transform: `scale(${pop(16.9, 17.9) * (1 + Math.sin(t * 22) * 0.07)})`}}>
          <svg width={250} height={250} viewBox="0 0 100 100"><polygon points={starPts(50, 50, 48, 24)} fill="#ffcf33" stroke={INK} strokeWidth={3} /><polygon points={starPts(50, 50, 28, 14)} fill="#ff6b2c" /></svg>
        </div>, 'boom')}

      {/* ===== POTSDAM ===== */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="POTSDAM" p={win(t, 18.45, 19.0, 21.0, 21.5)} color="#3a2414" size={130} />
      </div>
      {charBox(18.0, 54.6, 'sovSol', 21.0, 24.0, {mood: 'happy', seed: 5, size: 220})}
      {charBox(23.6, 53.05, 'polSol', 22.6, 24.0, {mood: 'happy', flip: true, seed: 6, size: 220})}
      {t > 21.0 && t < 24.2 && at(21.6, 54.8, <div style={{opacity: win(t, 21.1, 21.5, 23.7, 24.1)}}><Label text="SOVIET" size={54} color="#fff" stroke="#7a1010" spacing={3} /></div>, 'so', 'translate(-50%,-10%)')}
      {t > 22.5 && t < 24.2 && at(21.0, 53.7, <div style={{opacity: win(t, 22.6, 23.0, 23.7, 24.1)}}><Label text="POLAND" size={54} color="#fff" stroke="#9a1a2a" spacing={3} /></div>, 'po')}

      {/* ===== RENAMED ===== */}
      {t > 24.5 && t < 28.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: 1 - ramp(t, 27.8, 28.2)}}>
          <div style={{position: 'relative'}}>
            <Label text="KÖNIGSBERG" size={76} color="#fff8ea" stroke="#1f2533" spacing={3} />
            <div style={{position: 'absolute', left: -10, top: '50%', height: 12, borderRadius: 6, background: '#c8302a', width: `${ramp(t, 24.7, 25.2) * 106}%`}} />
          </div>
          <div style={{transform: `scale(${pop(25.3)})`}}><Label text="KALININGRAD" size={92} color="#ffffff" stroke="#7a1010" spacing={3} /></div>
        </div>
      )}
      {t > 26.0 && t < 28.3 && [0, 1, 2].map((i) => {
        const p = ramp(t, 26.1 + i * 0.2, 27.3 + i * 0.2, Easing.out(Easing.cubic));
        const a = S(20.3, 54.72 + (i - 1) * 0.1), b = S(19.35, 54.72 + (i - 1) * 0.25);
        return (
          <div key={'ex' + i} style={{position: 'absolute', left: a.x + (b.x - a.x) * p, top: a.y + (b.y - a.y) * p, transform: 'translate(-50%,-50%) scaleX(-1)', opacity: Math.min(1, p * 4) * (1 - ramp(t, 27.9, 28.3))}}>
            <svg width={120} height={74} viewBox="0 0 170 110"><path d="M10,40 L100,40 L100,12 L160,55 L100,98 L100,70 L10,70 Z" fill="#6d6d74" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /></svg>
          </div>
        );
      })}

      {/* ===== SOVIET UNION ===== */}
      {t > 29.3 && t < 33.6 &&
        at(36, 60, <div style={{opacity: win(t, 29.4, 29.9, 32.9, 33.5), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <svg width={120} height={120} viewBox="0 0 100 100" style={{transform: `scale(${pop(29.6)})`}}><polygon points={starPts(50, 50, 46, 19)} fill="#ffcf33" stroke={INK} strokeWidth={4} /></svg>
          <Label text="SOVIET UNION" size={64} color="#fff" stroke="#7a1010" spacing={3} />
        </div>, 'us')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1991" p={win(t, 31.4, 32.0, 35.8, 36.3)} color="#7a1f14" />
      </div>
      {t > 32.9 && t < 34.0 &&
        at(31, 55, <div style={{transform: `scale(${pop(32.95, 33.6)})`}}>
          <svg width={240} height={240} viewBox="0 0 100 100"><path d="M50,4 L42,30 L56,44 L38,62 L52,78 L46,96" stroke="#1b1b1f" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d="M50,4 L42,30 L56,44 L38,62 L52,78 L46,96" stroke="#fff8ea" strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" /></svg>
        </div>, 'crack')}
      {t > 34.0 && t < 36.9 && (
        <>
          {at(25.0, 55.3, <div style={{transform: `scale(${pop(34.1, 36.4)})`}}><Label text="LITHUANIA" size={44} color="#fff" stroke="#6b5200" spacing={2} /></div>, 'pl1')}
          {at(25.8, 56.85, <div style={{transform: `scale(${pop(34.85, 36.4)})`}}><Label text="LATVIA" size={44} color="#fff" stroke="#5a141a" spacing={2} /></div>, 'pl2')}
          {at(28.0, 53.4, <div style={{transform: `scale(${pop(35.4, 36.4)})`}}><Label text="BELARUS" size={44} color="#fff" stroke="#22501f" spacing={2} /></div>, 'pl3')}
          {at(21.4, 54.8, <div style={{transform: `scale(${pop(33.8, 36.4)})`}}><Label text="RUSSIA" size={36} color="#fff" stroke="#7a1010" spacing={2} /></div>, 'pl4', 'translate(-50%,60%)')}
        </>
      )}

      {/* ===== CUT OFF ===== */}
      {t > 37.6 && t < 39.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap'}}>
          <Stamp text="CUT OFF" p={win(t, 37.8, 38.3, 38.8, 39.2)} color="#b3261e" size={140} rot={-7} />
        </div>
      )}

      {/* ===== TODAY ===== */}
      {t > 39.5 && t < 43.7 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(39.7, 43.3)}>
            <svg width={70} height={70} viewBox="0 0 60 60"><circle cx={20} cy={18} r={9} fill={RU_RED} stroke={INK} strokeWidth={3} /><path d="M6,52 Q20,26 34,52 Z" fill={RU_RED} stroke={INK} strokeWidth={3} /><circle cx={40} cy={18} r={9} fill="#2a6fdb" stroke={INK} strokeWidth={3} /><path d="M26,52 Q40,26 54,52 Z" fill="#2a6fdb" stroke={INK} strokeWidth={3} /></svg>
            1,000,000+ PEOPLE
          </Badge>
        </div>
      )}
      {t > 41.4 && t < 49 && at(20.2, 53.55, <div style={{transform: `scale(${pop(41.6, 43.4)})`}}><Label text="POLAND" size={58} color="#e8f7ff" stroke="#0d4a7a" spacing={3} /></div>, 'tp')}
      {t > 42.4 && t < 49 && at(24.3, 55.55, <div style={{transform: `scale(${pop(42.6, 43.4)})`}}><Label text="LITHUANIA" size={58} color="#e8f7ff" stroke="#0d4a7a" spacing={3} /></div>, 'tl')}
      {t > 39.6 && t < 43.8 && at(21.6, 54.8, <div style={{opacity: win(t, 39.7, 40.1, 43.3, 43.7)}}><Label text="KALININGRAD" size={44} color="#fff" stroke="#7a1010" spacing={2} /></div>, 'tk')}

      {/* ===== FLEET + ICE-FREE ===== */}
      {t > 44.2 && t < 48.9 &&
        at(baltiysk.lon - 0.32, baltiysk.lat, <div style={{transform: `scale(${pop(44.4, 48.5)}) translateY(${Math.sin(t * 3) * 6}px) rotate(${Math.sin(t * 2) * 3}deg)`}}>
          <svg width={260} height={150} viewBox="0 0 200 115">
            <path d="M8,62 L192,62 L170,100 L30,100 Z" fill="#5a6470" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={70} y={34} width={58} height={28} fill="#7d8894" stroke={INK} strokeWidth={5} />
            <rect x={90} y={14} width={18} height={20} fill="#7d8894" stroke={INK} strokeWidth={5} />
            <line x1={99} y1={14} x2={99} y2={0} stroke={INK} strokeWidth={4} />
            <rect x={136} y={50} width={30} height={10} fill="#7d8894" stroke={INK} strokeWidth={4} />
            <line x1={166} y1={55} x2={190} y2={50} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <rect x={60} y={78} width={80} height={8} fill="#c8302a" />
          </svg>
        </div>, 'ship')}
      {t > 44.3 && t < 48.9 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(44.4, 48.5)}>
            <RuFlag w={80} />
            BALTIC FLEET
          </Badge>
        </div>
      )}
      {t > 47.2 && t < 48.9 &&
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
          <Badge s={pop(47.4, 48.5)}>
            <svg width={80} height={80} viewBox="0 0 100 100">
              <g stroke="#2a8fdb" strokeWidth={8} strokeLinecap="round">
                <line x1={50} y1={14} x2={50} y2={86} /><line x1={19} y1={32} x2={81} y2={68} /><line x1={19} y1={68} x2={81} y2={32} />
              </g>
              <circle cx={50} cy={50} r={44} fill="none" stroke="#d52b1e" strokeWidth={9} />
              <line x1={20} y1={20} x2={80} y2={80} stroke="#d52b1e" strokeWidth={9} strokeLinecap="round" />
            </svg>
            ICE-FREE PORT
          </Badge>
        </div>}

      {/* ===== OUTRO recap icons ===== */}
      {t > 48.9 && t < 53.9 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 300, display: 'flex', justifyContent: 'center', gap: 40, opacity: 1 - ramp(t, 53.3, 53.8)}}>
          <div style={{transform: `scale(${pop(49.0)})`}}>
            <svg width={190} height={190} viewBox="0 0 100 100"><circle cx={50} cy={50} r={46} fill="#fff7e6" stroke={INK} strokeWidth={5} /><path d="M24,76 L24,40 L32,40 L32,48 L40,48 L40,34 L46,34 L46,26 L54,26 L54,34 L60,34 L60,48 L68,48 L68,40 L76,40 L76,76 Z" fill="#4b5568" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M44,76 L44,62 Q50,54 56,62 L56,76 Z" fill={INK} /></svg>
          </div>
          <div style={{transform: `scale(${pop(50.1)})`}}>
            <svg width={190} height={190} viewBox="0 0 100 100"><circle cx={50} cy={50} r={46} fill="#fff7e6" stroke={INK} strokeWidth={5} /><polygon points={starPts(50, 50, 34, 16)} fill="#ffcf33" stroke={INK} strokeWidth={3} /><polygon points={starPts(50, 50, 18, 9)} fill="#ff6b2c" /></svg>
          </div>
          <div style={{transform: `scale(${pop(50.9)})`}}>
            <svg width={190} height={190} viewBox="0 0 100 100"><circle cx={50} cy={50} r={46} fill="#fff7e6" stroke={INK} strokeWidth={5} /><polygon points={starPts(50, 50, 32, 13)} fill="#c8302a" stroke={INK} strokeWidth={3} /><path d="M52,12 L44,38 L58,52 L42,70 L50,90" stroke="#fff7e6" strokeWidth={8} fill="none" strokeLinejoin="round" /><path d="M52,12 L44,38 L58,52 L42,70 L50,90" stroke={INK} strokeWidth={3} fill="none" strokeLinejoin="round" /></svg>
          </div>
        </div>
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
