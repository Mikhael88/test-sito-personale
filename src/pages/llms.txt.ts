import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';

export const GET: APIRoute = async () => {
  const siteEntry = await getEntry('pages', 'site');
  const site = siteEntry?.data;
  const works = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );
  const materials = (await getCollection('materiale')).sort((a, b) => a.data.order - b.data.order);

  const lines: string[] = [
    `# ${site?.brandName ?? 'Michele Faccoli'}`,
    '',
    `> ${site?.siteDescription ?? 'Poliglotta digitale per PMI manifatturiere e B2B (Brescia / Nord Italia).'}`,
    '',
    `- Sito web: https://michelefaccoli.com`,
    `- Email: ${site?.email ?? 'info@michelefaccoli.com'}`,
    `- Sede: ${site?.cityCountry ?? 'Brescia, Italia'}`,
    '',
    '## Progetti e Case Study (Work)',
    ...works.map(
      (w) => `- [${w.data.title}](https://michelefaccoli.com/work/${w.id}): ${w.data.excerpt}`
    ),
    '',
    '## Appunti dal campo (Blog)',
    ...posts.map(
      (p) => `- [${p.data.title}](https://michelefaccoli.com/blog/${p.id}): ${p.data.excerpt}`
    ),
    '',
    '## Materiale & Strumenti (GitHub)',
    ...materials.map((m) => {
      const href = m.data.linkHref.startsWith('http')
        ? m.data.linkHref
        : `https://michelefaccoli.com${m.data.linkHref}`;
      return `- [${m.data.title}](${href}) (${m.data.metaLabel}): ${m.data.excerpt}`;
    }),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
