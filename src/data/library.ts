/**
 * How the Topics page is organised: every category from topics.ts, in five
 * groups and in the order people should meet them. Lesson pages use the same
 * order for "previous" and "next".
 */
import { topicCategories, type TopicCategory, type TopicItem } from './topics';
import { topicVideos } from './topicVideos';
import { topicScripts } from './topicScripts';
import { recordedVideos } from './recordedVideos';
import { slugify } from '../utils/slug';
import { clock, videoSeconds } from '../utils/topicVideo';

const plan: { title: string; blurb: string; topics: [slug: string, icon: string][] }[] = [
  {
    title: 'Start here',
    blurb: 'New to this? Take these four first. Most other topics build on them.',
    topics: [['cloud-fundamentals', 'cloud'], ['linux', 'terminal'], ['networking', 'hexagon'], ['git', 'git-branch']],
  },
  {
    title: 'Build on the cloud',
    blurb: 'Who can do what, how things connect, where they run and what they cost.',
    topics: [['iam', 'user'], ['cloud-networking', 'layers'], ['cloud-compute', 'box'], ['cloud-storage', 'briefcase'], ['finops', 'tag']],
  },
  {
    title: 'Web and security',
    blurb: 'How systems talk to each other, and how to keep them safe.',
    topics: [['protocols', 'refresh'], ['http-methods', 'code'], ['auth-models', 'user'], ['certificates', 'book'], ['devsecops', 'shield']],
  },
  {
    title: 'Run it in production',
    blurb: 'Keep systems fast, available and easy to understand.',
    topics: [['observability', 'chart'], ['capacity-planning', 'target'], ['disaster-recovery', 'refresh'], ['caching', 'zap'], ['messaging', 'mail']],
  },
  {
    title: 'AI in operations',
    blurb: 'Take models to production, and use AI to run systems.',
    topics: [['mlops', 'sparkle'], ['aiops', 'chart']],
  },
];

export interface Lesson { item: TopicItem; category: TopicCategory; href: string; length: string }
export interface Topic { category: TopicCategory; icon: string; href: string; lessons: Lesson[] }

export const lessonHref = (category: string, name: string) => `/learn/${category}/${slugify(name)}`;

const bySlug = new Map(topicCategories.map((c) => [c.slug, c]));
export const groups = plan.map((g) => ({
  ...g,
  topics: g.topics.map(([slug, icon]): Topic => {
    const category = bySlug.get(slug);
    if (!category) throw new Error(`library.ts: there is no topic called “${slug}”`);
    return {
      category,
      icon,
      href: `/learn/${slug}`,
      lessons: category.items.map((item) => ({
        item,
        category,
        href: lessonHref(slug, item.name),
        length: recordedVideos[item.name] ? 'Video' : clock(videoSeconds(topicVideos[item.name], item, topicScripts[item.name])),
      })),
    };
  }),
}));

export const topics = groups.flatMap((g) => g.topics);
export const lessons = topics.flatMap((t) => t.lessons);

const missing = topicCategories.filter((c) => !topics.some((t) => t.category === c));
if (missing.length) throw new Error(`library.ts: add ${missing.map((c) => c.slug).join(', ')} to a group so it shows on the Topics page`);
