import type { TopicVideo } from '../data/topicVideos';

/**
 * Seconds a step scene stays on screen: long enough for every animated beat,
 * and long enough to read the step's subtitle (about 3.3 words a second).
 */
export const stepSeconds = (beats: number, text = '') => {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return Math.max(4.5, 2.4 + beats * 1.05, 1.8 + words / 3.3);
};

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** The key-takeaway scene: time to read the summary and the real-world example. */
export const takeawaySeconds = (desc: string, example = '') => Math.max(6, 2 + (words(desc) + words(example)) / 3.3);

export const TITLE_SECONDS = 5;
export const RECAP_SECONDS = 9;

/** Total length of a topic video: title, one scene per step, and the recap. */
export const videoSeconds = (v: TopicVideo, steps: string[] = [], desc = '', example = '') =>
  TITLE_SECONDS +
  v.steps.reduce((n, [, ...beats], i) => n + stepSeconds(beats.length, steps[i]), 0) +
  takeawaySeconds(desc, example) +
  RECAP_SECONDS;
