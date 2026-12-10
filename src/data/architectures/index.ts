import { appStyles } from './app-styles';
import { cloudReference } from './cloud';
import { cloudVariants } from './cloud-variants';
import { dataAi } from './data-ai';
import { resilience } from './resilience';
import type { Architecture, ArchitectureCategory } from './types';

export type { Architecture, ArchitectureCategory } from './types';

/** Attaches the AWS / Azure / Google Cloud versions of a diagram, where they exist. */
const withClouds = (c: ArchitectureCategory): ArchitectureCategory => ({
  ...c,
  items: c.items.map((a) => ({ ...a, clouds: a.clouds ?? cloudVariants[a.slug] })),
});

export const architectureCategories: ArchitectureCategory[] = [appStyles, cloudReference, dataAi, resilience].map(withClouds);

export const allArchitectures: (Architecture & { category: ArchitectureCategory })[] = architectureCategories.flatMap((category) =>
  category.items.map((a) => ({ ...a, category }))
);

export const architectureBySlug = new Map(allArchitectures.map((a) => [a.slug, a]));
