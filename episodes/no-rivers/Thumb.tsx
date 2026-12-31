import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import '@fontsource/montserrat/900.css';
import geoJ from './geo.json';
import s2J from './s2.json';
const G = geoJ as any, S = (s2J as any).arabia;
const Y = (lat: number) => (-Math.log(Math.tan(((45 + lat / 2) * Math.PI) / 180)) * 180) / Math.PI;
const Z = 31, CX = 40.5, CY0 = Y(23.6);
/** YouTube cover: one country, one dead river, two words. Bottom right stays free for the timestamp. */
export const Thumb: React.FC = () => {
  const river = 'M37.3,-29.6 Q40.5,-29.4 41,-27.4 T44.6,-25.6 Q47.2,-24.2 46.4,-22.2 T49.4,-19.6';
  return (
    <AbsoluteFill style={{background: '#071326', overflow: 'hidden'}}>
      <svg width={1280} height={720} viewBox={`${CX - 640 / Z} ${CY0 - 360 / Z} ${1280 / Z} ${720 / Z}`}>
        <defs><filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={0.35} /></filter><clipPath id="sa"><path d={G.SAU} /></clipPath></defs>
        <image href={staticFile('s2_world.jpg')} x={(s2J as any).world.x} y={(s2J as any).world.y} width={360} height={(s2J as any).world.h} preserveAspectRatio="none" />
        <image href={staticFile('s2_arabia.jpg')} x={S.x} y={S.y} width={S.w} height={S.h} preserveAspectRatio="none" />
        <rect x={0} y={-60} width={90} height={80} fill="#04101f" opacity={0.55} />
        <g clipPath="url(#sa)"><image href={staticFile('s2_arabia.jpg')} x={S.x} y={S.y} width={S.w} height={S.h} preserveAspectRatio="none" /><path d={G.SAU} fill="#ffb347" opacity={0.2} /></g>
        <path d={G.SAU} fill="none" stroke="#5ee7ff" strokeWidth={0.7} filter="url(#g)" /><path d={G.SAU} fill="none" stroke="#eafcff" strokeWidth={0.2} />
      </svg>
      <svg width={1280} height={720} style={{position: 'absolute'}}>
        <path d="M560,200 Q700,120 730,240 T850,330 Q960,300 950,410 T1060,440" fill="none" stroke="#0b0f18" strokeWidth={62} strokeLinecap="round" /><path d="M560,200 Q700,120 730,240 T850,330 Q960,300 950,410 T1060,440" fill="none" stroke="#38c0f2" strokeWidth={42} strokeLinecap="round" /><path d="M560,200 Q700,120 730,240 T850,330 Q960,300 950,410 T1060,440" fill="none" stroke="#c9f3ff" strokeWidth={9} strokeLinecap="round" strokeDasharray="50 46" />
        {['M750,235 L905,390', 'M905,235 L750,390'].map((d) => <React.Fragment key={d}><path d={d} stroke="#0b0f18" strokeWidth={62} strokeLinecap="round" /><path d={d} stroke="#ff3b2f" strokeWidth={38} strokeLinecap="round" /></React.Fragment>)}
      </svg>
      <div style={{position: 'absolute', left: 48, top: 150, transform: 'rotate(0deg)', fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', lineHeight: 0.92, letterSpacing: -4}}>
        <div style={{fontSize: 330, color: '#ffd23f', WebkitTextStroke: '34px #0b0f18', paintOrder: 'stroke fill'}}>0</div>
        <div style={{fontSize: 138, WebkitTextStroke: '26px #0b0f18', paintOrder: 'stroke fill'}}>RIVERS</div>
      </div>
    </AbsoluteFill>
  );
};
