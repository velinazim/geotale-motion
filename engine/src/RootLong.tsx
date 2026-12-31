import React from 'react';
import {Composition, Still} from 'remotion';
import {Thumb} from './episode/Thumb';
import {Scene} from './episode/Scene';
import timing from './episode/timing.json';

export const Root: React.FC = () => (
  <>
  <Composition id="Long" component={Scene} durationInFrames={Math.ceil((timing as any).duration * 30)} fps={30} width={1920} height={1080} />
  <Still id="Thumb" component={Thumb} width={1280} height={720} />
  </>
);
