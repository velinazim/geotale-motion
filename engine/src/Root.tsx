import React from 'react';
import {Composition} from 'remotion';
import {Scene} from './episode/Scene';
import timing from './episode/timing.json';

export const Root: React.FC = () => (
  <Composition id="Episode" component={Scene} durationInFrames={Math.ceil((timing as any).duration * 30)} fps={30} width={1080} height={1920} />
);
