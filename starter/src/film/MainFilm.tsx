import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import {
  BRAND,
  CameraRig25D,
  DepthLayer,
  FramelessLabel,
  PaperTear,
  StaggerReveal,
  useCinemaFonts,
} from '../ae-kit';
import {
  BevelMonolith,
  GalleryCycloramaWall,
  SculptedText3D,
  StudioFloor,
  StudioStage3D,
} from '../studio3d-kit';

/**
 * Replace TOTAL_FRAMES with Math.round(audioDurationSeconds * 30).
 * Split every original film into modular worlds under ./worlds/ (<= 260 lines each)
 * and bridge them strictly with physical transitions:
 *   PaperTear | PortalDive | WhipMatch | VoxelDissolve
 * Alternate 2D/2.5D (<CameraRig25D> / <IllustratedStage> / <OpticalShotFrame>) and
 * Architectural 3D (<StudioStage3D>) across seams so at most ONE WebGL <ThreeCanvas>
 * mounts at any frame.
 */
export const TOTAL_FRAMES = 300; // 10.0s V5.1 starter scaffold

const StarterWorld25D: React.FC = () => (
  <CameraRig25D
    theme="paper"
    keyframes={[
      { frame: 0, x: 0, y: 0, zoom: 1.16 },
      { frame: 160, x: 0, y: 0, zoom: 1.0, ease: 'aeBrake' },
    ]}
  >
    <DepthLayer x={0} y={-24} z={0}>
      <StaggerReveal
        text="文案驱动影像"
        latinAccent="editorial architectural cinema"
        startFrame={6}
        fontSize={92}
        color={BRAND.paperInk}
        highlightUnderline
      />
    </DepthLayer>
    <DepthLayer x={0} y={130} z={40}>
      <FramelessLabel
        index="01"
        text="去框化排版与建筑极简三维"
        startFrame={24}
        fontSize={38}
        theme="paper"
      />
    </DepthLayer>
  </CameraRig25D>
);

const StarterWorld3D: React.FC = () => (
  <StudioStage3D
    preset="gallery_daylight"
    keyframes={[
      { frame: 0, pos: [-4.5, 4.4, 12.2], lookAt: [0, 2.2, -1.6], fov: 36 },
      { frame: 160, pos: [3.2, 4.8, 11.4], lookAt: [0, 2.2, -1.6], fov: 36, ease: 'aeBrake' },
    ]}
    overlay2D={
      <div style={{ position: 'absolute', left: 96, top: 64 }}>
        <FramelessLabel
          index="02"
          text="建筑素模影棚"
          subLatin="architectural monochrome 3d"
          startFrame={10}
          fontSize={48}
          theme="paper"
          align="left"
        />
      </div>
    }
  >
    <StudioFloor variant="daylight" />
    <GalleryCycloramaWall theme="daylight" />
    <BevelMonolith position={[-2.6, 0, -1.6]} size={[1.28, 2.4, 1.28]} material="travertine" popStartFrame={4} />
    <BevelMonolith
      position={[0, 0, -1.6]}
      size={[1.28, 3.3, 1.28]}
      material="graphite_matte"
      accent="inlaid_strip"
      popStartFrame={12}
    />
    <BevelMonolith position={[2.6, 0, -1.6]} size={[1.28, 2.9, 1.28]} material="travertine" popStartFrame={20} />
    <SculptedText3D text="STUDIO" position={[0, 4.45, -1.55]} frontColor="#F25114" sideColor="#A83208" popStartFrame={16} />
  </StudioStage3D>
);

export const MainFilm: React.FC<{ audioFile?: string }> = ({ audioFile = '' }) => {
  const fontsReady = useCinemaFonts();
  const frame = useCurrentFrame();

  if (!fontsReady) {
    return <AbsoluteFill style={{ backgroundColor: BRAND.paper }} />;
  }

  const T1 = 140;
  const T1_DUR = 18;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.darkBg }}>
      {frame < T1 ? (
        <StarterWorld25D />
      ) : frame < T1 + T1_DUR ? (
        <PaperTear
          startFrame={T1}
          durationFrames={T1_DUR}
          outgoing={<StarterWorld25D />}
          incoming={
            <Sequence from={T1} layout="none">
              <StarterWorld3D />
            </Sequence>
          }
        />
      ) : (
        <Sequence from={T1} layout="none">
          <StarterWorld3D />
        </Sequence>
      )}
      {audioFile && <Audio src={staticFile(audioFile)} />}
    </AbsoluteFill>
  );
};
