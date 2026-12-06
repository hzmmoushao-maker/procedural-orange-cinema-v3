import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import {
  CameraRig25D,
  DepthLayer,
  FramelessLabel,
  StaggerReveal,
  useCinemaFonts,
  VoxelDissolve,
  BRAND,
} from '../ae-kit';
import {
  InfiniteVoxelFloor,
  useVoxelSprites,
  VoxelStage,
  VoxelText3D,
} from '../voxel-kit';

/**
 * Replace TOTAL_FRAMES with Math.round(audioDurationSeconds * 30).
 * Split every original film into modular worlds under ./worlds/ (<= 260 lines each)
 * and bridge them strictly with physical transitions:
 *   VoxelDissolve | PortalDive | WhipMatch | PaperTear
 * Alternate 2.5D (<CameraRig25D>) and 3D Voxel (<VoxelStage>) across seams so at most
 * ONE WebGL <ThreeCanvas> mounts at any frame.
 */
export const TOTAL_FRAMES = 300; // 10.0s starter scaffold

// Preload every HD-2D pixel sprite used inside <PixelActor3D> here (outside <ThreeCanvas>):
const VOXEL_SPRITES: string[] = [];

const StarterWorld25D: React.FC = () => (
  <CameraRig25D
    theme="paper"
    keyframes={[
      { frame: 0, x: 0, y: 0, zoom: 1.18 },
      { frame: 160, x: 0, y: 0, zoom: 1.0, ease: 'aeBrake' },
    ]}
  >
    <DepthLayer x={0} y={-24} z={0}>
      <StaggerReveal
        text="文案驱动影像"
        latinAccent="editorial cinema"
        startFrame={6}
        fontSize={92}
        color={BRAND.paperInk}
        highlightUnderline
      />
    </DepthLayer>
    <DepthLayer x={0} y={130} z={40}>
      <FramelessLabel
        index="01"
        text="去框化排版与光学微动效"
        startFrame={26}
        fontSize={38}
        theme="paper"
      />
    </DepthLayer>
  </CameraRig25D>
);

const StarterWorld3D: React.FC = () => (
  <VoxelStage
    preset="warm_atelier"
    keyframes={[
      { frame: 0, pos: [-5, 5, 11], lookAt: [0, 2, -2], fov: 38 },
      { frame: 150, pos: [4, 6, 12], lookAt: [0, 2, -2], fov: 38, ease: 'cinemaSnappy' },
    ]}
  >
    <InfiniteVoxelFloor y={-0.5} size={120} matId="cream_tile" />
    <VoxelText3D text="VOXEL WORLD" position={[0, 3.2, -3]} popStartFrame={8} />
  </VoxelStage>
);

export const MainFilm: React.FC<{ audioFile?: string }> = ({ audioFile = '' }) => {
  const fontsReady = useCinemaFonts();
  const spritesReady = useVoxelSprites(VOXEL_SPRITES);
  const frame = useCurrentFrame();

  if (!fontsReady || !spritesReady) {
    return <AbsoluteFill style={{ backgroundColor: BRAND.paper }} />;
  }

  const T1 = 140;
  const T1_DUR = 18;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.darkBg }}>
      {frame < T1 ? (
        <StarterWorld25D />
      ) : frame < T1 + T1_DUR ? (
        <VoxelDissolve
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
