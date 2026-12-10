import type { TopicVideo } from '../data/topicVideos';

/** Seconds a step scene stays on screen: time for each animated beat, plus a pause to read. */
export const stepSeconds = (beats: number) => Math.max(4.5, 2.4 + beats * 1.05);

export const TITLE_SECONDS = 4;
export const RECAP_SECONDS = 8;

/** Total length of a topic video: title, one scene per step, and the recap. */
export const videoSeconds = (v: TopicVideo) =>
  TITLE_SECONDS + v.steps.reduce((n, [, ...beats]) => n + stepSeconds(beats.length), 0) + RECAP_SECONDS;
