// Approximate mouth poses for the bundled draft takes, in media seconds.
type Pose = 'rest' | 'open' | 'round' | 'wide' | 'closed' | 'teeth';
type Cue = readonly [start: number, pose: Pose];

const cues: Record<string, readonly Cue[]> = {
  'de-melk': [[0.09, 'teeth'], [0.17, 'open'], [0.36, 'closed'], [0.49, 'wide'], [0.74, 'open'], [0.92, 'rest']],
  '00D-A-1': [[0.1, 'round'], [0.19, 'open'], [0.46, 'closed'], [0.55, 'open'], [0.76, 'rest']],
  '00D-A-2': [[0.09, 'closed'], [0.24, 'wide'], [0.47, 'open'], [0.65, 'closed'], [0.76, 'rest']],
  '00D-A-3': [[0.08, 'closed'], [0.21, 'round'], [0.57, 'closed'], [0.71, 'rest']],
  '00D-A-4': [[0.1, 'teeth'], [0.27, 'wide'], [0.46, 'teeth'], [0.71, 'rest']],
};

export function pronunciationPose(taskId: string, seconds: number): Pose {
  let mouth: Pose = 'rest';
  for (const [start, pose] of cues[taskId] ?? []) {
    if (start > seconds) break;
    mouth = pose;
  }
  return mouth;
}
