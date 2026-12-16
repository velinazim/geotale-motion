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
import {Character, CharSpec} from '../lib/Character';
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Stamp, Label, SatImages} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {C, X} = P;
const G = geo as unknown as Record<string, any>;

// ---- projection morph: m=0 equirectangular (same as satellite / P), m=1 Mercator ----
const LAT0 = 2;
const merc = (lat: number) => (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360));
const M0 = merc(LAT0);
const ml = (lat: number) => merc(lat) - M0 + LAT0; // camera "map lat" for a Mercator view centred on real latitude lat
const yOf = (lat: number, m: number) => -((1 - m) * lat + m * (merc(lat) - M0 + LAT0) - LAT0);
const ringsPath = (rings: number[][], m: number) => {
  let d = '';
  for (const r of rings) {
    d += 'M';
    for (let i = 0; i < r.length; i += 2) d += (i ? 'L' : '') + X(r[i]).toFixed(3) + ',' + yOf(r[i + 1], m).toFixed(3);
    d += 'Z';
  }
  return d;
};

const AFRICA = '#ffd23f';
const COL: Record<string, string> = {US48: '#3d8bff', AK: '#3d8bff', CHN: '#ff3b3b', IND: '#ff9f1c'};
const EU_COL = '#2ee6c8';
const EU = ['FRA', 'ESP', 'DEU', 'ITA', 'GBR', 'POL', 'ROU', 'FIN', 'BLR', 'GRC', 'BGR', 'HUN', 'PRT', 'AUT', 'CZE', 'SRB', 'IRL', 'DNK', 'NLD', 'CHE', 'BEL'];

const MERCATOR: CharSpec = {skin: '#f1c9a5', coat: '#3b2a4a', trim: '#d4a83a', hat: 'none', hatColor: '#222', hair: '#e6e1d6', beard: true, prop: 'scroll'};

// ---- camera (map units; Mercator keys use ml()) ----
const AFR_CAM = {lon: 17, lat: 1};
const WORLD_EQ = {lon: -12, lat: 14, z: 7.4}; // paper, equirectangular
const WORLD_M = {lon: -12, lat: ml(41), z: 6.0}; // paper, Mercator (Greenland + Africa)
const KEYS: Key[] = [
  {t: 0, ...AFR_CAM, z: 15.6},
  {t: 3.9, ...AFR_CAM, z: 14.0},
  {t: 6.4, lon: 14, lat: 4, z: 12.5},
  {t: 7.6, ...WORLD_EQ},
  {t: 14.8, lon: -14, lat: 14, z: 7.6},
  {t: 18.6, ...WORLD_M},
  {t: 29.6, lon: -12, lat: ml(41), z: 6.2},
  {t: 32.9, lon: 4, lat: ml(4), z: 10.5},
  {t: 36.9, lon: 6, lat: ml(5), z: 11},
  {t: 38.3, lon: 0, lat: ml(48), z: 4.0},
  {t: 40.6, lon: 0, lat: ml(48), z: 4.2},
  {t: 42.6, ...AFR_CAM, z: 14.0},
  {t: 47.8, ...AFR_CAM, z: 14.0},
  {t: 52.2, ...AFR_CAM, z: 15.0},
];
const cam = makeCam(KEYS, P);

const Badge: React.FC<{children: React.ReactNode; s: number; bgc?: string; size?: number}> = ({children, s, bgc = '#fff7e6', size = 50}) => (
  <div style={{transform: `scale(${s})`, background: bgc, border: `6px solid ${INK}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color: INK, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Ship: React.FC<{w?: number}> = ({w = 130}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <path d="M50,8 L50,66" stroke={INK} strokeWidth={4} />
    <path d="M52,12 Q82,30 52,56 Z" fill="#fff7e6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M48,18 Q24,36 48,58 Z" fill="#f4e4c0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M12,66 L88,66 L76,86 L24,86 Z" fill="#8a5a2b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M50,8 L64,12 L50,16" fill="#d8392b" stroke={INK} strokeWidth={2} />
  </svg>
);

const Compass: React.FC<{w?: number; spin: number}> = ({w = 170, spin}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="#fff7e6" stroke={INK} strokeWidth={4} />
    <circle cx={50} cy={50} r={36} fill="none" stroke="#8a6f4d" strokeWidth={2} />
    <g transform={`rotate(${spin} 50 50)`}>
      <polygon points="50,10 58,50 50,90 42,50" fill="#f4e4c0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <polygon points="50,10 58,50 42,50" fill="#d8392b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <polygon points="10,50 50,44 90,50 50,56" fill="#e9d6ad" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <circle cx={50} cy={50} r={5} fill={INK} />
  </svg>
);

const Hand: React.FC<{w?: number}> = ({w = 120}) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <path d="M38,92 L30,60 Q26,50 34,48 Q40,47 42,56 L44,62 L44,18 Q44,10 51,10 Q58,10 58,18 L58,46 Q66,42 70,48 Q78,44 82,52 Q90,50 90,60 L88,78 Q84,92 72,92 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const Arrow2: React.FC<{h?: number; o: number}> = ({h = 150, o}) => (
  <svg width={70} height={h} viewBox={`0 0 70 ${h}`} style={{opacity: o}}>
    <path d={`M35,6 L60,40 L44,40 L44,${h - 40} L60,${h - 40} L35,${h - 6} L10,${h - 40} L26,${h - 40} L26,40 L10,40 Z`} fill="#d8392b" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const c = cam(t);
  const vb = `${c.x - W / 2 / c.z} ${c.y - H / 2 / c.z} ${W / c.z} ${H / c.z}`;

  // projection + style
  const m = Math.min(ramp(t, 15.5, 18.7), 1 - ramp(t, 40.9, 42.5));
  const paper = Math.min(ramp(t, 6.5, 7.3), 1 - ramp(t, 41.9, 42.8));
  const sat = 1 - paper;

  const S = (lon: number, lat: number, mm = m) => ({x: (X(lon) - c.x) * c.z + W / 2, y: (yOf(lat, mm) - c.y) * c.z + H / 2});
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
  const topBadge = (key: string, s: number, node: React.ReactNode, top = 230, bgc?: string, size?: number) =>
    s > 0.001 ? (
      <div key={key} style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
        <Badge s={s} bgc={bgc} size={size}>{node}</Badge>
      </div>
    ) : null;
  const fullRect = (fill: string, op = 1) => <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill={fill} opacity={op} />;

  // ---- true-size shapes over Africa: hook (0-4.6 s) and outro (44.6 s -> end) ----
  const fitIn = (k: string): number => {
    const hook: Record<string, number> = {US48: -0.35, AK: 0.25, CHN: 0.62, IND: 1.2};
    const out: Record<string, number> = {US48: 44.75, AK: 45.0, CHN: 45.3, IND: 45.85};
    if (k in hook) return t < 10 ? hook[k] : out[k];
    return 46.35 + EU.indexOf(k) * 0.055;
  };
  const fitVis = (k: string) => {
    const s = fitIn(k);
    if (t < 10) return {p: ramp(t, s, s + 0.75, Easing.out(Easing.cubic)), o: 1 - ramp(t, 4.3, 4.9)};
    return {p: ramp(t, s, s + 0.55, Easing.out(Easing.back(1.4))), o: ramp(t, s, s + 0.2)};
  };
  const FROM: Record<string, [number, number]> = {US48: [-700, -520], AK: [-400, 700], CHN: [700, -300], IND: [300, -800]};
  const fitShape = (k: string) => {
    const v = fitVis(k);
    if (v.o <= 0.001 || v.p <= 0.001) return null;
    const col = COL[k] ?? EU_COL;
    const isEU = !(k in COL);
    const from = FROM[k] ?? [0, 0];
    const dx = isEU ? 0 : (from[0] * (1 - v.p)) / c.z, dy = isEU ? 0 : (from[1] * (1 - v.p)) / c.z;
    const cx = X(G.FIT_C[k][0]), cy = yOf(G.FIT_C[k][1], 0);
    const sc = isEU ? v.p : 1;
    const d = ringsPath(G.FIT[k], 0);
    const pulse = t > 48 ? 0.15 * (0.5 + 0.5 * Math.sin(t * 6 + cx)) : 0;
    return (
      <g key={k} opacity={v.o} transform={`translate(${dx + cx * (1 - sc)},${dy + cy * (1 - sc)}) scale(${sc})`}>
        <path d={d} fill={col} fillOpacity={0.42 + pulse} />
        <path d={d} fill="none" stroke={col} strokeOpacity={0.55} strokeWidth={9} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path d={d} fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </g>
    );
  };
  const fitLabel = (k: string, text: string, col: string, size = 62) => {
    const v = fitVis(k);
    const lp = t < 10 ? ramp(t, fitIn(k) + 0.45, fitIn(k) + 0.75) : ramp(t, fitIn(k) + 0.3, fitIn(k) + 0.6);
    const o = Math.min(v.o, lp);
    if (o <= 0.001) return null;
    return at(G.FIT_C[k][0], G.FIT_C[k][1], <div style={{opacity: o, transform: `scale(${0.7 + 0.3 * lp})`}}><Label text={text} size={size} serif={false} spacing={3} color="#fff" stroke={col === EU_COL ? '#0d5c52' : INK} /></div>, 'l' + k);
  };

  // ---- paper world (morphing) ----
  const showPaper = paper > 0.001;
  const world = showPaper ? ringsPath(G.R_REST, m) : '';
  const afrM = showPaper ? ringsPath(G.R_AFR, m) : '';
  const grlM = showPaper ? ringsPath(G.R_GRL, m) : '';
  const canM = showPaper ? ringsPath(G.R_CAN, m) : '';
  const rusM = showPaper ? ringsPath(G.R_RUS, m) : '';
  const graticule = () => {
    let d = '';
    for (let la = -60; la <= 80; la += 20) {
      d += 'M' + X(-180).toFixed(2) + ',' + yOf(la, m).toFixed(3) + 'L' + X(180).toFixed(2) + ',' + yOf(la, m).toFixed(3);
    }
    for (let lo = -180; lo <= 180; lo += 30) {
      d += 'M' + X(lo).toFixed(2) + ',' + yOf(-60, m).toFixed(3);
      for (let la = -55; la <= 85; la += 5) d += 'L' + X(lo).toFixed(2) + ',' + yOf(la, m).toFixed(3);
    }
    return d;
  };
  // Tissot circles: same true size (radius 7 deg of arc) at different latitudes
  const circle = (lon0: number, lat0: number, r = 7) => {
    let d = '';
    const p0 = (lat0 * Math.PI) / 180, dr = (r * Math.PI) / 180;
    for (let i = 0; i <= 48; i++) {
      const b = (i / 48) * 2 * Math.PI;
      const la = Math.asin(Math.sin(p0) * Math.cos(dr) + Math.cos(p0) * Math.sin(dr) * Math.cos(b));
      const lo = (lon0 * Math.PI) / 180 + Math.atan2(Math.sin(b) * Math.sin(dr) * Math.cos(p0), Math.cos(dr) - Math.sin(p0) * Math.sin(la));
      d += (i ? 'L' : 'M') + X((lo * 180) / Math.PI).toFixed(3) + ',' + yOf((la * 180) / Math.PI, m).toFixed(3);
    }
    return d + 'Z';
  };
  const TISSOT: [number, number, number][] = [[-35, 20, 19.5], [-35, 42, 20.1], [-35, 60, 20.7], [-35, 72, 21.3]];

  // rhumb line Lisbon -> Havana (straight on Mercator), sampled so it follows the morph
  const rhumb = () => {
    const a = [-9.1, 38.7], b = [-82.4, 23.1];
    let d = '';
    for (let i = 0; i <= 30; i++) {
      const f = i / 30;
      const lo = a[0] + (b[0] - a[0]) * f;
      const mm = merc(a[1]) + (merc(b[1]) - merc(a[1])) * f; // linear in Mercator y = constant bearing
      const la = (2 * Math.atan(Math.exp((mm * Math.PI) / 180)) - Math.PI / 2) * (180 / Math.PI);
      d += (i ? 'L' : 'M') + X(lo).toFixed(3) + ',' + yOf(la, m).toFixed(3);
    }
    return d;
  };
  const rhumbDraw = ramp(t, 11.9, 13.6);

  // Greenland: glow, drag down to the equator
  const grlGlow = win(t, 22.6, 23.0, 29.3, 29.7) + win(t, 37.2, 37.6, 40.4, 40.9);
  const afrGlowP = win(t, 23.9, 24.3, 29.3, 29.7) + win(t, 33.5, 33.9, 36.8, 37.3);
  const drag = ramp(t, 29.9, 32.6, Easing.inOut(Easing.quad));
  const dragOn = t > 29.6 && t < 37.6;
  const grlMoved = () => {
    const steps: number[][] = G.GRL_STEPS;
    const f = drag * (steps.length - 1);
    const i = Math.min(steps.length - 2, Math.floor(f)), u = f - i;
    const A = steps[i], B = steps[i + 1];
    let d = 'M';
    for (let j = 0; j < A.length; j += 2) {
      const lo = A[j] + (B[j] - A[j]) * u, la = A[j + 1] + (B[j + 1] - A[j + 1]) * u;
      d += (j ? 'L' : '') + X(lo).toFixed(3) + ',' + yOf(la, m).toFixed(3);
    }
    return d + 'Z';
  };
  const grlPos = () => {
    const g0 = G.GRL_C;
    return [g0[0] + (-30 - g0[0]) * drag, g0[1] + (9 - g0[1]) * drag];
  };
  const northGlow = win(t, 37.2, 37.6, 40.4, 40.9);
  const equatorOn = win(t, 33.5, 34.0, 36.9, 37.3);
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);

  const cap = (captions as any[]).find((k) => t >= k.s - 0.06 && t < k.e + 0.05);

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
        </defs>

        {/* SENTINEL-2 satellite (equirectangular) */}
        {sat > 0.001 && (
          <g opacity={sat}>
            <SatImages s2={s2} src={staticFile} />
            {fullRect('#06101c', 0.18)}
            <path d={G.AFR} fill={AFRICA} fillOpacity={0.08} />
            <path d={G.AFR} fill="none" stroke={AFRICA} strokeWidth={10} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
            <path d={G.AFR} fill="none" stroke="#fff3c4" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            {['US48', 'AK', 'CHN', 'IND', ...EU].map((k) => fitShape(k))}
          </g>
        )}

        {/* PAPER world map, morphing equirectangular -> Mercator */}
        {showPaper && (
          <g opacity={paper}>
            {fullRect('#b7cdc6')}
            <path d={graticule()} fill="none" stroke="#5f7f86" strokeOpacity={0.35 + 0.4 * win(t, 15.3, 15.8, 18.8, 19.4)} strokeWidth={1.6 + 1.6 * win(t, 15.3, 15.8, 18.8, 19.4)} vectorEffect="non-scaling-stroke" />
            <path d={world} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={canM} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={rusM} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={grlM} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={afrM} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            {/* the north looks huge */}
            {northGlow > 0 && [canM, rusM].map((d, i) => (
              <g key={'n' + i} opacity={northGlow}>
                <path d={d} fill="#ff5fa2" fillOpacity={0.45 + 0.15 * pulse} />
                <path d={d} fill="none" stroke="#c2185b" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            ))}
            {/* Greenland */}
            {grlGlow > 0 && (
              <g opacity={grlGlow * (dragOn ? 0.55 : 1)}>
                <path d={grlM} fill={t > 37 ? '#ff5fa2' : '#ffffff'} fillOpacity={0.6} />
                <path d={grlM} fill="none" stroke={t > 37 ? '#c2185b' : '#1f5fa8'} strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {dragOn && (
              <g opacity={win(t, 29.6, 29.9, 37.2, 37.6)}>
                <path d={grlM} fill="none" stroke="#1f5fa8" strokeWidth={3} strokeDasharray="8 7" vectorEffect="non-scaling-stroke" />
                <path d={grlMoved()} fill="#ffffff" fillOpacity={0.9} stroke="#1f5fa8" strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {/* Africa glow on paper */}
            {afrGlowP > 0 && (
              <g opacity={afrGlowP}>
                <path d={afrM} fill={AFRICA} fillOpacity={0.55} />
                <path d={afrM} fill="none" stroke="#a5700a" strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
            )}
            {/* equator */}
            {equatorOn > 0 && <path d={`M${X(-60)},${yOf(0, m)}L${X(80)},${yOf(0, m)}`} stroke="#d8392b" strokeOpacity={equatorOn} strokeWidth={6} strokeDasharray="22 14" vectorEffect="non-scaling-stroke" />}
            {/* compass course */}
            {rhumbDraw > 0 && (
              <path d={rhumb()} pathLength={1} fill="none" stroke="#7a1f14" strokeWidth={9 / c.z} strokeLinecap="round" strokeDasharray={`${rhumbDraw} 1`} opacity={1 - ramp(t, 18.9, 19.4)} />
            )}
            {/* Tissot circles */}
            {TISSOT.map(([lo, la, st], i) => {
              const s = pop(st, 22.2);
              if (s <= 0.001) return null;
              const p = {x: X(lo), y: yOf(la, m)};
              return (
                <g key={'t' + i} transform={`translate(${p.x * (1 - s)},${p.y * (1 - s)}) scale(${s})`}>
                  <path d={circle(lo, la)} fill="#d8392b" fillOpacity={0.55} stroke="#7a1f14" strokeWidth={3.5} vectorEffect="non-scaling-stroke" />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* paper grain + vignette */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* HOOK labels */}
      {fitLabel('US48', 'USA', COL.US48)}
      {fitLabel('CHN', 'CHINA', COL.CHN)}
      {fitLabel('IND', 'INDIA', COL.IND)}
      {topBadge('true', Math.max(t < 10 ? pop(-0.6, 4.2) : 0, pop(49.4)), <><span style={{color: '#b3261e'}}>TRUE</span> SIZE OF AFRICA</>, 220)}
      {t > 4.6 && t < 6.9 && at(17, 6, <div style={{transform: `scale(${pop(4.75, 6.4)}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={320} color="#ffd23f" /></div>)}

      {/* 1569 + MERCATOR */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1569" p={win(t, 7.8, 8.3, 10.0, 10.5)} color="#3a2414" />
      </div>
      {(() => {
        const e = pop(9.2, 14.7, 11);
        if (e <= 0.001) return null;
        const p = S(26, 4);
        const size = 300;
        return (
          <div style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
            <Character spec={MERCATOR} frame={frame} talking={t > 9.2 && t < 11.4} mood={t > 12.5 ? 'happy' : 'neutral'} seed={2} />
          </div>
        );
      })()}
      {topBadge('merc', pop(10.4, 14.7), <span style={{fontFamily: 'Playfair Display', fontWeight: 900, fontSize: 56}}>Gerardus Mercator</span>, 230)}
      {t > 10.6 && t < 15 && (() => {
        // ship sails along the course line
        const f = ramp(t, 11.9, 14.4, Easing.inOut(Easing.quad));
        const lo = -9.1 + (-82.4 + 9.1) * f;
        const mm = merc(38.7) + (merc(23.1) - merc(38.7)) * f;
        const la = (2 * Math.atan(Math.exp((mm * Math.PI) / 180)) - Math.PI / 2) * (180 / Math.PI);
        return at(t < 11.9 ? -9.1 : lo, t < 11.9 ? 38.7 : la, <div style={{transform: `scale(${pop(10.7, 14.6)}) translateY(${Math.sin(t * 5) * 6}px)`}}><Ship w={130} /></div>, 'ship', 'translate(-50%,-85%)');
      })()}
      {t > 11.6 && t < 15 && at(-58, 48, <div style={{transform: `scale(${pop(11.7, 14.6)})`}}><Compass spin={-60 + 60 * ramp(t, 11.7, 12.9, Easing.out(Easing.back(2)))} /></div>, 'comp')}

      {/* STRETCH arrows */}
      {(() => {
        const o = win(t, 15.4, 15.8, 18.8, 19.2);
        if (o <= 0.001) return null;
        const h = 150 + 120 * ramp(t, 15.6, 18.6);
        return (
          <>
            {at(-75, 74, <Arrow2 h={h} o={o} />, 'a1')}
            {at(50, 74, <Arrow2 h={h} o={o} />, 'a2')}
          </>
        );
      })()}
      {topBadge('pole', Math.max(pop(15.6, 19.0), 0), <>STRETCHED NEAR THE POLES</>, 220, '#fff7e6', 46)}
      {/* Tissot labels: same real size */}
      {topBadge('same', pop(20.0, 22.2), <><svg width={46} height={46} viewBox="0 0 40 40"><circle cx={20} cy={20} r={16} fill="#d8392b" fillOpacity={0.6} stroke="#7a1f14" strokeWidth={3} /></svg>ALL THE SAME REAL SIZE</>, 220, '#fff7e6', 44)}

      {/* GREENLAND vs AFRICA */}
      {t > 22.6 && t < 29.8 && at(-42, 74, <div style={{opacity: win(t, 22.7, 23.1, 29.3, 29.7)}}><Label text="GREENLAND" size={64} serif={false} spacing={3} color="#fff" stroke="#1f5fa8" /></div>, 'gl')}
      {t > 23.9 && t < 29.8 && at(14, 24, <div style={{opacity: win(t, 24.0, 24.4, 26.1, 26.4)}}><Label text="AFRICA" size={70} serif={false} spacing={3} color="#fff" stroke="#8a5a00" /></div>, 'al')}
      {pop(25.0, 26.2) > 0.001 && <div style={{position: 'absolute', left: 610, top: 720}}><Badge s={pop(25.0, 26.2)} size={52}>SAME SIZE?</Badge></div>}
      {(() => {
        const p = win(t, 26.4, 26.9, 29.2, 29.6);
        if (p <= 0) return null;
        return (
          <div style={{position: 'absolute', left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center'}}>
            <div style={{whiteSpace: 'nowrap'}}><Stamp text="14x BIGGER" p={p} color="#b3261e" size={120} rot={-6} /></div>
          </div>
        );
      })()}

      {/* DRAG Greenland */}
      {dragOn && (() => {
        const [lo, la] = grlPos();
        const o = win(t, 29.6, 29.9, 32.8, 33.2);
        return (
          <>
            {at(lo + 3, la - 3, <div style={{opacity: o, transform: `scale(${1 - 0.1 * ramp(t, 29.8, 30.0) + 0.1 * ramp(t, 32.6, 32.8)})`}}><Hand w={120} /></div>, 'hand', 'translate(-30%,-10%)')}
          </>
        );
      })()}
      {t > 32.8 && t < 37.4 && at(-25, 24.5, <div style={{opacity: win(t, 32.9, 33.3, 36.9, 37.3)}}><Label text="GREENLAND" size={40} serif={false} spacing={2} color="#fff" stroke="#1f5fa8" /></div>, 'gl2')}
      {t > 33.5 && t < 37.4 && at(-6, 0, <div style={{opacity: equatorOn}}><Label text="EQUATOR" size={46} serif={false} spacing={4} color="#fff" stroke="#7a1f14" /></div>, 'eq', 'translate(-50%,20%)')}
      {t > 33.8 && t < 37.4 && at(20, 22, <div style={{opacity: win(t, 33.9, 34.3, 36.9, 37.3)}}><Label text="AFRICA" size={72} serif={false} spacing={3} color="#fff" stroke="#8a5a00" /></div>, 'al2')}

      {/* THE NORTH LOOKS HUGE */}
      {t > 37.3 && t < 41 && (
        <>
          {at(-95, 58, <div style={{opacity: northGlow}}><Label text="CANADA" size={48} serif={false} spacing={3} color="#fff" stroke="#880e4f" /></div>, 'ca')}
          {at(85, 62, <div style={{opacity: northGlow}}><Label text="RUSSIA" size={48} serif={false} spacing={3} color="#fff" stroke="#880e4f" /></div>, 'ru')}
        </>
      )}

      {/* OUTRO */}
      {topBadge('30m', pop(42.9, 46.1), <><span style={{color: '#b3261e'}}>30,000,000</span> KM²</>, 220, '#fff7e6', 58)}
      {topBadge('eu', pop(46.4, 49.2), <><svg width={44} height={44} viewBox="0 0 40 40"><rect x={3} y={3} width={34} height={34} rx={8} fill={EU_COL} stroke={INK} strokeWidth={4} /></svg>+ MUCH OF EUROPE</>, 220, '#fff7e6', 52)}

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
