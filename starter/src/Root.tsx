import React from 'react';
import { Composition } from 'remotion';
import { MainFilm, TOTAL_FRAMES } from './film/MainFilm';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainFilm"
        component={MainFilm}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ audioFile: 'audio/master.wav' }}
      />
      <Composition
        id="MainFilmSilent"
        component={MainFilm}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ audioFile: '' }}
      />
    </>
  );
};
