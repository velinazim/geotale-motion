import React from 'react';
import {AbsoluteFill, Img, staticFile, Easing} from 'remotion';
import {Character, CharSpec} from '../lib/Character';
import {INK, CY, YE, RD, GR, Icon, Palm, Truck, Tx, T, En, ramp, win, pop} from './parts';

const st = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const WA = '#49c4ee', SEA = '#1c6f9c', SAND = '#e3b96b', ROCK = '#b98a55';
const wave = (y: number, t: number, a = 14, l = 160, h = 1080) => {
  let d = `M-200,${y}`;
  for (let i = 0; i < 16; i++) d += ` q${l / 4},${-a} ${l / 2},0 t${l / 2},0`;
  return `${d} V${h} H-200Z`.replace('M-200', `M${-200 - ((t * 40) % l)}`);
};
const Sky: React.FC<{c?: [string, string]}> = ({c = ['#8fd3f4', '#e6f6ff']}) => <><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs><rect width={1920} height={1080} fill="url(#sky)" /></>;
const Sun = () => <circle cx={1640} cy={150} r={70} fill="#ffd75e" stroke={INK} strokeWidth={7} />;
const Cloud: React.FC<{x: number; y: number; s?: number; dark?: boolean}> = ({x, y, s = 1, dark}) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-90,30 Q-130,20 -110,-14 Q-90,-44 -56,-28 Q-34,-74 14,-56 Q44,-80 72,-42 Q120,-40 112,2 Q108,30 76,30Z" fill={dark ? '#8c9bab' : '#fff'} stroke={INK} strokeWidth={6} /></g>;
const Rain: React.FC<{t: number; x0: number; x1: number; y0: number; y1: number; n?: number}> = ({t, x0, x1, y0, y1, n = 46}) => <>{Array.from({length: n}, (_, i) => { const x = x0 + ((i * 97) % (x1 - x0)), y = y0 + ((t * 620 + i * 71) % (y1 - y0)); return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke="#2f9fd8" strokeWidth={6} strokeLinecap="round" />; })}</>;
const Lab: React.FC<{x: number; y: number; s?: number; c?: string; a: number; t: number; children: React.ReactNode}> = ({x, y, s = 52, c = '#fff', a, t, children}) => { const k = pop(t, a); return k > 0 ? <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`}}><Tx s={s} c={c}>{children}</Tx></div> : null; };
const Chr: React.FC<{spec: CharSpec; frame: number; x: number; y: number; w: number; rot?: number; flip?: boolean; mood?: any; talking?: boolean}> = ({spec, frame, x, y, w, rot = 0, flip, mood = 'happy', talking}) => <div style={{position: 'absolute', left: x - w / 2, top: y - w * 1.3, width: w, height: w * 1.35, transform: `rotate(${rot}deg)`, transformOrigin: '50% 60%'}}><Character spec={spec} frame={frame} flip={flip} mood={mood} talking={talking} seed={2} /></div>;
const DIVER: CharSpec = {skin: '#c98d62', coat: '#e9dcc0', trim: '#8a5a2a', hat: 'none', hatColor: '#000', hair: '#1e1612', beard: true, prop: 'none'};
const MAN: CharSpec = {skin: '#cf9a6c', coat: '#f4efe4', trim: '#4a8f6a', hat: 'none', hatColor: '#fff', hair: '#2e2118', beard: true, prop: 'none'};
const ISL: CharSpec = {skin: '#a8703f', coat: '#e4572e', trim: '#ffe9c4', hat: 'none', hatColor: '#000', hair: '#1e1612', prop: 'none'};

/** underground water with wells: lvl 1 = full, 0 = empty */
const Aquifer: React.FC<{t: number; lvl: number; mode: 'wheat' | 'oil' | 'plain' | 'fill'; green?: number; wells?: number}> = ({t, lvl, mode, green = 0, wells = 1}) => {
  const top = 640 + (1 - lvl) * 250;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <Sky c={green > 0.5 ? ['#7cc0e0', '#dff3ea'] : ['#ffd79a', '#fff0d2']} />
      {green < 0.5 && <Sun />}
      <path d="M0,400 Q300,330 620,392 T1240,380 T1920,396 V1080 H0Z" fill={green > 0.5 ? '#7bbf62' : SAND} {...st} />
      <path d="M0,520 Q480,480 960,516 T1920,506 V1080 H0Z" fill={ROCK} {...st} />
      <path d="M0,1000 Q960,960 1920,1000 V1080 H0Z" fill="#7d5a38" {...st} />
      <clipPath id="aq"><path d="M120,760 Q160,600 520,620 T1100,606 T1700,630 Q1840,680 1800,800 Q1760,930 1300,926 T560,936 Q140,930 120,760Z" /></clipPath>
      <path d="M120,760 Q160,600 520,620 T1100,606 T1700,630 Q1840,680 1800,800 Q1760,930 1300,926 T560,936 Q140,930 120,760Z" fill="#8d673f" />
      <g clipPath="url(#aq)"><path d={wave(top, t, 9, 200)} fill={WA} /><path d={wave(top + 90, t * 0.7, 9, 240)} fill="#2fa3d6" /></g>
      <path d="M120,760 Q160,600 520,620 T1100,606 T1700,630 Q1840,680 1800,800 Q1760,930 1300,926 T560,936 Q140,930 120,760Z" fill="none" {...st} />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 487) % 1900} cy={540 + ((i * 53) % 50)} r={5 + (i % 3) * 2} fill="#8a6238" opacity={0.6} />)}
      {mode === 'wheat' && [420, 860, 1300].map((x, i) => {
        const g = pop(t, T('s6') + 1.6 + i * 0.2) * wells;
        return g > 0 ? <g key={x}><path d={`M${x},${372} V${Math.min(910, top + 60)}`} stroke={INK} strokeWidth={26} /><path d={`M${x},${372} V${Math.min(910, top + 60)}`} stroke="#cfd8e2" strokeWidth={14} /><path d={`M${x},${Math.min(900, top + 50)} V380`} stroke={WA} strokeWidth={9} strokeDasharray="22 16" strokeDashoffset={-(-t * 160)} opacity={lvl > 0.12 ? 1 : 0} /><rect x={x - 34} y={318} width={68} height={60} rx={8} fill="#e4572e" {...st} /></g> : null;
      })}
      {mode === 'oil' && <g><path d="M900,400 L950,120 L970,120 L1020,400 M916,310 L1006,310 M930,230 L992,230 M916,310 L992,230 M1006,310 L930,230" fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" /><path d={`M960,390 V${400 + 330 * ramp(t, T('l3') - 0.2, T('l3') + 0.6, Easing.in(Easing.quad))}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />{t > T('l3') + 0.55 && t < T('l4') + 0.3 && <g>{Array.from({length: 16}, (_, i) => { const u = ((t * 1.3 + i / 16) % 1); return <circle key={i} cx={960 + (((i * 7) % 16) - 7.5) * 26 * u} cy={330 - 260 * u + 330 * u * u} r={15 - 5 * u} fill={WA} stroke={INK} strokeWidth={4} />; })}</g>}</g>}
      {mode === 'fill' && <g><path d="M1500,374 V700" stroke={INK} strokeWidth={34} /><path d="M1500,374 V700" stroke="#cfd8e2" strokeWidth={20} /><path d="M1500,380 V700" stroke={WA} strokeWidth={11} strokeDasharray="24 14" strokeDashoffset={-t * 190} /><path d="M1500,374 H1960" stroke={INK} strokeWidth={42} /><path d="M1500,374 H1960" stroke="#cfd8e2" strokeWidth={28} /></g>}
      {green > 0 && <g opacity={green}>{[200, 420, 700, 1250, 1500, 1750].map((x, i) => <g key={x} transform={`translate(${x},${392 + (i % 2) * 8}) scale(1.4)`}><path d="M-7,0 L-4,-50 L6,-50 L9,0Z" fill="#8a5a2a" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-70} rx={52} ry={30} fill="#4fae58" stroke={INK} strokeWidth={5} /></g>)}<Cloud x={420} y={120} dark s={1.3} /><Cloud x={1050} y={90} dark s={1.6} /><Cloud x={1600} y={130} dark s={1.2} /><Rain t={t} x0={250} x1={1750} y0={150} y1={380} n={70} /></g>}
    </svg>
  );
};

export const Diagrams: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const seg = (a: string, b: string, pa = 0, pb = 0) => t >= T(a) - 0.05 + pa && t < En(b) + 0.12 + pb;
  /* Saudi: ancient water, then falling */
  if (seg('s6', 's6')) return <AbsoluteFill><Aquifer t={t} lvl={1} mode="wheat" /><Lab x={960} y={790} s={84} c="#fff" a={T('s6') + 0.9} t={t}>ANCIENT WATER</Lab><Lab x={960} y={870} s={42} a={T('s6') + 2.4} t={t}>THOUSANDS OF YEARS OLD</Lab></AbsoluteFill>;
  if (seg('s9', 's9')) {
    const l = 1 - 0.92 * ramp(t, T('s9') + 0.2, T('s9') + 4.6);
    return <AbsoluteFill><Aquifer t={t} lvl={l} mode="wheat" />{[300, 540, 740, 980, 1180, 1430, 1560].map((x, i) => <div key={x} style={{position: 'absolute', left: x, top: 300, transform: `translate(-50%,-50%) rotate(${70 * ramp(t, T('s9') + 1 + i * 0.3, T('s9') + 2 + i * 0.3)}deg)`, transformOrigin: '50% 90%', filter: `saturate(${1 - 0.8 * ramp(t, T('s9') + 1, T('s9') + 3)})`}}><Icon n="wheat" w={110} t={t} /></div>)}<Lab x={960} y={170} s={130} c={RD} a={T('s9') + 2.3} t={t}>2008</Lab></AbsoluteFill>;
  }
  /* UAE: filling the hidden lake */
  if (seg('u3', 'u3')) return <AbsoluteFill><Aquifer t={t} lvl={0.1 + 0.85 * ramp(t, T('u3'), En('u3'))} mode="fill" /><Lab x={760} y={200} s={104} c={CY} a={T('u3') + 0.4} t={t}>2+ YEARS TO FILL</Lab></AbsoluteFill>;
  /* Bahrain: springs under the sea */
  if (seg('b2', 'b3')) {
    const dv = T('b3') + 0.1, p = ramp(t, dv, dv + 1.8), up = ramp(t, dv + 3.4, dv + 5.0), y = 330 + 520 * p - 520 * up;
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky /><Sun /><path d={wave(250, t, 12)} fill="#2a8fbd" stroke={INK} strokeWidth={7} /><path d={wave(480, t * 0.6, 10, 220)} fill={SEA} opacity={0.75} />
          <path d="M-10,830 Q300,780 640,826 T1240,818 T1930,836 V1090 H-10Z" fill={SAND} {...st} /><path d="M-10,930 Q480,900 960,926 T1930,920 V1090 H-10Z" fill={WA} {...st} />
          {[520, 960, 1420].map((x, k) => <g key={x}><path d={`M${x},930 L${x - 12},880 L${x + 10},850 L${x},816`} fill="none" stroke={INK} strokeWidth={24} /><path d={`M${x},934 L${x - 12},880 L${x + 10},850 L${x},812`} fill="none" stroke={WA} strokeWidth={13} />{Array.from({length: 11}, (_, i) => { const u = (t * 0.45 + i / 11 + k * 0.3) % 1; return <circle key={i} cx={x + Math.sin(u * 9 + i) * (14 + 46 * u)} cy={806 - 330 * u} r={20 - 12 * u} fill="#bdf1ff" stroke="#fff" strokeWidth={3} opacity={1 - u} />; })}</g>)}
        </svg>
        <div style={{position: 'absolute', left: 1330, top: 90 + Math.sin(t * 2) * 6}}><Icon n="dhow" w={210} t={t} /></div>
        <Lab x={360} y={420} s={64} a={T('b2') + 0.3} t={t}>SALT WATER</Lab>
        <Lab x={360} y={700} s={64} c={CY} a={T('b2') + 0.9} t={t}>FRESH WATER</Lab>
        {t > dv && <div style={{position: 'absolute', left: 0, top: 0}}><Chr spec={DIVER} frame={frame} x={1060} y={y} w={250} rot={150 * (1 - ramp(t, dv + 1.7, dv + 2.3))} mood={up > 0.8 ? 'happy' : 'neutral'} /><div style={{position: 'absolute', left: 1130, top: y - 150, transform: `scale(${0.5 + 0.7 * ramp(t, dv + 2, dv + 3.4)})`}}><svg width={110} height={130} viewBox="0 0 110 130"><path d="M40,8 L70,8 L68,30 Q104,52 98,92 Q90,124 55,124 Q20,124 12,92 Q6,52 42,30Z" fill="#a8703f" {...st} /></svg></div></div>}
      </AbsoluteFill>
    );
  }
  /* Oman: falaj cross-section */
  if (seg('o2', 'o3')) {
    const g = ramp(t, T('o2') + 0.5, T('o2') + 3.2), tun = 'M330,640 L1330,742';
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky c={['#f7c98a', '#ffeccb']} /><Sun />
          <path d="M-10,700 L-10,330 L160,190 L300,120 L430,230 L560,300 L720,420 L960,560 L1240,690 L1930,760 V1090 H-10Z" fill="#c98f55" {...st} /><path d="M300,120 L430,230 L560,300 L720,420 L560,400 L420,330Z" fill="#a8733f" />
          <path d="M-10,600 Q200,560 420,640 Q520,690 480,800 Q420,1000 -10,980Z" fill={WA} {...st} />
          {[520, 700, 880, 1060].map((x, i) => <path key={x} d={`M${x},${[284, 408, 516, 604][i]} V${640 + (x - 330) * 0.102}`} stroke={INK} strokeWidth={26} />)}{[520, 700, 880, 1060].map((x, i) => <path key={'i' + x} d={`M${x},${[290, 414, 522, 610][i]} V${640 + (x - 330) * 0.102}`} stroke="#5a3b26" strokeWidth={12} />)}
          <path d={tun} stroke={INK} strokeWidth={58} strokeLinecap="round" /><path d={tun} stroke="#5a3b26" strokeWidth={42} strokeLinecap="round" />
          <path d="M330,648 L1330,750 L1700,772" pathLength={1} fill="none" stroke={WA} strokeWidth={24} strokeLinecap="round" strokeDasharray={`${g} 2`} />{g >= 1 && <path d="M330,646 L1330,748 L1700,770" fill="none" stroke="#e9fbff" strokeWidth={6} strokeDasharray="26 44" strokeDashoffset={-t * 120} strokeLinecap="round" />}
          <path d="M1290,752 L1930,790 V1090 H1240Z" fill="#7bbf62" opacity={0.9} /><path d="M1330,750 L1720,774" stroke={WA} strokeWidth={26 * (g >= 1 ? 1 : 0)} strokeLinecap="round" />
          <Palm x={1420} y={752} s={2} /><Palm x={1800} y={778} s={2.3} />
          <rect x={1530} y={640} width={170} height={124} fill="#eed9b0" {...st} /><rect x={1594} y={690} width={44} height={74} fill="#7a4a24" {...st} /><rect x={1550} y={614} width={130} height={28} fill="#eed9b0" {...st} />
        </svg>
        <Lab x={235} y={780} s={48} a={T('o2') + 0.5} t={t}>GROUNDWATER</Lab><Lab x={880} y={840} s={60} c={CY} a={T('o2') + 2.4} t={t}>GENTLE SLOPE</Lab>
        <Lab x={930} y={180} s={78} c={YE} a={T('o3') + 0.05} t={t}>NO PUMPS. NO ENGINES.</Lab><Lab x={930} y={290} s={62} a={T('o3') + 4.6} t={t}>3,000 STILL WORK</Lab>
        <Chr spec={MAN} frame={frame} x={1790} y={1000} w={220} flip />
      </AbsoluteFill>
    );
  }
  /* Libya: oil crew hits water, green Sahara, truck in the pipe */
  if (seg('l3', 'l4')) { const gr = ramp(t, T('l4') + 0.1, T('l4') + 0.9); return <AbsoluteFill><Aquifer t={t} lvl={1} mode={gr > 0.4 ? 'plain' : 'oil'} green={gr} /><Lab x={960} y={810} s={84} a={T('l3') + 1.2} t={t}>FOSSIL WATER</Lab></AbsoluteFill>; }
  if (seg('l5', 'l5')) {
    const x = -300 + 2500 * ramp(t, T('l5') + 0.8, En('l5') + 0.6, Easing.linear);
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky c={['#ffd79a', '#fff0d2']} /><Sun /><path d="M-10,250 Q400,180 900,244 T1930,236 V1090 H-10Z" fill={SAND} {...st} /><path d="M-10,350 Q500,320 1000,350 T1930,344 V1090 H-10Z" fill={ROCK} {...st} />
          <rect x={-20} y={420} width={1960} height={420} fill="#b9b2a6" {...st} /><rect x={-20} y={466} width={1960} height={328} fill="#24384c" {...st} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={120 + i * 420} y={408} width={54} height={444} fill="#a39b8d" {...st} />)}
          <path d="M-20,776 H1940" stroke="#5f7488" strokeWidth={16} /><g transform={`translate(${x},${768 + Math.sin(t * 22) * 2}) scale(4.4)`}><Truck /></g>
          <g opacity={ramp(t, T('l5') + 1.6, T('l5') + 2)}><path d="M1700,474 V786 M1670,500 L1700,470 L1730,500 M1670,760 L1700,790 L1730,760" fill="none" stroke={YE} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></g>
        </svg>
        <Lab x={1545} y={630} s={110} c={YE} a={T('l5') + 1.8} t={t}>4 m</Lab><Lab x={760} y={180} s={64} a={T('l5') + 0.5} t={t}>THE GREAT MAN-MADE RIVER</Lab>
      </AbsoluteFill>
    );
  }
  /* Malta: rain falls through limestone */
  if (seg('m3', 'm3')) return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Sky c={['#9db4c6', '#dbe7ee']} /><Cloud x={400} y={120} s={1.6} dark /><Cloud x={980} y={90} s={1.9} dark /><Cloud x={1560} y={130} s={1.6} dark /><Rain t={t} x0={200} x1={1720} y0={170} y1={400} n={80} />
        <path d="M-10,420 L300,400 L700,414 L1200,396 L1930,420 V1090 H-10Z" fill="#efdcae" {...st} />
        {[0, 1, 2, 3].map((r) => <path key={r} d={`M-10,${520 + r * 100} L1930,${512 + r * 100}`} stroke="#cdb27a" strokeWidth={8} />)}
        {[220, 480, 760, 1040, 1330, 1620].map((x, k) => { const d = `M${x},408 L${x + 26},480 L${x - 14},560 L${x + 22},650 L${x - 8},740 L${x + 14},850`; return <g key={x}><path d={d} fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round" /><path d={d} fill="none" stroke="#8d7445" strokeWidth={14} strokeLinejoin="round" /><path d={d} fill="none" stroke={WA} strokeWidth={12} strokeLinejoin="round" strokeDasharray="34 40" strokeDashoffset={-t * 170 - k * 20} strokeLinecap="round" /></g>; })}
        <path d={wave(880 - 40 * ramp(t, T('m3'), En('m3')), t, 8, 200, 1000)} fill={WA} stroke={INK} strokeWidth={7} /><rect y={990} width={1920} height={100} fill="#a88a55" />
        <g transform="translate(1500,404)"><rect x={-90} y={-110} width={180} height={110} fill="#f3e2b8" {...st} /><path d="M-60,-110 A60,54 0 0 1 60,-110Z" fill="#d97a4a" {...st} /><rect x={-18} y={-58} width={36} height={58} fill="#4a6a8a" {...st} /></g>
      </svg>
      <Lab x={960} y={600} s={104} c={YE} a={T('m3') + 0.1} t={t}>STRAIGHT DOWN</Lab><Lab x={960} y={720} s={56} a={T('m3') + 1.6} t={t}>CRACKED LIMESTONE</Lab>
    </AbsoluteFill>
  );
  /* coral island: freshwater lens */
  if (seg('i2', 'i4')) {
    const sip = t >= T('i4') - 0.05, greed = ramp(t, T('i4') + 2.0, T('i4') + 3.6), k = 1 - 0.62 * greed, a = ramp(t, T('i2') + 1.6, T('i2') + 3.6) * k;
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky />{sip ? <Sun /> : <><Cloud x={700} y={110} s={1.4} dark /><Cloud x={1200} y={90} s={1.7} dark /><Rain t={t} x0={560} x1={1360} y0={150} y1={400} n={60} /></>}
          <path d={wave(520, t, 10)} fill={SEA} stroke={INK} strokeWidth={7} />
          <path d="M150,1090 Q260,560 520,480 Q760,404 960,404 T1400,480 Q1660,560 1770,1090Z" fill="#f0d79a" {...st} />
          {Array.from({length: 60}, (_, i) => <circle key={i} cx={420 + ((i * 331) % 1080)} cy={520 + ((i * 97) % 480)} r={5 + (i % 3) * 2} fill="#cda863" opacity={0.7} />)}
          <path d="M150,1090 Q240,760 420,560 H1500 Q1680,760 1770,1090Z" fill="#1c6f9c" opacity={0.42} />
          <path d={`M480,540 Q960,${540 - 40 * a} 1440,540 Q960,${540 + 480 * a} 480,540Z`} fill={WA} stroke="#fff" strokeWidth={6} />
          {greed > 0 && <path d={`M${960 - 150 * greed},980 Q960,${980 - 760 * greed} ${960 + 150 * greed},980Z`} fill="#155a86" stroke={INK} strokeWidth={5} />}
          {sip && <g><path d="M960,396 V620" stroke={INK} strokeWidth={38} /><path d="M960,396 V620" stroke="#e9edf2" strokeWidth={24} /><path d="M960,404 V620" stroke={greed > 0.7 ? '#155a86' : WA} strokeWidth={13} strokeDasharray="24 14" strokeDashoffset={t * 170} /><rect x={905} y={330} width={110} height={74} fill="#e4572e" {...st} /></g>}
          <Palm x={660} y={444} s={2} /><Palm x={1290} y={450} s={2.2} />
        </svg>
        <Lab x={960} y={680} s={70} c="#fff" a={T('i3') + 0.3} t={t}>{greed > 0.6 ? '' : 'FRESH WATER'}</Lab><Lab x={960} y={880} s={56} c="#bfe4f7" a={T('i2') + 3.4} t={t}>{greed > 0.4 ? '' : 'SALT WATER BELOW'}</Lab>
        {greed > 0.75 && <Lab x={960} y={800} s={96} c={RD} a={T('i4') + 3.2} t={t}>SALT!</Lab>}
        {sip && <Chr spec={ISL} frame={frame} x={1130} y={430} w={210} mood={greed > 0.6 ? 'shock' : 'happy'} flip />}
      </AbsoluteFill>
    );
  }
  /* Nauru: ballast water */
  if (seg('n2', 'n3')) {
    const sail = ramp(t, T('n2') + 0.1, T('n2') + 3.4, Easing.out(Easing.cubic)), x = -760 + 1080 * sail, fill = ramp(t, T('n2') + 4.6, T('n2') + 7), out = ramp(t, T('n3') - 0.2, En('n3') + 0.2);
    const y = 470 + Math.sin(t * 1.8) * 6 + 26 * fill * (1 - out);
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky /><Sun />
          <g transform={`translate(${x},${y})`}>
            <path d="M0,0 H1000 L930,260 H90Z" fill="#c8402f" {...st} /><path d="M100,50 H890 L850,220 H150Z" fill="#5a2a22" {...st} /><clipPath id="bal"><path d="M100,50 H890 L850,220 H150Z" /></clipPath>
            <g clipPath="url(#bal)"><path d={wave(230 - 170 * fill * (1 - 0.7 * out), t, 7, 140, 400)} fill={WA} /></g><path d="M100,50 H890 L850,220 H150Z" fill="none" {...st} />
            <rect x={60} y={-190} width={170} height={190} fill="#f4f1ea" {...st} /><rect x={90} y={-270} width={70} height={80} fill="#f3c14b" {...st} />{[80, 130, 180].map((q) => <rect key={q} x={q} y={-160} width={30} height={30} fill="#7fc4e8" stroke={INK} strokeWidth={5} />)}
            {[300, 480, 660].map((q) => <path key={q} d={`M${q},0 V-120 H${q + 110}`} fill="none" stroke={INK} strokeWidth={14} />)}
          </g>
          <path d={wave(640, t, 13)} fill={SEA} stroke={INK} strokeWidth={7} opacity={0.93} />
          <path d="M1400,1090 Q1440,620 1620,560 Q1780,520 1930,520 V1090Z" fill="#f0d79a" {...st} /><Palm x={1800} y={530} s={2.6} />
          {out > 0 && <g><path d={`M${x + 860},${y + 60} Q1360,300 1590,500`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M${x + 860},${y + 60} Q1360,300 1590,500`} fill="none" stroke={WA} strokeWidth={17} strokeDasharray="30 14" strokeDashoffset={-t * 220} strokeLinecap="round" /></g>}
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0}}><Chr spec={ISL} frame={frame} x={1650} y={590} w={230} mood={out > 0.3 ? 'happy' : 'neutral'} flip /></div>
        <Lab x={820} y={160} s={76} a={T('n2') + 3.0} t={t}>{fill > 0.3 ? 'BALLAST: FRESH WATER' : 'EMPTY SHIP = UNSTABLE SHIP'}</Lab>
      </AbsoluteFill>
    );
  }
  /* Majuro: runway as a roof */
  if (seg('w2', 'w2')) {
    const p = ramp(t, T('w2') - 0.1, En('w2') + 0.1, Easing.linear);
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <Sky c={['#8aa9bd', '#d6e6ee']} /><Cloud x={420} y={120} s={1.5} dark /><Cloud x={1400} y={110} s={1.8} dark /><path d={wave(430, t, 9)} fill="#2a8fbd" stroke={INK} strokeWidth={7} />
          <path d="M-10,600 Q960,520 1930,600 V1090 H-10Z" fill="#7bbf62" {...st} /><path d="M700,560 H1220 L1660,1090 H260Z" fill="#4c5560" {...st} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${950 - i * 3},${590 + i * i * 22} h${20 + i * 6} l${2 + i},${24 + i * 9} h${-24 - i * 8}Z`} fill="#fff" />)}
          <path d="M1230,720 Q1500,740 1640,820" stroke={WA} strokeWidth={26} fill="none" strokeLinecap="round" strokeDasharray="40 16" strokeDashoffset={-t * 160} /><ellipse cx={1740} cy={850} rx={170} ry={56} fill={WA} {...st} /><Rain t={t} x0={60} x1={1880} y0={160} y1={900} n={110} />
        </svg>
        <div style={{position: 'absolute', left: 200 + 620 * p, top: 130 + 400 * p, transform: `rotate(${10 - 8 * p}deg)`}}><Icon n="plane" w={460} t={t} /></div>
      </AbsoluteFill>
    );
  }
  return null;
};
