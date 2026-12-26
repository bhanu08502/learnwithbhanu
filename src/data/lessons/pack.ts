/**
 * Writes a topic category with everything for each concept in one place:
 * the card text, the animated video and the spoken script. pack() splits it
 * into the shapes topics.ts, topicVideos.ts and topicScripts.ts expect, and
 * fails the build if a concept's steps, scenes and lines don't line up.
 */
import type { TopicCategory, TopicItem, CategoryDiagram } from '../topics';
import type { TopicVideo, VideoStep } from '../topicVideos';
import type { TopicScript } from '../topicScripts';

export interface Concept extends TopicItem {
  /** Video actors, left to right. */
  cast: string[];
  /** One scene per step: a caption, then beats (see topicVideos.ts). */
  scenes: VideoStep[];
  hook: string;
  /** One spoken line per step. */
  say: string[];
  wrap: string;
}

export interface LessonPack {
  category: TopicCategory;
  videos: Record<string, TopicVideo>;
  scripts: Record<string, TopicScript>;
}

export function pack(input: { slug: string; label: string; intro: string; diagram?: CategoryDiagram; concepts: Concept[] }): LessonPack {
  const videos: Record<string, TopicVideo> = {};
  const scripts: Record<string, TopicScript> = {};
  const items: TopicItem[] = input.concepts.map((c) => {
    const where = `${input.slug} › ${c.name}`;
    if (c.scenes.length !== c.steps.length) throw new Error(`${where}: ${c.steps.length} steps but ${c.scenes.length} scenes`);
    if (c.say.length !== c.steps.length) throw new Error(`${where}: ${c.steps.length} steps but ${c.say.length} spoken lines`);
    for (const [caption, ...beats] of c.scenes) {
      for (const beat of beats) {
        const actors = beat.length === 3 ? [beat[0], beat[1]] : [beat[0]];
        if (actors.some((a) => a < 0 || a >= c.cast.length)) throw new Error(`${where}: scene “${caption}” uses an actor that isn't in the cast`);
      }
    }
    videos[c.name] = { cast: c.cast, steps: c.scenes };
    scripts[c.name] = { hook: c.hook, say: c.say, wrap: c.wrap };
    return { name: c.name, desc: c.desc, analogy: c.analogy, example: c.example, steps: c.steps };
  });
  return { category: { slug: input.slug, label: input.label, intro: input.intro, diagram: input.diagram, items }, videos, scripts };
}
