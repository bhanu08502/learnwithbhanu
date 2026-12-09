export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Stable element id for a topic card, used for deep links. */
export const cardId = (categorySlug: string, name: string) => `topic-${categorySlug}-${slugify(name)}`;
