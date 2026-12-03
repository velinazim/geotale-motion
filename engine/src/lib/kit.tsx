import React from 'react';
import {interpolate, Easing} from 'remotion';
import {starPts} from './Character';
export {starPts};

export const W = 1080, H = 1920;
export const INK = '#2a1f17';

/** Map units: X = (lon - lon0) * cos(lat0), Y = -(lat - lat0). Same units as pipeline/geo.py. */
export function makeProj(proj: {lon0: number; lat0: number}) {
  const C = Math.cos((proj.lat0 * Math.PI) / 180);
  return {C, X: (lon: number) => (lon - proj.lon0) * C, Y: (lat: number) => -(lat - proj.lat0), lon: (x: number) => x / C + proj.lon0, lat: (y: number) => -y + proj.lat0};
}

/** Camera keyframes: t (seconds), lon, lat, z (pixels per map unit). Eased cubic, log-interpolated zoom. */
export type Key = {t: number; lon: number; lat: number; z: number};
export function makeCam(KEYS: Key[], P: ReturnType<typeof makeProj>) {
  return (t: number) => {
    let i = 0;
    while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const p = interpolate(t, [a.t, b.t], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    return {
      x: P.X(a.lon + (b.lon - a.lon) * p),
      y: P.Y(a.lat + (b.lat - a.lat) * p),
      z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * p),
    };
  };
}

export const ramp = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const win = (t: number, a: number, b: number, c: number, d: number) => Math.min(ramp(t, a, b), 1 - ramp(t, c, d));

export const Mountain: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{overflow: 'visible'}}>
    <path d="M4,78 L50,6 L96,78 Z" fill="#7a5a3c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M50,6 L96,78 L60,78 Z" fill="#5e4329" />
    <path d="M36,28 L50,6 L64,28 L57,24 L50,32 L43,24 Z" fill="#fbfbf8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

export const Stamp: React.FC<{text: string; p: number; color?: string; size?: number; rot?: number}> = ({text, p, color = '#2a1f17', size = 200, rot = -4}) => {
  if (p <= 0) return null;
  const s = interpolate(p, [0, 0.5, 1], [2.2, 0.92, 1]);
  return (
    <div style={{fontFamily: 'Playfair Display', fontWeight: 900, fontSize: size, color, transform: `scale(${s}) rotate(${rot}deg)`, opacity: Math.min(1, p * 3), textShadow: '0 6px 0 rgba(0,0,0,0.25)', WebkitTextStroke: '8px #fff8ea', paintOrder: 'stroke fill', letterSpacing: 4}}>
      {text}
    </div>
  );
};

export const Label: React.FC<{text: string; size?: number; color?: string; serif?: boolean; spacing?: number; stroke?: string}> = ({text, size = 54, color = '#fff', serif = true, spacing = 8, stroke = 'rgba(0,0,0,0.55)'}) => (
  <div style={{fontFamily: serif ? 'Playfair Display' : 'Montserrat', fontWeight: 900, fontSize: size, color, letterSpacing: spacing, whiteSpace: 'nowrap', WebkitTextStroke: `${Math.round(size / 9)}px ${stroke}`, paintOrder: 'stroke fill'}}>
    {text}
  </div>
);


/** Word-by-word caption block (captions.json from pipeline/caps.py). */
export const Captions: React.FC<{captions: any[]; t: number; top?: number}> = ({captions, t, top = 1240}) => {
  const cap = captions.find((k) => t >= k.s - 0.02 && t < k.e + 0.05);
  if (!cap) return null;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', transform: `scale(${interpolate(t - cap.s, [0, 0.09, 0.18], [0.85, 1.06, 1], {extrapolateRight: 'clamp'})})`}}>
      {cap.words.map((w: any, i: number) => {
        const active = t >= w.s - 0.03 && (i === cap.words.length - 1 || t < cap.words[i + 1].s - 0.03);
        return (
          <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 82, color: active ? '#ffd23f' : '#ffffff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)', letterSpacing: 1}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/** Sentinel-2 mosaics (pipeline/sat.py) as SVG images in map units; draw inside the map <svg>. */
export const SatImages: React.FC<{s2: any; src: (f: string) => string}> = ({s2, src}) => (
  <>
    {Object.keys(s2).map((k) => (
      <image key={k} href={src('s2_' + k + '.jpg')} x={s2[k].x} y={s2[k].y} width={s2[k].w} height={s2[k].h} preserveAspectRatio="none" />
    ))}
  </>
);
