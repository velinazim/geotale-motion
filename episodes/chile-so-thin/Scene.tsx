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
import {W, H, INK, makeProj, makeCam, Key, ramp, win, Mountain, Stamp, Label, Captions, SatImages, starPts} from '../lib/kit';

const P = makeProj((episode as any).proj);
const {C, X, Y} = P;
const G = geo as unknown as Record<string, any>;
const CHILE_RED = '#d8392b';

const KEYS: Key[] = [
  {t: 0, lon: -60, lat: -24, z: 21},
  {t: 0.4, lon: -60, lat: -24, z: 21},
  {t: 2.6, lon: -67.5, lat: -36.5, z: 40},
  {t: 3.5, lon: -67.5, lat: -36.5, z: 40},
  {t: 5.0, lon: -70.8, lat: -33.4, z: 130},
  {t: 7.9, lon: -70.8, lat: -33.4, z: 138},
  {t: 9.0, lon: -69, lat: -37, z: 40},
  {t: 10.1, lon: -69, lat: -37, z: 40},
  {t: 11.6, lon: -68.5, lat: -32, z: 50},
  {t: 16.8, lon: -68.5, lat: -35, z: 50},
  {t: 20.4, lon: -69, lat: -36, z: 47},
  {t: 21.3, lon: -68.5, lat: -38, z: 40},
  {t: 32.2, lon: -68.5, lat: -38, z: 42},
  {t: 33.6, lon: -73, lat: -37, z: 36},
  {t: 37.6, lon: -73, lat: -37, z: 36},
  {t: 39.6, lon: -69, lat: -21.5, z: 82},
  {t: 48.8, lon: -69, lat: -21.5, z: 86},
  {t: 50.0, lon: -67, lat: -20, z: 70},
  {t: 52.8, lon: -67, lat: -20, z: 70},
  {t: 54.2, lon: -68.5, lat: -37, z: 41},
  {t: 61.8, lon: -68.5, lat: -37, z: 44},
];

const cam = makeCam(KEYS, P);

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

  // style mix: satellite vs paper
  const paper = Math.min(ramp(t, 20.5, 21.4), 1 - ramp(t, 52.7, 53.6));
  const sat = 1 - paper;

  // fills
  const chileFillSat = 0.42 * (ramp(t, 1.2, 2.4) * (1 - ramp(t, 10.2, 11)) + ramp(t, 53.6, 54.6));
  const chileTreaty = ramp(t, 28.3, 29.3);
  const argTreaty = ramp(t, 30.0, 31.0);
  const warMode = ramp(t, 37.9, 38.8);
  const annex = ramp(t, 46.3, 47.9, Easing.out(Easing.cubic));
  const borderDraw = ramp(t, 24.8, 27.9, Easing.inOut(Easing.quad));
  const andesGlow = win(t, 16.9, 17.6, 20.3, 21.0);

  const mountainsOn = (t > 10.6 && t < 21.2) || t > 53.1;
  const andesPts: number[][] = G.ANDES_PTS.filter((_: any, i: number) => i % 2 === 0 || t < 53);
  const andesStart = t > 53 ? 53.2 : 11.2;

  const talkTreaty = t > 23.4 && t < 24.6;

  // squeeze arrows
  const squeeze = win(t, 35.2, 35.8, 37.4, 37.9);
  const pulse = Math.sin(t * 8) * 10;

  // characters entrance helper
  const enter = (start: number, end: number) => {
    const inn = spring({frame: frame - start * fps, fps, config: {damping: 11, mass: 0.7}});
    const out = ramp(t, end, end + 0.35);
    return Math.max(0, inn * (1 - out));
  };

  const charBox = (lon: number, lat: number, spec: keyof typeof CHARS, start: number, end: number, opts: {talking?: boolean; mood?: any; flip?: boolean; seed?: number; size?: number} = {}) => {
    const e = enter(start, end);
    if (e <= 0.001) return null;
    const p = S(lon, lat);
    const size = opts.size ?? 260;
    return (
      <div key={spec + start} style={{position: 'absolute', left: p.x - size / 2, top: p.y - size * 1.25, width: size, height: size * 1.35, transform: `scale(${e})`, transformOrigin: '50% 95%'}}>
        <Character spec={CHARS[spec]} frame={frame} talking={opts.talking} mood={opts.mood} flip={opts.flip} seed={opts.seed} />
      </div>
    );
  };

  // caption
  const cap = (captions as any[]).find((k) => t >= k.s - 0.02 && t < k.e + 0.05);

  const wave = (i: number) => {
    const y0 = 300 + i * 120;
    let d = `M -40 ${y0}`;
    for (let x = -40; x <= 520; x += 20) d += ` L ${x} ${y0 + Math.sin(x / 40 + t * 3 + i) * 10}`;
    return d;
  };

  return (
    <AbsoluteFill style={{backgroundColor: (bg as any).bg, overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={vb} style={{position: 'absolute', inset: 0}} preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={5 / c.z} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7 / c.z} />
          </filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width={16 / c.z} height={16 / c.z} patternTransform="rotate(45)">
            <rect width={16 / c.z} height={16 / c.z} fill={CHILE_RED} fillOpacity={0.18} />
            <rect width={6 / c.z} height={16 / c.z} fill="#ff8a7a" fillOpacity={0.55} />
          </pattern>
          <clipPath id="annexClip">
            <rect x={-30} y={Y(-24.2) - 7.5 * annex} width={60} height={8 * annex + 0.01} />
          </clipPath>
        </defs>
        {/* SENTINEL-2 satellite */}
        <g opacity={sat}>
          <SatImages s2={s2} src={staticFile} />
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#06101c" opacity={0.1 + 0.25 * ramp(t, 10.2, 11) * (1 - ramp(t, 20.3, 21))} />
          {['ARG', 'PER', 'BOL', 'BRA', 'PRY', 'URY', 'ECU', 'COL', 'VEN', 'GUY', 'SUR', 'FRA', 'FLK'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.4} vectorEffect="non-scaling-stroke" /> : null,
          )}
          <path d={G.CHL} fill="url(#hatch)" fillOpacity={Math.min(1, chileFillSat * 2.2)} />
          <path d={G.CHL} fill={CHILE_RED} fillOpacity={chileFillSat * 0.55} />
          <path d={G.CHL} fill="none" stroke="#ff4a3a" strokeWidth={9} strokeOpacity={0.55} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#neon)" />
          <path d={G.CHL} fill="none" stroke="#ffd2c8" strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {andesGlow > 0 && <path d={G.BORDER} fill="none" stroke="#ffb15c" strokeOpacity={andesGlow} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" filter="url(#neon)" />}
        </g>
        {/* paper map */}
        <g opacity={paper}>
          <rect x={c.x - W / 2 / c.z} y={c.y - H / 2 / c.z} width={W / c.z} height={H / c.z} fill="#b7cdc6" />

          {['ARG', 'PER', 'BOL', 'BRA', 'PRY', 'URY', 'ECU', 'COL', 'VEN', 'GUY', 'SUR', 'FRA', 'FLK', 'CHL'].map((k) =>
            G[k] ? <path key={k} d={G[k]} fill="#ead9b4" stroke="#8a6f4d" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null,
          )}
          {/* treaty colors */}
          <path d={G.ARG} fill="#75aadb" fillOpacity={0.85 * argTreaty * (1 - warMode * 0.6)} />
          <path d={G.CHL} fill={CHILE_RED} fillOpacity={0.85 * chileTreaty * (1 - warMode)} />
          {/* war colors */}
          <g opacity={warMode}>
            <path d={G.BOL} fill="#7fb069" fillOpacity={0.9} />
            <path d={G.PER} fill="#e9a35b" fillOpacity={0.9} />
            <path d={G.CHL_OLD} fill={CHILE_RED} fillOpacity={0.85} />
            <path d={G.LITORAL} fill="#7fb069" fillOpacity={0.9} />
            <path d={G.TARAPACA} fill="#e9a35b" fillOpacity={0.9} />
            <g clipPath="url(#annexClip)">
              <path d={G.LITORAL + G.TARAPACA} fill={CHILE_RED} fillOpacity={0.95} />
            </g>
            <path d={G.LITORAL + G.TARAPACA} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" opacity={win(t, 41.5, 42.2, 48.5, 49.3)} />
            <path d={G.BOL} fill="none" stroke="#2f6b2a" strokeWidth={6 + Math.max(0, pulse)} strokeOpacity={win(t, 49.1, 49.6, 52.2, 52.8)} vectorEffect="non-scaling-stroke" />
          </g>
          {['ARG', 'PER', 'BOL', 'CHL'].map((k) => (
            <path key={'o' + k} d={G[k]} fill="none" stroke="#5c4630" strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          {/* treaty border line */}
          <path d={G.BORDER} pathLength={1} fill="none" stroke="#7a1f14" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${borderDraw} 1`} vectorEffect="non-scaling-stroke" opacity={1 - warMode} />
          <path d={G.BORDER} pathLength={1} fill="none" stroke="#ffe08a" strokeWidth={3} strokeLinecap="round" strokeDasharray={`${borderDraw} 1`} vectorEffect="non-scaling-stroke" opacity={1 - warMode} />
        </g>
      </svg>

      {/* paper grain + vignette */}
      <AbsoluteFill style={{opacity: paper}}><Img src={staticFile('grain.png')} style={{width: W, height: H}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: paper * 0.5, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,35,10,0.55) 100%)'}} />
      <AbsoluteFill style={{opacity: sat * 0.6, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

      {/* HOOK rulers */}
      {(() => {
        const p = ramp(t, 0.9, 2.6);
        const vis = 1 - ramp(t, 3.4, 3.9);
        if (p <= 0 || vis <= 0) return null;
        const a = S(-63.5, -17.5), b = S(-63.5, -55.9);
        const yb = a.y + (b.y - a.y) * p;
        return (
          <div style={{position: 'absolute', inset: 0, opacity: vis}}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <line x1={a.x} y1={a.y} x2={a.x} y2={yb} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
              <line x1={a.x - 26} y1={a.y} x2={a.x + 26} y2={a.y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
              {p > 0.98 && <line x1={b.x - 26} y1={b.y} x2={b.x + 26} y2={b.y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
            </svg>
            <div style={{position: 'absolute', left: a.x + 30, top: (a.y + b.y) / 2, opacity: ramp(t, 1.8, 2.3), transform: 'rotate(90deg)', transformOrigin: '0 0'}}>
              <div style={{transform: 'translate(-50%,-100%)'}}><Label text="4,300 KM" size={84} serif={false} spacing={2} /></div>
            </div>
          </div>
        );
      })()}
      {(() => {
        const p = ramp(t, 4.9, 6.2);
        const vis = 1 - ramp(t, 8.0, 8.5);
        if (p <= 0 || vis <= 0) return null;
        const a = S(-71.65, -33.4), b = S(-70.0, -33.4);
        const xb = a.x + (b.x - a.x) * p;
        return (
          <div style={{position: 'absolute', inset: 0, opacity: vis}}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <line x1={a.x} y1={a.y} x2={xb} y2={a.y} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
              <line x1={a.x} y1={a.y - 28} x2={a.x} y2={a.y + 28} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
              {p > 0.98 && <line x1={b.x} y1={b.y - 28} x2={b.x} y2={b.y + 28} stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
            </svg>
            <div style={{position: 'absolute', left: (a.x + b.x) / 2, top: a.y - 140, transform: 'translateX(-50%)', opacity: ramp(t, 5.8, 6.3)}}>
              <Label text="177 KM" size={92} serif={false} spacing={2} />
            </div>
          </div>
        );
      })()}
      {t > 8.2 && t < 10.4 &&
        at(-62, -37, <div style={{transform: `scale(${spring({frame: frame - 8.25 * fps, fps, config: {damping: 8}}) * (1 - ramp(t, 9.9, 10.3))}) rotate(${Math.sin(t * 6) * 6}deg)`}}><Label text="?" size={300} color="#ffd23f" /></div>)}

      {/* ANDES mountains */}
      {mountainsOn &&
        andesPts.map((pt, i) => {
          const lon = pt[0] / C - 70, lat = -pt[1] - 30;
          const st = andesStart + i * (t > 53 ? 0.05 : 0.09);
          const s = spring({frame: frame - st * fps, fps, config: {damping: 9, mass: 0.6}});
          const fade = t > 53 ? 1 : 1 - ramp(t, 20.6, 21.2);
          const shake = andesGlow > 0.5 ? Math.sin(t * 40 + i) * 2 : 0;
          if (s <= 0.01) return null;
          const size = t > 53 ? 56 : 84;
          return at(lon + 0.35, lat, <div style={{transform: `scale(${s * fade}) translateX(${shake}px)`, transformOrigin: '50% 100%'}}><Mountain size={size} /></div>, 'm' + i, 'translate(-50%,-90%)');
        })}
      {t > 12.0 && t < 21 && at(-62.6, -26, <div style={{opacity: win(t, 12.0, 12.6, 20.3, 20.9)}}><Label text="ANDES" size={96} color="#ffe2b8" /></div>)}
      {t > 12.0 && t < 21 && at(-62.6, -28.3, <div style={{opacity: win(t, 13.2, 13.8, 20.3, 20.9)}}><Label text="up to 6,893 m" size={46} serif={false} spacing={1} color="#fff" /></div>)}

      {/* TREATY */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1881" p={win(t, 21.2, 21.8, 24.6, 25.1)} color="#3a2414" />
      </div>
      {charBox(-76.0, -37.2, 'chileDip', 21.6, 32.2, {talking: talkTreaty, mood: t > 28.4 && t < 32 ? 'happy' : 'neutral', seed: 1})}
      {charBox(-61.0, -37.2, 'argDip', 22.0, 32.2, {talking: talkTreaty, mood: t > 30 && t < 32 ? 'happy' : 'neutral', flip: true, seed: 2})}
      {t > 28.4 && t < 32.4 && at(-77.2, -42.5, <div style={{opacity: win(t, 28.4, 28.9, 31.8, 32.3)}}><Label text="CHILE" size={64} color="#fff" stroke="#7a1f14" /></div>)}
      {t > 30.0 && t < 32.4 && at(-64.5, -40.5, <div style={{opacity: win(t, 30.0, 30.5, 31.8, 32.3)}}><Label text="ARGENTINA" size={64} color="#fff" stroke="#24507a" /></div>)}
      {t > 25 && t < 28.5 && <div style={{position: 'absolute', left: 220, top: 300, opacity: win(t, 25.2, 25.7, 27.9, 28.4), width: 640, background: 'rgba(255,247,230,0.92)', border: '5px solid #3a2414', borderRadius: 18, padding: '14px 20px', textAlign: 'center', fontFamily: 'Playfair Display', fontWeight: 800, fontSize: 40, color: '#3a2414', fontStyle: 'italic', lineHeight: 1.15}}>"along the highest peaks that divide the waters"</div>}

      {/* PACIFIC */}
      {t > 32.6 && t < 38.2 && (
        <AbsoluteFill style={{opacity: win(t, 32.7, 33.4, 37.6, 38.1)}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <path key={i} d={wave(i)} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />
            ))}
          </svg>
          <div style={{position: 'absolute', left: 70, top: 700, transform: 'rotate(-90deg)', transformOrigin: '0 0'}} />
        </AbsoluteFill>
      )}
      {t > 32.8 && t < 38 && at(-80, -31, <div style={{opacity: win(t, 33.0, 33.6, 37.5, 38.0)}}><Label text="PACIFIC" size={80} color="#ffffff" stroke="#24507a" /><div style={{textAlign: 'center'}}><Label text="OCEAN" size={80} color="#ffffff" stroke="#24507a" /></div></div>)}
      {squeeze > 0 && (
        <>
          {at(-78.5 + squeeze * 2.2, -38.5, <div style={{opacity: squeeze}}><svg width={170} height={110} viewBox="0 0 170 110"><path d="M10,40 L100,40 L100,12 L160,55 L100,98 L100,70 L10,70 Z" fill="#1f5fa8" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /></svg></div>)}
          {at(-59 - squeeze * 2.2, -38.5, <div style={{opacity: squeeze, transform: 'scaleX(-1)'}}><svg width={170} height={110} viewBox="0 0 170 110"><path d="M10,40 L100,40 L100,12 L160,55 L100,98 L100,70 L10,70 Z" fill="#7a5a3c" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /></svg></div>)}
          {at(-59.6, -35.4, <div style={{transform: `scale(${squeeze})`}}><Mountain size={110} /></div>)}
        </>
      )}

      {/* WAR */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
        <Stamp text="1879" p={win(t, 40.9, 41.5, 46.0, 46.6)} color="#3a2414" />
      </div>
      {t > 39.3 && t < 52.8 && (
        <>
          {at(-72.5, -15.6, <div style={{opacity: win(t, 39.4, 39.9, 52.2, 52.7)}}><Label text="PERU" size={60} color="#fff" stroke="#8a4a14" /></div>)}
          {at(-64.5, -17.2, <div style={{opacity: win(t, 39.4, 39.9, 52.2, 52.7)}}><Label text="BOLIVIA" size={60} color="#fff" stroke="#2f6b2a" /></div>)}
          
        </>
      )}
      {t > 42.0 && t < 49.5 && (
        <>
          {at(-69.4, -23.4, <div style={{opacity: win(t, 42.1, 42.6, 48.6, 49.2)}}><Label text="ATACAMA" size={48} color="#fff3c4" stroke="#6b4a1a" spacing={4} /></div>)}
          {[[-69.8, -22.3], [-69.3, -20.6], [-70.0, -21.4], [-69.1, -22.9]].map(([lo, la], i) =>
            at(lo, la, <div style={{transform: `scale(${spring({frame: frame - (42.8 + i * 0.25) * fps, fps, config: {damping: 9}}) * (1 - ramp(t, 48.6, 49.2))})`}}>
              <svg width={44} height={44} viewBox="0 0 40 40"><polygon points="20,2 30,14 26,36 14,36 10,14" fill="#ffffff" stroke={INK} strokeWidth={3} /><line x1={20} y1={2} x2={20} y2={36} stroke="#9bb" strokeWidth={2} /></svg>
            </div>, 'n' + i),
          )}
          {at(-69.6, -22.0, <div style={{opacity: win(t, 43.0, 43.2, 44.4, 44.8), transform: `scale(${1 + Math.sin(t * 20) * 0.08})`}}>
            <svg width={230} height={230} viewBox="0 0 100 100"><polygon points={starPts(50, 50, 48, 26).replace(/,/g, ',')} fill="#ffcf33" stroke={INK} strokeWidth={3} /><polygon points={starPts(50, 50, 28, 15)} fill="#ff6b2c" /></svg>
          </div>)}
        </>
      )}
      {charBox(t < 45 ? -74.4 : interpolate(t, [45, 46.5], [-74.4, -73.4], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), t < 45 ? -24.2 : interpolate(t, [45, 46.5], [-24.2, -22.4], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), 'chileSol', 39.6, 52.4, {talking: t > 44.9 && t < 46.2, mood: t > 46.5 ? 'happy' : 'neutral', seed: 3, size: 240})}
      {charBox(-74.8, -19.0, 'peruSol', 40.0, 52.4, {mood: t > 46.4 ? 'sad' : t > 43 ? 'shock' : 'neutral', seed: 4, size: 210})}
      {charBox(-63.6, -21.2, 'bolSol', 40.3, 52.4, {mood: t > 46.4 ? 'sad' : t > 43 ? 'shock' : 'neutral', flip: true, seed: 5, size: 230})}
      {t > 49.6 && t < 52.8 &&
        at(-66.8, -20.6, <div style={{transform: `scale(${spring({frame: frame - 49.7 * fps, fps, config: {damping: 9}}) * (1 - ramp(t, 52.3, 52.7))})`}}>
          <svg width={150} height={150} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={46} fill="#fff" stroke={INK} strokeWidth={4} />
            <text x={50} y={68} textAnchor="middle" fontSize={52}>⚓</text>
            <line x1={18} y1={18} x2={82} y2={82} stroke="#d52b1e" strokeWidth={10} strokeLinecap="round" />
          </svg>
        </div>)}
      {t > 50.4 && t < 52.9 && at(-64, -12.8, <div style={{whiteSpace: 'nowrap'}}><Stamp text="LANDLOCKED" p={win(t, 50.5, 51.0, 52.3, 52.8)} color="#b3261e" size={82} rot={-8} /></div>)}

      {/* OUTRO icons */}
      {t > 54.4 && at(-77.4, -40, <div style={{transform: `scale(${spring({frame: frame - 54.5 * fps, fps, config: {damping: 9}})})`}}><svg width={150} height={110} viewBox="0 0 120 80"><path d="M4,50 Q20,30 36,50 T68,50 T100,50 T116,46" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M4,70 Q20,50 36,70 T68,70 T100,70 T116,66" stroke="#7fc8ff" strokeWidth={9} fill="none" strokeLinecap="round" /></svg></div>)}
      {t > 55.8 && at(-63.5, -28.2, <div style={{transform: `scale(${spring({frame: frame - 55.9 * fps, fps, config: {damping: 9}})})`}}>
        <svg width={150} height={130} viewBox="0 0 120 100"><circle cx={88} cy={26} r={18} fill="#ffcf33" stroke={INK} strokeWidth={4} /><path d="M4,92 Q40,50 76,72 Q96,82 116,92 Z" fill="#e9b765" stroke={INK} strokeWidth={4} /><path d="M40,92 L40,52 M40,64 L30,58 L30,48 M40,72 L50,64 L50,54" stroke="#3f7a3a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
      </div>)}
      {t > 57.3 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${spring({frame: frame - 57.4 * fps, fps, config: {damping: 10}})})`}}>
          <div style={{background: '#fff7e6', border: `6px solid ${INK}`, borderRadius: 26, padding: '22px 34px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 22}}>
            <svg width={96} height={64} viewBox="0 0 74 50"><rect width={74} height={25} fill="#fff" /><rect y={25} width={74} height={25} fill="#d52b1e" /><rect width={25} height={25} fill="#0039a6" /><polygon points={starPts(12.5, 12.5, 7, 3)} fill="#fff" /><rect width={74} height={50} fill="none" stroke={INK} strokeWidth={4} /></svg>
            <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1.05}}>THE NARROWEST<br />COUNTRY ON EARTH*</div>
          </div>
        </div>
      )}
      {t > 58.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', opacity: ramp(t, 58.5, 59)}}>
          <Label text="*for its length" size={40} serif={false} spacing={1} />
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
