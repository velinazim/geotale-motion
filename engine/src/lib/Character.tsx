import React from 'react';

export type Hat = 'tophat' | 'bicorne' | 'kepi' | 'cone' | 'crown' | 'wide' | 'none';
export type CharSpec = {
  skin: string;
  coat: string;
  trim: string;
  hat: Hat;
  hatColor: string;
  hatBand?: string;
  hair: string;
  mustache?: boolean;
  beard?: boolean;
  flag?: string[][]; // array of stripes, each [color] ; special 'chile'
  flagType?: 'h' | 'v' | 'chile' | 'nordic'; // nordic: stripes = [field, cross, inner cross?]
  prop?: 'scroll' | 'flag' | 'none';
};

const INK = '#2a1f17';

const Flag: React.FC<{stripes: string[]; type: 'h' | 'v' | 'chile' | 'nordic'; wave: number}> = ({stripes, type, wave}) => {
  const w = 74, h = 50;
  const skew = Math.sin(wave) * 4;
  return (
    <g transform={`translate(0,0) skewY(${skew})`}>
      {type === 'nordic' ? (
        <>
          <rect x={0} y={0} width={w} height={h} fill={stripes[0]} />
          <rect x={21} y={0} width={10} height={h} fill={stripes[1]} />
          <rect x={0} y={20} width={w} height={10} fill={stripes[1]} />
          {stripes[2] && <rect x={23.5} y={0} width={5} height={h} fill={stripes[2]} />}
          {stripes[2] && <rect x={0} y={22.5} width={w} height={5} fill={stripes[2]} />}
        </>
      ) : type === 'chile' ? (
        <>
          <rect x={0} y={0} width={w} height={h / 2} fill="#ffffff" />
          <rect x={0} y={h / 2} width={w} height={h / 2} fill="#d52b1e" />
          <rect x={0} y={0} width={h / 2} height={h / 2} fill="#0039a6" />
          <polygon points={starPts(h / 4, h / 4, 7, 3)} fill="#fff" />
        </>
      ) : type === 'h' ? (
        stripes.map((c, i) => <rect key={i} x={0} y={(i * h) / stripes.length} width={w} height={h / stripes.length + 0.5} fill={c} />)
      ) : (
        stripes.map((c, i) => <rect key={i} x={(i * w) / stripes.length} y={0} width={w / stripes.length + 0.5} height={h} fill={c} />)
      )}
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

export function starPts(cx: number, cy: number, R: number, r: number) {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? R : r;
    p.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return p.join(' ');
}

export const Character: React.FC<{
  spec: CharSpec;
  frame: number;
  talking?: boolean;
  mood?: 'happy' | 'sad' | 'neutral' | 'shock';
  flip?: boolean;
  seed?: number;
}> = ({spec, frame, talking = false, mood = 'neutral', flip = false, seed = 0}) => {
  const f = frame + seed * 17;
  const bob = Math.sin(f / 7) * 3;
  const blinkPhase = (f + seed * 31) % 95;
  const blink = blinkPhase < 4;
  const mouthOpen = talking && Math.floor(f / 4) % 2 === 0;
  const armWave = spec.prop === 'flag' ? Math.sin(f / 5) * 10 : Math.sin(f / 9) * 4;
  const eyeRy = blink ? 1.5 : mood === 'shock' ? 12 : 10;
  return (
    <svg viewBox="0 0 200 270" width="100%" height="100%" style={{overflow: 'visible'}}>
      <g transform={flip ? 'translate(200,0) scale(-1,1)' : undefined}>
        <ellipse cx={100} cy={258} rx={58} ry={10} fill="rgba(0,0,0,0.28)" />
        <g transform={`translate(0,${bob})`}>
          {/* legs */}
          <rect x={74} y={228} width={20} height={26} rx={7} fill={INK} />
          <rect x={106} y={228} width={20} height={26} rx={7} fill={INK} />
          {/* body */}
          <path d="M58,160 Q100,140 142,160 L150,234 Q100,246 50,234 Z" fill={spec.coat} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M100,152 L88,190 L100,236 L112,190 Z" fill={spec.trim} stroke={INK} strokeWidth={3} />
          <circle cx={100} cy={200} r={3.5} fill={INK} />
          <circle cx={100} cy={216} r={3.5} fill={INK} />
          {/* back arm */}
          <ellipse cx={52} cy={196} rx={12} ry={26} fill={spec.coat} stroke={INK} strokeWidth={4} transform="rotate(12 52 196)" />
          <circle cx={47} cy={222} r={9} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
          {/* front arm + prop */}
          <g transform={`rotate(${-20 + armWave} 148 170)`}>
            {spec.prop === 'flag' && spec.flag && (
              <g transform="translate(152,82)">
                <line x1={4} y1={0} x2={4} y2={112} stroke="#5b3a1e" strokeWidth={6} strokeLinecap="round" />
                <g transform="translate(7,2)">
                  <Flag stripes={spec.flag[0]} type={spec.flagType ?? 'h'} wave={f / 6} />
                </g>
              </g>
            )}
            {spec.prop === 'scroll' && (
              <g transform="translate(150,170) rotate(20)">
                <rect x={-6} y={-22} width={40} height={44} rx={4} fill="#f4ead2" stroke={INK} strokeWidth={3.5} />
                <line x1={2} y1={-10} x2={26} y2={-10} stroke="#8a6f4d" strokeWidth={3} />
                <line x1={2} y1={0} x2={26} y2={0} stroke="#8a6f4d" strokeWidth={3} />
                <line x1={2} y1={10} x2={20} y2={10} stroke="#8a6f4d" strokeWidth={3} />
                <circle cx={26} cy={18} r={6} fill="#b23a2e" />
              </g>
            )}
            <ellipse cx={150} cy={190} rx={12} ry={26} fill={spec.coat} stroke={INK} strokeWidth={4} />
            <circle cx={152} cy={214} r={9} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
          </g>
          {/* head */}
          <g transform={`rotate(${Math.sin(f / 11) * 2.5} 100 150)`}>
            <circle cx={100} cy={96} r={66} fill={spec.skin} stroke={INK} strokeWidth={5} />
            {/* ears */}
            <circle cx={35} cy={104} r={11} fill={spec.skin} stroke={INK} strokeWidth={4} />
            <circle cx={165} cy={104} r={11} fill={spec.skin} stroke={INK} strokeWidth={4} />
            <circle cx={100} cy={96} r={63} fill={spec.skin} />
            {/* hair sides */}
            <path d="M40,88 Q42,52 70,40 L60,92 Z" fill={spec.hair} />
            <path d="M160,88 Q158,52 130,40 L140,92 Z" fill={spec.hair} />
            {spec.beard && <path d="M44,112 Q52,170 100,168 Q148,170 156,112 Q140,150 100,150 Q60,150 44,112 Z" fill={spec.hair} />}
            {/* cheeks */}
            <ellipse cx={64} cy={124} rx={11} ry={7} fill="#f08a7a" opacity={0.55} />
            <ellipse cx={136} cy={124} rx={11} ry={7} fill="#f08a7a" opacity={0.55} />
            {/* brows */}
            {mood === 'sad' ? (
              <>
                <path d="M66,78 L88,86" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                <path d="M134,78 L112,86" stroke={INK} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d={mood === 'shock' ? 'M66,74 Q77,66 88,74' : 'M66,82 Q77,76 88,82'} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d={mood === 'shock' ? 'M112,74 Q123,66 134,74' : 'M112,82 Q123,76 134,82'} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
              </>
            )}
            {/* eyes */}
            <ellipse cx={78} cy={102} rx={7.5} ry={eyeRy} fill={INK} />
            <ellipse cx={122} cy={102} rx={7.5} ry={eyeRy} fill={INK} />
            {!blink && <circle cx={80} cy={98} r={2.5} fill="#fff" />}
            {!blink && <circle cx={124} cy={98} r={2.5} fill="#fff" />}
            {/* nose */}
            <ellipse cx={100} cy={118} rx={7} ry={5} fill="#d9876f" />
            {/* mustache */}
            {spec.mustache && <path d="M100,126 Q84,120 70,132 Q86,136 100,130 Q114,136 130,132 Q116,120 100,126 Z" fill={spec.hair} stroke={INK} strokeWidth={2} />}
            {/* mouth */}
            {mood === 'shock' || mouthOpen ? (
              <ellipse cx={100} cy={142} rx={mood === 'shock' ? 12 : 10} ry={mood === 'shock' ? 15 : 9} fill="#5a1f1a" stroke={INK} strokeWidth={3} />
            ) : mood === 'sad' ? (
              <path d="M86,148 Q100,136 114,148" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            ) : (
              <path d="M86,138 Q100,152 114,138" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            )}
            {/* hats */}
            {spec.hat === 'tophat' && (
              <g>
                <ellipse cx={100} cy={44} rx={62} ry={12} fill={spec.hatColor} stroke={INK} strokeWidth={5} />
                <path d="M62,44 L66,-28 Q100,-36 134,-28 L138,44 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <rect x={64} y={22} width={72} height={12} fill={spec.hatBand ?? '#7a1f1f'} />
              </g>
            )}
            {spec.hat === 'bicorne' && (
              <g>
                <path d="M22,56 Q100,-34 178,56 Q100,36 22,56 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <circle cx={100} cy={26} r={11} fill={spec.hatBand ?? '#d52b1e'} stroke={INK} strokeWidth={3} />
                <circle cx={100} cy={26} r={5} fill="#fff" />
              </g>
            )}
            {spec.hat === 'cone' && (
              <g>
                <path d="M30,54 Q100,70 170,54 L104,-30 Q100,-36 96,-30 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <path d="M52,38 Q100,50 148,38" stroke={spec.hatBand ?? '#8a5a2a'} strokeWidth={5} fill="none" />
                <path d="M74,10 Q100,18 126,10" stroke={spec.hatBand ?? '#8a5a2a'} strokeWidth={5} fill="none" />
                <circle cx={100} cy={-34} r={9} fill={spec.hatBand ?? '#8a5a2a'} stroke={INK} strokeWidth={3} />
              </g>
            )}
            {spec.hat === 'crown' && (
              <g>
                <path d="M56,48 L50,4 L74,24 L100,-8 L126,24 L150,4 L144,48 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <rect x={56} y={38} width={88} height={12} fill={spec.hatBand ?? '#c8302a'} stroke={INK} strokeWidth={3} />
                <circle cx={100} cy={-8} r={7} fill={spec.hatBand ?? '#c8302a'} stroke={INK} strokeWidth={2.5} />
              </g>
            )}
            {spec.hat === 'wide' && (
              <g>
                <ellipse cx={100} cy={46} rx={86} ry={14} fill={spec.hatColor} stroke={INK} strokeWidth={5} />
                <path d="M60,46 L66,0 Q100,-10 134,0 L140,46 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <rect x={62} y={30} width={76} height={10} fill={spec.hatBand ?? '#3a2414'} />
              </g>
            )}
            {spec.hat === 'kepi' && (
              <g>
                <path d="M52,52 L58,-4 Q100,-14 142,-4 L148,52 Z" fill={spec.hatColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <rect x={52} y={36} width={96} height={14} fill={spec.hatBand ?? '#1d2b5c'} stroke={INK} strokeWidth={3} />
                <path d="M48,52 Q100,72 160,50 L160,58 Q100,82 46,60 Z" fill={INK} />
                <circle cx={100} cy={20} r={7} fill="#e8c547" stroke={INK} strokeWidth={2.5} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};

export const CHARS: Record<string, CharSpec> = {
  chileDip: {skin: '#f2c9a0', coat: '#1f2f57', trim: '#ffffff', hat: 'tophat', hatColor: '#1b1b1f', hatBand: '#d52b1e', hair: '#3b2a1e', mustache: true, prop: 'scroll'},
  argDip: {skin: '#efc29a', coat: '#4c4f57', trim: '#75aadb', hat: 'tophat', hatColor: '#2b2b30', hatBand: '#75aadb', hair: '#5a3b26', beard: true, prop: 'scroll'},
  chileSol: {skin: '#f0c49b', coat: '#24366b', trim: '#d52b1e', hat: 'kepi', hatColor: '#c8302a', hatBand: '#1d2b5c', hair: '#2e2118', mustache: true, prop: 'flag', flag: [[]], flagType: 'chile'},
  bolSol: {skin: '#c98d62', coat: '#3f6b3a', trim: '#f2d24b', hat: 'kepi', hatColor: '#d33b2c', hatBand: '#f2d24b', hair: '#1e1612', prop: 'flag', flag: [['#d52b1e', '#f9e300', '#007934']], flagType: 'h'},
  peruSol: {skin: '#d29a6c', coat: '#f2ede2', trim: '#d91023', hat: 'kepi', hatColor: '#d91023', hatBand: '#ffffff', hair: '#1e1612', mustache: true, prop: 'flag', flag: [['#d91023', '#ffffff', '#d91023']], flagType: 'v'},
};
