import type { TopicVideo } from '../data/topicVideos';
import type { TopicScript } from '../data/topicScripts';

const words = (t = '') => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** Seconds to say a line at a relaxed, conversational pace (about 2.6 words a second). */
export const speakSeconds = (text = '') => words(text) / 2.6;

/** A step scene: long enough for every animated beat, and to say the step's line. */
export const stepSeconds = (beats: number, text = '') => Math.max(4.5, 2.4 + beats * 1.05, 1.5 + speakSeconds(text));

/** The title scene: the opening line. */
export const titleSeconds = (hook = '') => Math.max(5, 1.5 + speakSeconds(hook));

/** The takeaway scene: the closing line, plus time to read where you'll see it. */
export const takeawaySeconds = (wrap: string, example = '') => Math.max(6, 2 + speakSeconds(wrap) + words(example) / 6);

export const RECAP_SECONDS = 9;

interface Item {
  steps: string[];
  desc: string;
  example: string;
}

/** Total length of a topic video: title, one scene per step, takeaway and recap. */
export const videoSeconds = (v: TopicVideo, item: Item, script?: TopicScript) =>
  titleSeconds(script?.hook) +
  v.steps.reduce((n, [, ...beats], i) => n + stepSeconds(beats.length, script?.say[i] ?? item.steps[i]), 0) +
  takeawaySeconds(script?.wrap ?? item.desc, item.example) +
  RECAP_SECONDS;

/** 84 → "1:24" */
export const clock = (secs: number) => {
  const s = Math.round(secs);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Scripts spell some names out so they're pronounced properly; in writing they need their real names. */
export const written = (s: string) => s.replace(/\bthe S S command\b/g, 'the ss command').replace('alt S V C', 'alt-svc').replace(/\bA B test/g, 'A/B test').replace(/\bHTTP ([123])\b/g, 'HTTP/$1');
