import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/playfair-display/900.css';
import geoJ from './geo.json';
import capsJ from './captions.json';
import s2J from './s2.json';
import bgJ from './bg.json';
import timing from './timing.json';
import script from './script.json';
import shotsJ from './shots.json';
import {Character, CharSpec} from '../lib/Character';
import {Diagrams} from './Diagrams';
import {INK, CY, YE, RD, GR, Icon, ramp, win, pop, Tx, T, En} from './parts';

const W = 1920, H = 1080;
const G = geoJ as unknown as Record<string, string>;
const S2 = s2J as unknown as Record<string, {x: number; y: number; w: number; h: number; R: number}>;
const Y = (lat: number) => (-Math.log(Math.tan(((45 + lat / 2) * Math.PI) / 180)) * 180) / Math.PI;
const DUR = (timing as any).duration;

/* ---------- camera ---------- */
type Cam = {x: number; y: number; z: number};
const SH = (shotsJ as any).shots.map((s: any[]) => ({t: Math.max(0, T(s[0]) - 0.3), x: s[1], y: Y(s[2]), z: s[3], d: s[4] ?? 1.07}));
const zoomLerp = (a: Cam, b: Cam, p: number): Cam => {
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * p);
  const u = Math.abs(Math.log(a.z / b.z)) > 0.25 ? (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z) : p;
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z};
};
const drift = (i: number, t: number): Cam => {
  const s = SH[i], end = i + 1 < SH.length ? SH[i + 1].t : DUR;
  const k = interpolate(t, [s.t, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {x: s.x, y: s.y, z: s.z * Math.pow(s.d, k)};
};
const camAt = (t: number): Cam => {
  let i = 0;
  while (i < SH.length - 1 && t >= SH[i + 1].t) i++;
  const b = drift(i, t);
  if (i === 0) return {...b, z: b.z * (1 + 0.5 * (1 - ramp(t, 0, 0.9, Easing.out(Easing.cubic))))};
  const a = drift(i - 1, SH[i].t);
  const dist = Math.hypot(a.x - b.x, a.y - b.y), mid = 900 / Math.max(dist, 1e-6), jump = mid < Math.min(a.z, b.z) * 0.8;
  const len = Math.min(jump ? 1.7 : 1.15, (i + 1 < SH.length ? SH[i + 1].t : DUR) - SH[i].t - 0.1);
  const p = ramp(t, SH[i].t, SH[i].t + len);
  if (p >= 1) return b;
  if (!jump) return zoomLerp(a, b, p);
  const m: Cam = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: Math.max(mid, 5)};
  const wa = Math.log(a.z / m.z), wb = Math.log(b.z / m.z), q = wa / (wa + wb);
  return p < q ? zoomLerp(a, m, p / q) : zoomLerp(m, b, (p - q) / (1 - q));
};

/* ---------- countries ---------- */
type C = {id: string; code: string; flag: string; name: string; lon: number; lat: number; end: string};
const L: C[] = [
  ['s1', 'SAU', 'sa', 'SAUDI ARABIA', 45, 24, 's9'], ['k1', 'KWT', 'kw', 'KUWAIT', 47.6, 29.3, 'k5'], ['b1', 'BHR', 'bh', 'BAHRAIN', 50.55, 26.03, 'b5'],
  ['q1', 'QAT', 'qa', 'QATAR', 51.2, 25.3, 'q2'], ['u1', 'ARE', 'ae', 'UAE', 54, 24, 'u4'], ['o1', 'OMN', 'om', 'OMAN', 57, 21, 'o4'],
  ['y1', 'YEM', 'ye', 'YEMEN', 47.5, 15.8, 'y5'], ['d1', 'DJI', 'dj', 'DJIBOUTI', 42.6, 11.7, 'd3'], ['l1', 'LBY', 'ly', 'LIBYA', 17.5, 27, 'l7'],
  ['m2', 'MLT', 'mt', 'MALTA', 14.4, 35.9, 'm4'], ['c1', 'MCO', 'mc', 'MONACO', 7.42, 43.74, 'c2'], ['v1', 'VAT', 'va', 'VATICAN CITY', 12.45, 41.9, 'v3'],
  ['x1', 'MDV', 'mv', 'MALDIVES', 73.3, 3.5, 'x4'], ['z1', 'BHS', 'bs', 'THE BAHAMAS', -76.5, 24.5, 'z3'], ['n1', 'NRU', 'nr', 'NAURU', 166.93, -0.53, 'n4'],
  ['t1', 'TUV', 'tv', 'TUVALU', 179.1, -8.5, 't3'], ['w1', 'MHL', 'mh', 'MARSHALL ISLANDS', 171.2, 7.1, 'w2'], ['g1', 'KIR', 'ki', 'KIRIBATI', 173, 1.4, 'g1'],
  ['g2', 'TON', 'to', 'TONGA', 184.8, -21.2, 'g2'],
].map((a: any) => ({id: a[0], code: a[1], flag: a[2], name: a[3], lon: a[4], lat: a[5], end: a[6]}));
const TINY = new Set(['MLT', 'MCO', 'VAT', 'MDV', 'NRU', 'TUV', 'MHL', 'KIR', 'TON', 'BHR', 'BHS', 'COM']);
// moment each country is ticked off in the counter
const TICK = L.map((c) => T(c.id) + (c.id === 'd1' ? 2.6 : c.id === 'l1' ? 3 : 0.5));
const CARD_END = (i: number) => Math.min(TICK[i] + 4.6, En(L[i].end) + 0.1);

const SPEC: Record<string, CharSpec> = {
  arab: {skin: '#d9a87c', coat: '#f4efe4', trim: '#c9b48a', hat: 'none', hatColor: '#fff', hair: '#2e2118', beard: true, prop: 'none'},
  seller: {skin: '#cf9a6c', coat: '#8a5a2a', trim: '#e8c547', hat: 'wide', hatColor: '#c9a25e', hatBand: '#5a3b26', hair: '#1e1612', mustache: true, prop: 'none'},
  isl: {skin: '#a8703f', coat: '#e4572e', trim: '#ffe9c4', hat: 'none', hatColor: '#000', hair: '#1e1612', prop: 'none'},
  isl2: {skin: '#9a6438', coat: '#2a7f8f', trim: '#ffffff', hat: 'wide', hatColor: '#d9b36c', hatBand: '#8a5a2a', hair: '#1e1612', prop: 'none'},
  farmer: {skin: '#9a6438', coat: '#3f7d4a', trim: '#f2d24b', hat: 'wide', hatColor: '#d9b36c', hatBand: '#8a5a2a', hair: '#1e1612', prop: 'none'},
};

export const Scene: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / 30;
  const c = camAt(t);
  const S = (lon: number, lat: number) => ({x: (lon - c.x) * c.z + W / 2, y: (Y(lat) - c.y) * c.z + H / 2});
  const vb = `${c.x - W / 2 / c.z} ${c.y - H / 2 / c.z} ${W / c.z} ${H / c.z}`;
  const x0 = c.x - W / 2 / c.z, x1 = c.x + W / 2 / c.z, y0 = c.y - H / 2 / c.z, y1 = c.y + H / 2 / c.z;
  const vis = (m: {x: number; y: number; w: number; h: number}, dx: number) => m.x + dx < x1 && m.x + dx + m.w > x0 && m.y < y1 && m.y + m.h > y0;
  const cur = L.findIndex((k) => t >= T(k.id) - 0.2 && t < En(k.end) + 0.15);
  const pulse = 1 + 0.35 * Math.sin(t * 5);
  const on = (a: string, b: string, pa = 0, pb = 0) => win(t, T(a) + pa, T(a) + pa + 0.35, En(b) + pb - 0.25, En(b) + pb + 0.1);
  const at = (lon: number, lat: number, node: React.ReactNode, k: string, dx = 0, dy = 0) => {
    const p = S(lon, lat);
    return p.x > -500 && p.x < W + 500 && p.y > -400 && p.y < H + 400 ? <div key={k} style={{position: 'absolute', left: p.x + dx, top: p.y + dy, transform: 'translate(-50%,-50%)'}}>{node}</div> : null;
  };
  const chr = (k: string, x: number, y: number, size: number, a: number, b: number, o: any = {}) => {
    const s = pop(t, a) * (1 - ramp(t, b, b + 0.25));
    return s > 0.01 ? <div key={k + a} style={{position: 'absolute', left: x - size / 2, top: y - size * 1.3, width: size, height: size * 1.35, transform: `scale(${s})`, transformOrigin: '50% 95%'}}><Character spec={SPEC[k]} frame={frame} talking={o.talking} mood={o.mood ?? 'happy'} flip={o.flip} seed={o.seed ?? 1} /></div> : null;
  };
  /** big fact card */
  const fact = (k: string, big: string, small: string, a: number, b: number, o: {x?: number; y?: number; col?: string; size?: number} = {}) => {
    const s = pop(t, a) * (1 - ramp(t, b, b + 0.25));
    if (s < 0.01) return null;
    return (
      <div key={k} style={{position: 'absolute', left: o.x ?? 1430, top: o.y ?? 300, transform: `translate(-50%,-50%) scale(${s})`, background: 'rgba(8,14,26,0.88)', border: `6px solid ${o.col ?? YE}`, borderRadius: 28, padding: '18px 44px 22px', textAlign: 'center', boxShadow: '0 14px 40px rgba(0,0,0,0.45)'}}>
        <Tx s={o.size ?? 120} c={o.col ?? YE}>{big}</Tx>
        {small ? <Tx s={40} c="#fff">{small}</Tx> : null}
      </div>
    );
  };
  /** dashed route that draws itself, with something riding on it */
  const route = (k: string, pts: number[][], a: number, dur: number, b: number, col: string, ride?: (ang: number) => React.ReactNode, loop?: number, wd = 9) => {
    const o = win(t, a, a + 0.2, b, b + 0.3);
    if (o <= 0) return null;
    const q = pts.map((p) => S(p[0], p[1])), seg = q.slice(1).map((p, i) => Math.hypot(p.x - q[i].x, p.y - q[i].y)), tot = seg.reduce((m, v) => m + v, 0);
    const pos = (u: number) => {
      let d = u * tot, i = 0;
      while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
      const r = seg[i] ? d / seg[i] : 0;
      return {x: q[i].x + (q[i + 1].x - q[i].x) * r, y: q[i].y + (q[i + 1].y - q[i].y) * r, r: q[i + 1].x < q[i].x ? -1 : 1};
    };
    const p = ramp(t, a, a + dur), D = 'M' + q.map((v) => `${v.x},${v.y}`).join('L');
    const u = loop && t > a + dur ? 1 - Math.abs((((t - a - dur) / loop) % 2) - 1) : p;
    const back = loop && t > a + dur && ((t - a - dur) / loop) % 2 < 1;
    const e = pos(loop && t > a + dur ? 1 - Math.min(1, Math.max(0, Math.abs((((t - a - dur) / loop) % 2) - 0) <= 1 ? ((t - a - dur) / loop) % 2 : 2 - (((t - a - dur) / loop) % 2))) : u);
    return (
      <React.Fragment key={k}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
          <path d={D} pathLength={1} fill="none" stroke="rgba(5,10,20,0.75)" strokeWidth={wd + 8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p} 2`} />
          <path d={D} pathLength={1} fill="none" stroke={col} strokeWidth={wd} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p} 2`} />
          {p >= 1 && <path d={D} fill="none" stroke="#fff" strokeWidth={wd * 0.4} strokeLinecap="round" strokeDasharray="4 34" strokeDashoffset={-t * 90} />}
        </svg>
        {ride && <div style={{position: 'absolute', left: e.x, top: e.y, opacity: o, transform: `translate(-50%,-62%) scaleX(${(back ? -1 : 1) * e.r})`}}>{ride(0)}</div>}
      </React.Fragment>
    );
  };
  const pin = (lon: number, lat: number, name: string, a: number, b: number, side: 'l' | 'r' | 't' | 'b' = 'r', col = '#fff') => {
    const s = pop(t, a) * (1 - ramp(t, b, b + 0.25));
    if (s < 0.01) return null;
    const p = S(lon, lat), off = {l: 'translate(calc(-100% - 24px),-50%)', r: 'translate(24px,-50%)', t: 'translate(-50%,calc(-100% - 18px))', b: 'translate(-50%,18px)'}[side];
    return (
      <React.Fragment key={'pin' + name + a}>
        <div style={{position: 'absolute', left: p.x - 13, top: p.y - 13, width: 26, height: 26, borderRadius: 13, background: YE, border: `5px solid ${INK}`, transform: `scale(${s})`}} />
        <div style={{position: 'absolute', left: p.x, top: p.y, transform: off, opacity: Math.min(1, s)}}><Tx s={42} c={col}>{name}</Tx></div>
      </React.Fragment>
    );
  };

  /* look */
  const world = c.z < 12;
  const doneT = (i: number) => (t > T('h4') - 0.5 && t < T('r1') ? ramp(t, T('h4') + 0.7 + i * 0.13, T('h4') + 0.95 + i * 0.13) : t > T('e6') - 0.3 ? 1 : ramp(t, TICK[i], TICK[i] + 0.4));
  const hookSau = t < T('h4') - 0.2 ? 1 : 0;
  const mex = win(t, 0.5, 1.0, T('h2') + 0.2, T('h2') + 0.8), mexU = ramp(t, 0.7, 1.7);
  const mexD = {x: 45 + 102.5 + (1 - mexU) * -34, y: (1 - mexU) * -4};
  const countOn = t > T('s1') ? 1 : 0;
  const n = TICK.filter((k) => t >= k).length;
  const dim = Math.max(on('h5', 'h7'), on('t2', 't3', 0.2), on('q2', 'q2', 0.3) * 0.7, on('o4', 'o4') * 0.6);
  const cap = (capsJ as any[]).find((k) => t >= k.s - 0.02 && t < k.e + 0.05);
  const seven = on('a1', 'a1', 0.6, 0.2);
  const cut = (id: string) => { const d = t - T(id) + 0.05; return d > -0.12 && d < 0.2 ? 1 - Math.abs(d) / 0.2 : 0; };

  return (
    <AbsoluteFill style={{backgroundColor: (bgJ as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}}>
        <defs><filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7 / c.z} /></filter></defs>
        {[-360, 0, 360].flatMap((dx) => Object.keys(S2).filter((k) => vis(S2[k], dx) && (k === 'world' ? c.z < 400 : c.z > S2[k].R * 0.22)).map((k) => (
          <image key={k + dx} href={staticFile('s2_' + k + '.jpg')} x={S2[k].x + dx} y={S2[k].y} width={S2[k].w * 1.0005} height={S2[k].h} preserveAspectRatio="none" />
        )))}
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#06101c" opacity={world ? 0.3 : c.z < 1200 ? 0.16 : 0.04} />
        {c.z < 700 && [0, 360].map((dx) => (dx === 0 || x1 > 180 ? <g key={dx} transform={`translate(${dx},0)`}><path d={G.WORLD} fill="none" stroke="#fff" strokeOpacity={0.38 * (1 - ramp(c.z, 300, 700))} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /></g> : null))}
        {L.map((k, i) => {
          const a = Math.max(doneT(i) * 0.75, i === 0 ? hookSau : 0, i < 7 ? seven : 0), act = i === cur || (i === 0 && hookSau);
          if (a < 0.01 || (c.z > 1500 && TINY.has(k.code)) || c.z > 1400) return null;
          const col = act ? CY : '#38b6e8';
          return (
            <g key={k.code} transform={k.code === 'TON' ? 'translate(360,0)' : undefined}>
              <path d={G[k.code]} fill={col} fillOpacity={(act ? 0.2 : 0.3) * a * (c.z > 300 ? 0.35 : 1)} />
              {act ? <path d={G[k.code]} fill="none" stroke={CY} strokeWidth={9 * pulse} strokeOpacity={0.6} vectorEffect="non-scaling-stroke" filter="url(#neon)" /> : null}
              <path d={G[k.code]} fill="none" stroke={act ? '#d9fbff' : col} strokeWidth={act ? 3.5 : 2} strokeOpacity={a} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          );
        })}
        {/* no cloud-free satellite picture exists for these two: drawn reef + island */}
        {c.z > 1400 && [['TUV', 179.11, -8.5, 0.1, 0.115], ['KIR', 173.0, 1.42, 0.0, 0.0]].map(([k, lo, la, rx, ry]: any) => {
          if (Math.abs(c.x - lo) > 2 || Math.abs(c.y - Y(la)) > 2) return null;
          return <g key={'reef' + k}>
            {rx > 0 && <ellipse cx={lo} cy={Y(la)} rx={rx} ry={ry} fill="#1f8fb0" fillOpacity={0.5} stroke="#3fc6cf" strokeWidth={26} strokeOpacity={0.65} vectorEffect="non-scaling-stroke" />}
            <path d={G[k]} fill="none" stroke="#2fb3c4" strokeWidth={90} strokeOpacity={0.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /><path d={G[k]} fill="none" stroke="#58d8d6" strokeWidth={44} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={G[k]} fill="#4f9a55" stroke="#f3dfa6" strokeWidth={11} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>;
        })}
        {mex > 0 && <g transform={`translate(${mexD.x},${mexD.y})`} opacity={mex}><path d={G.MEX} fill="#ff4fa3" fillOpacity={0.42} stroke="#ff8cc6" strokeWidth={4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></g>}
        {t > T('d2') - 0.3 && t < En('d3') + 0.2 && <path d={G.ETH} fill={GR} fillOpacity={0.12} stroke={GR} strokeWidth={3} vectorEffect="non-scaling-stroke" />}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)'}} />

      {/* markers for countries too small to see from far away */}
      {c.z < 60 && L.map((k, i) => {
        const a = doneT(i);
        if (!TINY.has(k.code) || a < 0.01 || (t < T('h4') - 0.2)) return null;
        const act = i === cur, r = act ? 26 * pulse : 13;
        return at(k.lon, k.lat, <div style={{width: r * 2, height: r * 2, borderRadius: r, border: `5px solid ${CY}`, background: act ? 'transparent' : 'rgba(94,231,255,0.55)', transform: `scale(${Math.min(1, a * 1.2)})`}} />, 'mk' + k.code);
      })}

      {/* ===== HOOK ===== */}
      {mex > 0 && at(45, 27.5, <div style={{opacity: mex * ramp(t, 1.5, 1.9)}}><Tx s={60} c="#ff8cc6">MEXICO</Tx></div>, 'mx', 90, -60)}
      {fact('h2', '35M+', 'PEOPLE', T('h2') + 0.4, En('h2') + 0.2, {x: 1480, y: 330, col: CY})}
      {t > T('h3') && t < T('h4') && <div style={{position: 'absolute', left: 1480, top: 360, transform: `translate(-50%,-50%) scale(${pop(t, T('h3'))})`}}><Icon n="tap" w={360} t={t} /></div>}
      {fact('h4', '19', 'COUNTRIES · 0 RIVERS', T('h4') + 1.4, T('h5') - 0.15, {x: 640, y: 750, col: CY, size: 150})}
      <AbsoluteFill style={{background: '#050b16', opacity: dim * 0.62}} />
      {[['h5', 'lake', 'A LAKE UNDER THE SAND'], ['h6', 'truckpipe', 'A RIVER FOR TRUCKS'], ['h7', 'cargo', 'A SHIP FULL OF WATER']].map(([id, ic, lab], i) => {
        const s = pop(t, T(id)) * (1 - ramp(t, T('h8') - 0.3, T('h8')));
        return s > 0.01 ? (
          <div key={id} style={{position: 'absolute', left: 370 + i * 590, top: 440, transform: `translate(-50%,-50%) scale(${s}) rotate(${[-3, 1, 3][i]}deg)`, width: 520, height: 470, background: '#f3e6c6', border: `9px solid ${INK}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', boxShadow: '0 18px 50px rgba(0,0,0,0.5)'}}>
            <Icon n={ic} w={420} t={t} /><Tx s={33} c="#fff">{lab}</Tx>
          </div>
        ) : null;
      })}
      {t > T('h8') && t < En('h8') + 0.2 && (
        <>
          {at(44.35, -11.75, <Tx s={64} c="#fff">COMOROS</Tx>, 'com')}
          {fact('h8', '50 RIVERS', 'WHERE DID THEY GO?', T('h8') + 1.4, En('h8'), {x: 1400, y: 700, col: RD, size: 90})}
        </>
      )}

      {/* ===== RULE + WADIS ===== */}
      {fact('r1', 'DRY RIVERBED', 'DOES NOT COUNT', T('r1') + 1.6, T('r2') - 0.2, {x: 960, y: 260, col: RD, size: 96})}
      {fact('r2', '365 DAYS', 'OF FLOWING WATER = A RIVER', T('r2') + 0.6, En('r2'), {x: 960, y: 260, col: GR, size: 110})}
      {seven > 0 && L.slice(0, 7).map((k, i) => at(k.lon, k.lat, <div style={{transform: `scale(${pop(t, T('a1') + 0.7 + i * 0.2)})`, opacity: seven}}><Tx s={k.code === 'SAU' ? 60 : 34} c="#fff">{k.code === 'ARE' ? 'UAE' : k.name}</Tx></div>, 'nm' + i, k.code === 'BHR' ? -70 : k.code === 'QAT' ? 90 : 0, k.code === 'BHR' ? -18 : k.code === 'QAT' ? -28 : k.code === 'ARE' ? 24 : 0))}
      {fact('a3', 'WADI', 'DRY MOST OF THE YEAR', T('a3') + 0.5, En('a3'), {x: 1480, y: 260, size: 110})}

      {/* ===== SAUDI ===== */}
      {t > T('s2') && t < T('s3') && at(49.7, 26.95, <div style={{transform: `scale(${pop(t, T('s2') + 0.3)})`}}><Icon n="plant" w={300} t={t} /></div>, 'pl', -40, -150)}
      {route('sa', [[49.75, 26.9], [49.2, 26.3], [48.3, 25.6], [47.4, 25.1], [46.72, 24.68]], T('s3') + 0.4, 3.0, T('s4') - 0.1, CY, () => <Icon n="drop" w={64} t={t} />)}
      {pin(46.72, 24.68, 'RIYADH', T('s3') + 2.6, T('s4') - 0.2, 'b')}
      {fact('s3', '600 m', 'UPHILL', T('s3') + 4.4, T('s4') - 0.1, {x: 1500, y: 320})}
      {[[[49.75, 26.9], [46.72, 24.68], [43.97, 26.33]], [[38.2, 24.1], [39.6, 24.47]], [[39.1, 21.5], [40.4, 21.3], [41.5, 20]], [[41.9, 17.8], [42.5, 18.2]], [[46.72, 24.68], [44.8, 23]], [[39.1, 21.5], [38.2, 24.1]]].map((p, i) => route('net' + i, p, T('s4') + 0.2 + i * 0.2, 1.3, T('s5') - 0.2, CY, undefined, undefined, 6))}
      {fact('s4', '14,000 km', '= 2 × THE NILE', T('s4') + 1.4, T('s5') - 0.1, {x: 1470, y: 260, size: 105})}
      {t > T('s5') && t < T('s6') && <div style={{position: 'absolute', left: 960, top: 400, transform: `translate(-50%,-50%) scale(${pop(t, T('s5') + 1.4)}) rotate(${Math.sin(t * 6) * 5}deg)`}}><Tx s={300} c={YE}>?</Tx></div>}
      {fact('s7', '1980s', 'WHEAT IN THE DESERT', T('s7') + 0.4, En('s7'), {x: 1450, y: 270, col: GR})}
      {[0, 1, 2, 3, 4].map((i) => route('wh' + i, [[44, 26], [[62, 33], [56, 13], [36, 34], [33, 14], [60, 24]][i]], T('s8') + 0.8 + i * 0.18, 1.1, En('s8'), YE, () => <Icon n="wheat" w={90} t={t} />))}
      {fact('s8', 'TOP 10', 'WHEAT EXPORTER, EARLY 1990s', T('s8') + 2.0, En('s8'), {x: 960, y: 230, size: 110})}

      {/* ===== KUWAIT ===== */}
      {route('kw', [[48.02, 29.39], [48.2, 29.5], [48.42, 29.62], [48.62, 29.85], [48.5, 30.0]], T('k2') + 0.1, 2.0, T('k4') - 0.1, '#7fd4ff', () => <Icon n="dhow" w={170} t={t} />, 2.6)}
      {pin(47.98, 29.37, 'KUWAIT CITY', T('k2') + 0.2, En('k4'), 'l')}
      {pin(48.5, 30.02, 'SHATT AL-ARAB', T('k2') + 1.2, T('k4') - 0.2, 't', CY)}
      {fact('k3', '80,000', 'GALLONS A DAY', T('k3') + 0.3, T('k4') - 0.1, {x: 1520, y: 300, col: CY})}
      {t > T('k4') - 0.2 && t < En('k4') + 0.3 && (() => {
        const o = on('k4', 'k4');
        return (
          <AbsoluteFill style={{opacity: o}}>
            <AbsoluteFill style={{background: 'rgba(10,18,34,0.55)'}} />
            <svg width={W} height={H}>{Array.from({length: 90}, (_, i) => { const x = (i * 211) % 2100, y = ((t * 1500 + i * 137) % 1300) - 150; return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 80} stroke="#bfe6ff" strokeWidth={4} strokeOpacity={0.55} />; })}</svg>
            {chr('seller', 1220, 830, 330, T('k4') + 0.9, En('k4'), {talking: true})}
            <div style={{position: 'absolute', left: 1540, top: 430, transform: `translate(-50%,-50%) scale(${pop(t, T('k4') + 1.7)}) rotate(4deg)`, background: '#ffd23f', border: `9px solid ${INK}`, borderRadius: 24, padding: '14px 44px'}}><Tx s={60 + 50 * ramp(t, T('k4') + 1.8, T('k4') + 3.6)} c={RD}>{t < T('k4') + 2.4 ? '$' : t < T('k4') + 3.0 ? '$$' : '$$$'}</Tx></div>
          </AbsoluteFill>
        );
      })()}
      {fact('k5', '1950s', 'FIRST DESALINATION PLANT', T('k5') + 0.9, En('k5'), {x: 1470, y: 300})}

      {/* ===== BAHRAIN / QATAR / UAE / OMAN ===== */}
      {fact('b4', 'BAHR-AYN', '= TWO SEAS', T('b4') + 2.0, En('b4'), {x: 1480, y: 300, col: CY, size: 104})}
      {fact('b5', 'SALT', 'IS CREEPING INTO THE GROUNDWATER', T('b5') + 1.8, En('b5'), {x: 1400, y: 300, col: RD, size: 104})}
      {fact('q1', '99%', 'DESALINATED', T('q1') + 1.4, T('q2') - 0.1, {x: 1500, y: 300})}
      {on('q2', 'q2') > 0 && Array.from({length: 7}, (_, i) => {
        const a = T('q2') + 0.5 + i * 0.32, s = pop(t, a) * (1 - ramp(t, En('q2') - 0.2, En('q2') + 0.1));
        return s > 0.01 ? <div key={'tk' + i} style={{position: 'absolute', left: 300 + i * 220, top: 430, transform: `translate(-50%,-50%) scale(${s})`, textAlign: 'center'}}><Icon n="tank" w={200} t={t} p={ramp(t, a + 0.2, a + 0.9)} /><Tx s={38} c="#fff">{'DAY ' + (i + 1)}</Tx></div> : null;
      })}
      {route('ae', [[52.57, 24.12], [53.0, 23.75], [53.7, 23.25]], T('u2') + 1.5, 2.2, T('u3') - 0.1, CY, () => <Icon n="drop" w={70} t={t} />)}
      {pin(53.7, 23.22, 'LIWA DUNES', T('u2') + 3.4, T('u3') - 0.2, 'b')}
      {fact('u2', '160 km', 'OF PIPE', T('u2') + 2.0, T('u3') - 0.1, {x: 1520, y: 280})}
      {fact('u1', '3 MONTHS', 'OF WATER, IN CASE', T('u1') + 0.6, En('u1'), {x: 1450, y: 270, size: 100})}
      {fact('u4', '90 DAYS', 'FOR 1,000,000 PEOPLE', T('u4') + 1.6, En('u4'), {x: 1430, y: 290, col: CY, size: 116})}
      {on('o4', 'o4') > 0 && (
        <div style={{position: 'absolute', left: 960, top: 420, transform: `translate(-50%,-50%) scale(${pop(t, T('o4') + 0.2) * on('o4', 'o4')})`}}>
          <svg width={460} height={460} viewBox="-100 -100 200 200">
            <circle r={92} fill="#fffdf5" stroke={INK} strokeWidth={8} />
            <path d={`M0,0 L0,-80 A80,80 0 ${ramp(t, T('o4') + 2, T('o4') + 3.2) > 1 ? 1 : 0},1 ${Math.sin(Math.PI * Math.max(0.01, ramp(t, T('o4') + 2, T('o4') + 3.2))) * 80},${-Math.cos(Math.PI * Math.max(0.01, ramp(t, T('o4') + 2, T('o4') + 3.2))) * 80} Z`} fill={CY} fillOpacity={0.8} />
            {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-78} x2={0} y2={-66} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
            <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${180 * ramp(t, T('o4') + 2, T('o4') + 3.2)})`} />
            <circle r={8} fill={RD} stroke={INK} strokeWidth={4} />
          </svg>
        </div>
      )}
      {fact('o4', '30 MINUTES', 'A WEEK', T('o4') + 2.8, En('o4'), {x: 1530, y: 420, col: CY, size: 92})}

      {/* ===== YEMEN ===== */}
      {t > T('y2') && t < T('y3') && <div style={{position: 'absolute', left: 1430, top: 400, transform: `translate(-50%,-50%) scale(${pop(t, T('y2') + 1.0) * (1 - ramp(t, T('y3') - 0.4, T('y3') - 0.1))})`}}><Icon n="dam" w={620} t={t} /></div>}
      {pin(45.27, 15.4, 'MARIB', T('y2') + 1.2, T('y3') - 0.3, 'l')}
      {pin(44.2, 15.36, "SANA'A", T('y3') + 0.5, En('y4'), 'b')}
      {fact('y3', 'DEEPER', 'AND DEEPER WELLS', T('y3') + 2.0, T('y4') + 0.1, {x: 1430, y: 280, size: 100})}
      {fact('y4', 'FIRST CAPITAL', 'TO RUN DRY?', T('y4') + 1.8, En('y4'), {x: 1430, y: 280, col: RD, size: 88})}
      {t > T('y5') && t < En('y5') + 0.2 && <div style={{position: 'absolute', left: 1430, top: 420, transform: `translate(-50%,-50%) scale(${pop(t, T('y5') + 1.4) * (1 - ramp(t, En('y5') - 0.1, En('y5') + 0.15))})`, textAlign: 'center'}}><Icon n="khat" w={420} t={t} /><Tx s={90} c={GR}>KHAT</Tx></div>}

      {/* ===== DJIBOUTI ===== */}
      {route('dj', [[42.23, 10.41], [42.55, 10.85], [42.65, 11.15], [42.85, 11.4], [43.14, 11.57]], T('d2') + 0.3, 2.6, En('d3'), CY, () => <Icon n="drop" w={70} t={t} />)}
      {pin(42.23, 10.41, 'WELLS IN ETHIOPIA', T('d2') + 1.6, En('d3'), 'l', GR)}
      {pin(43.14, 11.57, 'DJIBOUTI CITY', T('d2') + 0.4, En('d3'), 'r')}
      {t > T('d3') && t < En('d3') + 0.2 && (
        <div style={{position: 'absolute', left: 1080, top: 590, opacity: on('d3', 'd3'), background: 'rgba(8,14,26,0.88)', border: `6px solid ${CY}`, borderRadius: 28, padding: '20px 36px 26px', width: 760}}>
          <Tx s={40} c="#fff">PROMISED: 100,000 m³ / DAY</Tx>
          <div style={{height: 54, borderRadius: 27, border: `5px solid #fff`, marginTop: 14, overflow: 'hidden', background: '#17253d'}}><div style={{height: '100%', width: `${interpolate(ramp(t, T('d3') + 0.5, T('d3') + 1.8) - 0.8 * ramp(t, T('d3') + 3.9, T('d3') + 4.9), [0, 1], [0, 100])}%`, background: CY}} /></div>
          <div style={{marginTop: 14, opacity: ramp(t, T('d3') + 4.2, T('d3') + 4.7)}}><Tx s={40} c={RD}>ARRIVED: ABOUT 20,000</Tx></div>
        </div>
      )}

      {/* ===== LIBYA ===== */}
      {pin(21.1, 25.8, 'SAHARA', T('l2') + 0.5, En('l2') - 0.2, 'r', YE)}
      {[[[21.1, 25.7], [21.6, 28], [20.2, 30.4], [20.07, 32.1]], [[21.1, 25.7], [19.5, 29.3], [17, 31.0], [16.59, 31.2]], [[14.4, 27.5], [14.2, 29.3], [13.6, 31.3], [13.19, 32.88]], [[23.3, 24.2], [21.1, 25.7]]].map((p, i) => route('ly' + i, p, T('l6') + 0.2 + i * 0.25, 2.2, En('l6'), CY, () => <Icon n="drop" w={56} t={t} />, undefined, 10))}
      {pin(13.19, 32.88, 'TRIPOLI', T('l6') + 2.4, En('l6'), 'l')}{pin(20.07, 32.1, 'BENGHAZI', T('l6') + 2.2, En('l6'), 'r')}{pin(16.59, 31.2, 'SIRTE', T('l6') + 2.6, En('l6'), 't')}
      {fact('l6', 'LARGEST', 'IRRIGATION PROJECT ON EARTH', T('l6') + 4.4, En('l6'), {x: 1450, y: 760, col: YE, size: 92})}
      {fact('l7', 'NO REFILL', 'THIS WATER IS A ONE-TIME DEAL', T('l7') + 2.6, En('l7'), {x: 1400, y: 270, col: RD, size: 104})}

      {/* ===== EUROPE ===== */}
      {fact('m1', '3 MORE', 'HIDING IN EUROPE', T('m1') + 1.2, En('m1'), {x: 480, y: 300, size: 104})}
      {fact('m4', 'TOP 10', 'MOST WATER-SCARCE COUNTRIES', T('m4') + 0.8, En('m4'), {x: 1400, y: 290, size: 104, col: RD})}
      {fact('c1', '2 km²', 'THE WHOLE COUNTRY', T('c1') + 1.0, T('c2') + 1.8, {x: 1480, y: 280})}
      {[[7.25, 43.95], [7.42, 44.0], [7.1, 43.8]].map((p, i) => route('mc' + i, [p, [7.424, 43.74]], T('c2') + 2.4 + i * 0.25, 1.2, En('c2'), CY, () => <Icon n="drop" w={70} t={t} />))}
      {t > T('c2') + 2 && t < En('c2') && at(7.22, 43.93, <Tx s={64} c="#fff">FRANCE</Tx>, 'frl', -200, -70)}
      {t > T('v1') && t < T('v2') && <div style={{position: 'absolute', left: 1450, top: 470, transform: `translate(-50%,-50%) scale(${pop(t, T('v1') + 1.6) * (1 - ramp(t, T('v2') - 0.35, T('v2') - 0.1))})`, textAlign: 'center'}}><Icon n="fountain" w={430} t={t} p={1} /><Tx s={70} c={CY}>× 100</Tx></div>}
      {route('va', [[12.2, 42.13], [12.3, 42.02], [12.4534, 41.9031]], T('v2') + 0.3, 1.6, T('v3') - 0.2, CY, () => <Icon n="drop" w={70} t={t} />)}
      {fact('v2', '2017', 'DROUGHT', T('v2') + 2.6, En('v2'), {x: 1470, y: 300, col: RD})}
      {t > T('v3') - 0.1 && t < En('v3') + 0.2 && <div style={{position: 'absolute', left: 1450, top: 470, transform: `translate(-50%,-50%) scale(${pop(t, T('v3')) * (1 - ramp(t, En('v3') - 0.1, En('v3') + 0.15))})`, textAlign: 'center'}}><Icon n="fountain" w={430} t={t} p={1 - ramp(t, T('v3') + 0.6, T('v3') + 1.6)} /><Tx s={70} c={RD}>ALL OFF</Tx></div>}

      {/* ===== ISLANDS ===== */}
      {fact('i1', '7 TO GO', 'ALL OF THEM IN THE OCEAN', T('i1') + 1.2, En('i1'), {x: 620, y: 780, col: CY, size: 100})}
      {fact('x1', '~1,200', 'ISLANDS', T('x1') + 1.6, En('x1'), {x: 1470, y: 300})}
      {t > T('x2') + 1.4 && t < T('x4') - 0.1 && at(73.51, 4.174, <div style={{transform: `scale(${pop(t, T('x2') + 1.6)})`}}><Icon n="fire" w={230} t={t} /></div>, 'fire', 0, -60)}
      {pin(73.51, 4.174, 'MALÉ', T('x2') + 0.5, T('x3') - 0.1, 'b')}
      {fact('x3', '100,000+', 'PEOPLE WITHOUT TAP WATER', T('x3') + 0.3, En('x3'), {x: 1420, y: 280, col: RD, size: 108})}
      {([['INDIA', 77, 20, 'plane'], ['SRI LANKA', 80.7, 7.5, 'cargo'], ['CHINA', 105, 33, 'plane']] as any[]).map(([nm, lo, la, ic], i) => (
        <React.Fragment key={nm}>
          {route('r' + nm, [[lo, la], [(lo + 73.5) / 2 + 2, (la + 4.2) / 2 + 3], [73.51, 4.18]], T('x4') + 2.6 + i * 0.5, 1.8, En('x4'), CY, () => <Icon n={ic} w={150} t={t} />)}
          {pin(lo, la, nm, T('x4') + 2.4 + i * 0.5, En('x4'), i === 1 ? 'b' : 'r')}
        </React.Fragment>
      ))}
      {t > T('x4') && t < T('x4') + 2.6 && <><div style={{position: 'absolute', left: 1440, top: 420, transform: `translate(-50%,-50%) scale(${pop(t, T('x4') + 0.6)}) rotate(${Math.sin(t * 30) * 5}deg)`}}><Icon n="bottle" w={150} t={t} /></div>{chr('isl', 1250, 700, 300, T('x4') + 0.2, T('x4') + 2.3, {mood: 'angry', talking: true})}{chr('isl2', 1640, 700, 300, T('x4') + 0.3, T('x4') + 2.3, {mood: 'angry', talking: true, flip: true, seed: 3})}</>}
      {route('bs', [[-78.0, 25.13], [-77.7, 25.18], [-77.42, 25.08]], T('z2') + 1.2, 2.0, En('z3'), t > T('z3') ? RD : CY, () => <div style={{transform: `rotate(${t > T('z3') ? Math.sin(t * 9) * 16 : 0}deg)`}}><Icon n="barge" w={210} t={t} /></div>)}
      {pin(-78.05, 25.13, 'ANDROS', T('z2') + 0.6, En('z3'), 'l')}{pin(-77.34, 25.06, 'NASSAU', T('z2') + 0.8, En('z3'), 'r')}
      {fact('z2', '54%', "OF THE CAPITAL'S WATER", T('z2') + 1.2, T('z3') - 0.1, {x: 1450, y: 740, col: CY})}
      {fact('z3', 'NO DELIVERY', '', T('z3') + 0.6, En('z3') + 0.1, {x: 1450, y: 740, col: RD, size: 90})}
      {fact('n4', '80%+', 'OF THE ISLAND MINED OUT', T('n4') + 1.4, En('n4'), {x: 1450, y: 280, col: RD})}
      {t > T('t1') && t < T('t2') && <div style={{position: 'absolute', left: 1440, top: 480, transform: `translate(-50%,-50%) scale(${pop(t, T('t1') + 1.3) * (1 - ramp(t, T('t2') - 0.35, T('t2') - 0.1))})`}}><Icon n="roof" w={640} t={t} /></div>}
      {fact('t2', '6 MONTHS', 'WITHOUT RAIN · 2011', T('t2') + 0.9, En('t2'), {x: 960, y: 400, col: RD, size: 120})}
      {t > T('t3') - 0.1 && t < En('t3') + 0.2 && (
        <div style={{opacity: on('t3', 't3')}}>
          {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 1130 + i * 330, top: 460, transform: `translate(-50%,-50%) scale(${pop(t, T('t3') + 0.9 + i * 0.3)})`}}><Icon n="bucket" w={290} t={t + i} /></div>)}
          {chr('isl', 330, 700, 280, T('t3') + 0.1, 9999, {mood: 'sad', seed: 1})}{chr('isl2', 540, 700, 280, T('t3') + 0.2, 9999, {mood: 'sad', seed: 2})}{chr('farmer', 740, 700, 220, T('t3') + 0.3, 9999, {mood: 'sad', seed: 3})}
          <div style={{position: 'absolute', left: 1295, top: 700, transform: `translate(-50%,-50%) scale(${pop(t, T('t3') + 3.0)})`}}><Tx s={54} c={RD}>FOR EVERYONE IN THE HOUSE</Tx></div>
        </div>
      )}
      {pin(171.28, 7.066, 'AIRPORT RUNWAY', T('w1') + 4.6, En('w1') + 0.1, 'b', YE)}
      {fact('g2', 'RAISED CORAL', 'RAIN SOAKS STRAIGHT IN', T('g2') + 1.6, En('g2'), {x: 1420, y: 290, size: 84})}
      {fact('g1', 'SALTY WELLS', 'AFTER ONE BIG WAVE', T('g1') + 3.4, En('g1'), {x: 1420, y: 290, col: RD, size: 92})}

      {/* ===== COMOROS + END ===== */}
      {fact('e1', '19 / 19', 'OR IS IT 20?', T('e1') + 0.6, En('e1'), {x: 640, y: 770, col: CY, size: 120})}
      {t > T('e2') && t < T('e3') - 0.2 && at(44.2, -11.35, <div style={{opacity: on('e2', 'e2')}}><Tx s={100} c={RD}>COMOROS</Tx></div>, 'co2')}
      {t > T('e3') - 0.1 && t < En('e5') + 0.2 && (
        <div style={{position: 'absolute', left: 1080, top: 130, width: 740, opacity: on('e3', 'e5'), background: 'rgba(8,14,26,0.88)', border: `6px solid ${CY}`, borderRadius: 28, padding: 26}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 8}}>
            {Array.from({length: 50}, (_, i) => {
              const k = (i * 37) % 50, dead = k < 40 ? ramp(t, T('e5') + 0.6 + k * 0.035, T('e5') + 0.9 + k * 0.035) : 0;
              return <div key={i} style={{transform: `scale(${pop(t, T('e3') + 0.5 + i * 0.03)})`}}><svg width={58} height={70} viewBox="0 0 58 70"><path d="M12,4 Q48,18 28,35 Q8,52 44,66" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M12,4 Q48,18 28,35 Q8,52 44,66" fill="none" stroke={dead > 0.5 ? '#8a6a48' : CY} strokeWidth={10} strokeLinecap="round" strokeDasharray={dead > 0.5 ? '6 12' : undefined} /></svg></div>;
            })}
          </div>
          <div style={{marginTop: 14, textAlign: 'center'}}><Tx s={56} c={t > T('e5') + 0.6 ? RD : CY}>{t > T('e5') + 0.6 ? `${50 - Math.round(40 * ramp(t, T('e5') + 0.6, T('e5') + 2.1, Easing.linear))} RIVERS LEFT` : '50 RIVERS'}</Tx></div>
        </div>
      )}
      {t > T('e4') - 0.1 && t < T('e5') + 0.3 && Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 130 + i * 130, top: 610 + (i % 2) * 50, transform: `translate(-50%,-100%) scale(${pop(t, T('e4') - 0.05 + i * 0.05)}) rotate(${86 * ramp(t, T('e4') + 0.7 + i * 0.2, T('e4') + 1.2 + i * 0.2, Easing.in(Easing.quad))}deg)`, transformOrigin: '50% 100%', opacity: 1 - ramp(t, T('e5') - 0.1, T('e5') + 0.2)}}><Icon n="tree" w={150} t={t} /></div>)}
      {['SAND', 'STONE', 'SIZE'].map((w, i) => { const s = pop(t, T('e6') + 0.05 + i * 0.42) * (1 - ramp(t, T('e7') - 0.4, T('e7') - 0.15)); return s > 0.01 ? <div key={w} style={{position: 'absolute', left: 480 + i * 480, top: 260, transform: `translate(-50%,-50%) scale(${s})`}}><Tx s={110} c={[YE, '#e8dcc8', CY][i]}>{w}</Tx></div> : null; })}
      {t > T('e7') - 0.1 && t < En('e7') + 0.3 && <>{Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: 170 + i * 200, top: 800 - (i % 2) * 40, transform: `translate(-50%,-100%) scale(${pop(t, T('e7') + 0.2 + i * 0.16)})`, transformOrigin: '50% 100%', opacity: 1 - ramp(t, En('e7'), En('e7') + 0.3)}}><Icon n="tree" w={170} t={t} /></div>)}{fact('e7', '1,400,000', 'TREES PLANTED', T('e7') + 1.7, En('e7'), {x: 960, y: 300, col: GR, size: 120})}</>}
      {t > T('e8') && t < T('e9') && at(43.9, -12, <div style={{width: 90 * pulse, height: 90 * pulse, borderRadius: 99, border: `9px solid ${RD}`, transform: `scale(${pop(t, T('e8') + 2.6)})`}} />, 'c20')}
      {fact('e8', '#20?', '', T('e8') + 4.4, En('e8'), {x: 1130, y: 760, col: RD, size: 130})}
      {t > T('e9') && <AbsoluteFill style={{background: 'rgba(5,11,22,0.55)', opacity: ramp(t, T('e9'), T('e9') + 0.5)}}>
        <div style={{position: 'absolute', left: 960, top: 420, transform: `translate(-50%,-50%) scale(${pop(t, T('e9') + 2.4)})`, textAlign: 'center'}}><div style={{display: 'flex', justifyContent: 'center'}}><Icon n="navy" w={430} t={t} /></div><Tx s={110} c={YE}>A NAVY. NO SEA.</Tx></div>
      </AbsoluteFill>}

      {/* illustrated cutaways */}
      <Diagrams t={t} frame={frame} />
      <AbsoluteFill style={{background: '#fff', opacity: 0.5 * Math.max(...['s6', 's9', 'b2', 'o2', 'l3', 'l5', 'm3', 'i2', 'n2', 'w2'].map(cut))}} />

      {/* counter + country card */}
      {countOn && t < T('e1') + 0.1 ? (
        <div style={{position: 'absolute', right: 44, top: 34, display: 'flex', gap: 5, alignItems: 'center', background: 'rgba(8,14,26,0.78)', borderRadius: 24, padding: '8px 20px', opacity: ramp(t, T('s1') + 0.3, T('s1') + 0.8)}}>
          {L.map((k, i) => <svg key={i} width={24} height={32} viewBox="0 0 24 32" style={{transform: `scale(${1 + 0.9 * win(t, TICK[i], TICK[i] + 0.15, TICK[i] + 0.25, TICK[i] + 0.6)})`}}><path d="M12,2 Q23,17 21,22 A9.5,9.5 0 0 1 3,22 Q1,17 12,2Z" fill={t >= TICK[i] ? CY : 'transparent'} stroke={t >= TICK[i] ? '#fff' : '#8fa3b8'} strokeWidth={2.2} /></svg>)}
          <div style={{marginLeft: 12}}><Tx s={38} c="#fff">{n + '/19'}</Tx></div>
        </div>
      ) : null}
      {L.map((k, i) => {
        const a = TICK[i], b = CARD_END(i);
        if (t < a || t > b + 0.4) return null;
        const x = interpolate(ramp(t, a, a + 0.4, Easing.out(Easing.back(1.4))) - ramp(t, b, b + 0.35), [0, 1], [-1000, 0]);
        return (
          <div key={'cd' + k.code} style={{position: 'absolute', left: 60 + x, top: 60, display: 'flex', alignItems: 'center', gap: 26, background: 'rgba(8,14,26,0.9)', borderLeft: `14px solid ${CY}`, borderRadius: 18, padding: '18px 40px 18px 26px'}}>
            <Img src={staticFile(`flags/${k.flag}.svg`)} style={{height: 100, borderRadius: 8, border: '3px solid #fff'}} />
            <div><Tx s={32} c={CY}>{`NO. ${i + 1}`}</Tx><Tx s={k.name.length > 12 ? 58 : 74} c="#fff">{k.name}</Tx></div>
          </div>
        );
      })}

      {/* captions */}
      {cap && (
        <div style={{position: 'absolute', left: 100, right: 100, top: 934, display: 'flex', justifyContent: 'center', gap: 16, transform: `scale(${interpolate(t - cap.s, [0, 0.1], [0.94, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`}}>
          {cap.words.map((w: any, i: number) => {
            const act = t >= w.s - 0.03 && (i === cap.words.length - 1 || t < cap.words[i + 1].s - 0.03);
            return <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 58, color: act ? YE : '#fff', WebkitTextStroke: '11px #0b0f18', paintOrder: 'stroke fill'}}>{w.w}</span>;
          })}
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: ramp(t, DUR - 0.8, DUR - 0.1)}} />
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};
