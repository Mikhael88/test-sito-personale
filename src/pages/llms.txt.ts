import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';

export const GET: APIRoute = async () => {
  const siteEntry = await getEntry('pages', 'site');
  const aboutEntry = await getEntry('aboutPage', 'about');
  const site = siteEntry?.data;
  const about = aboutEntry?.data;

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
    `- Sito web: https://michelefaccoli.com/`,
    `- Email: ${site?.email ?? 'info@michelefaccoli.com'}`,
    `- Telefono: ${site?.phone ?? '+39 328 619 1696'}`,
    `- Sede e area servita: ${site?.cityCountry ?? 'Brescia, Italia'} (Brescia, Lombardia, Nord Italia)`,
    `- Partita IVA: ${site?.vatNumber ?? '03695740989'}`,
    `- LinkedIn: ${site?.linkedinUrl ?? 'https://www.linkedin.com/in/michelefaccoli'}`,
    `- GitHub: ${site?.githubUrl ?? 'https://github.com/Mikhael88'}`,
    '',
  ];

  if (about) {
    lines.push('## Profilo e ambiti di intervento');
    lines.push(about.statement);
    lines.push('');
    for (const p of about.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (about.areas.length > 0) {
      lines.push(`### ${about.areasTitle}`);
      for (const area of about.areas) {
        lines.push(`- ${area}`);
      }
      lines.push('');
    }
    if (about.clients.length > 0) {
      lines.push(`### ${about.clientsTitle}`);
      lines.push(`- ${about.clients.join(', ')}`);
      lines.push('');
    }
  }

  lines.push(
    '## Pagine principali',
    `- [Home](https://michelefaccoli.com/): ${site?.siteDescription ?? ''}`,
    `- [Work](https://michelefaccoli.com/work/): ${site?.workPageLead ?? ''}`,
    `- [About](https://michelefaccoli.com/about/): ${about?.seoDescription ?? ''}`,
    `- [Blog](https://michelefaccoli.com/blog/): ${site?.blogPageLead ?? ''}`,
    `- [Materiale](https://michelefaccoli.com/materiale/): ${site?.materialePageLead ?? ''}`,
    '- [Contatti](https://michelefaccoli.com/contatti/): Un primo confronto operativo diretto sui colli di bottiglia reali tra prodotto, grafica e marketing.',
    '- [Privacy](https://michelefaccoli.com/privacy/): Informativa privacy ai sensi dell’art. 13 GDPR (nessun cookie di profilazione, font locali, statistiche anonime GoatCounter).',
    '',
    '## Progetti e Case Study (Work)',
    ...works.map(
      (w) =>
        `- [${w.data.title}](https://michelefaccoli.com/work/${w.id}/) (${w.data.sector} · ${w.data.year}): ${w.data.excerpt}`
    ),
    '',
    '## Appunti dal campo (Blog)',
    ...posts.map((p) => {
      const isoDay = p.data.date.toISOString().slice(0, 10);
      return `- [${p.data.title}](https://michelefaccoli.com/blog/${p.id}/) (${isoDay} · ${p.data.category}): ${p.data.excerpt}`;
    }),
    '',
    '## Materiale & Strumenti (GitHub)',
    ...materials.map((m) => {
      const href = m.data.linkHref.startsWith('http')
        ? m.data.linkHref
        : `https://michelefaccoli.com${m.data.linkHref}`;
      return `- [${m.data.title}](${href}) (${m.data.metaLabel}): ${m.data.excerpt}`;
    }),
    ''
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
