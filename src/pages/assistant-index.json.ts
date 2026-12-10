import type { APIRoute } from 'astro';
import { topicCategories } from '../data/topics';
import { categories } from '../data/materials';
import { allArchitectures } from '../data/architectures';
import { site, about } from '../data/site';
import { cardId } from '../utils/slug';

/**
 * Search index for the on-site assistant. Built once at build time and
 * fetched by the chat widget only when it's opened.
 */
const cloudNames: Record<string, string> = { aws: 'AWS', azure: 'Azure', 'google-cloud': 'Google Cloud' };
const cloudIds: Record<string, string> = { aws: 'aws', azure: 'azure', 'google-cloud': 'gcp' };

const docs = [
  ...topicCategories.flatMap((cat) =>
    cat.items.map((item) => ({
      type: 'topic',
      name: item.name,
      group: cat.label,
      desc: item.desc,
      steps: item.steps,
      analogy: item.analogy,
      example: item.example,
      url: `/topics?tab=${cat.slug}#${cardId(cat.slug, item.name)}`,
    }))
  ),
  ...allArchitectures.map((a) => ({
    type: 'architecture',
    name: a.name,
    group: a.category.label,
    desc: `${a.tagline} ${a.overview}`,
    steps: a.flow,
    use: a.useWhen.join(' '),
    url: `/architectures/${a.slug}`,
  })),
  // Cloud-specific versions: "<name> on AWS" and so on, linking to that tab.
  ...allArchitectures.flatMap((a) =>
    a.clouds
      ? (['aws', 'azure', 'gcp'] as const).map((c) => {
          const cloud = { aws: 'AWS', azure: 'Azure', gcp: 'Google Cloud' }[c];
          return {
            type: 'architecture',
            name: `${a.name} on ${cloud}`,
            group: a.category.label,
            desc: `${a.tagline} Built with ${cloud} services: ${[...new Set(a.clouds![c].diagram.cols.flatMap(([, ...n]) => n.filter((x) => x[4]).map((x) => x[1])))].join(', ')}.`,
            steps: a.clouds![c].flow,
            use: a.useWhen.join(' '),
            url: `/architectures/${a.slug}?cloud=${c}`,
          };
        })
      : []
  ),
  ...categories.flatMap((cat) =>
    cat.tools.flatMap((tool) =>
      tool.services.flatMap((group) =>
        group.items.map((s) => {
          const isCloud = tool.slug in cloudNames;
          const primary = s.name.replace(/\s*\(.*\)\s*/, '').trim();
          return isCloud
            ? {
                type: 'cloud',
                name: s.name,
                cloud: cloudIds[tool.slug],
                cloudName: cloudNames[tool.slug],
                group: group.label,
                desc: s.desc,
                use: s.use,
                eq: s.eq,
                url: `/materials/${tool.slug}?q=${encodeURIComponent(primary)}`,
              }
            : {
                type: 'tool',
                name: s.name,
                tool: tool.name,
                group: group.label,
                desc: s.desc,
                use: s.use,
                cli: s.example,
                url: `/materials/${tool.slug}?q=${encodeURIComponent(s.name)}`,
              };
        })
      )
    )
  ),
];

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      profile: { ...site, about },
      docs,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
