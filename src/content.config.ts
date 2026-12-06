import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pages = defineCollection({
  loader: glob({ pattern: 'site.json', base: './src/content/pages' }),
  schema: z.object({
    brandShort: z.string(),
    brandName: z.string(),
    siteTitle: z.string(),
    siteDescription: z.string(),
    locationLabel: z.string(),
    cityCountry: z.string(),
    vatNumber: z.string(),
    email: z.string(),
    phone: z.string(),
    linkedinUrl: z.string(),
    githubUrl: z.string(),
    heroLines: z.array(z.string()),
    heroBioLead: z.string(),
    heroBioHighlight: z.string(),
    heroBioTail: z.string(),
    homeArchiveLinkLabel: z.string(),
    workPageEyebrow: z.string(),
    workPageTitle: z.string(),
    workPageLead: z.string(),
    blogPageEyebrow: z.string(),
    blogPageTitle: z.string(),
    blogPageLead: z.string(),
    materialePageEyebrow: z.string(),
    materialePageTitle: z.string(),
    materialePageLead: z.string(),
    comparatorTitle: z.string(),
    comparatorMeshImage: z.string(),
    comparatorMeshAlt: z.string(),
    comparatorRenderImage: z.string(),
    comparatorRenderAlt: z.string(),
    comparatorCaption: z.string(),
    footerCtaTitle: z.string(),
    footerCtaSub: z.string(),
  }),
});

const aboutPage = defineCollection({
  loader: glob({ pattern: 'about.json', base: './src/content/pages' }),
  schema: z.object({
    seoTitle: z.string(),
    seoDescription: z.string(),
    statement: z.string(),
    portraitImage: z.string(),
    portraitAlt: z.string(),
    portraitCaption: z.string(),
    portraitLinkLabel: z.string(),
    paragraphs: z.array(z.string()),
    territoryLabel: z.string(),
    territoryValue: z.string(),
    areasTitle: z.string(),
    areas: z.array(z.string()),
    clientsTitle: z.string(),
    clients: z.array(z.string()),
  }),
});

const contactPage = defineCollection({
  loader: glob({ pattern: 'contatti.json', base: './src/content/pages' }),
  schema: z.object({
    seoTitle: z.string(),
    seoDescription: z.string(),
    title: z.string(),
    note: z.string(),
    formAction: z.string(),
    labelName: z.string(),
    placeholderName: z.string(),
    labelCompany: z.string(),
    placeholderCompany: z.string(),
    labelContact: z.string(),
    placeholderContact: z.string(),
    labelMessage: z.string(),
    placeholderMessage: z.string(),
    privacyText: z.string(),
    submitLabel: z.string(),
    bandBig: z.string(),
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    featured: z.boolean().default(false),
    status: z.enum(['pubblicato', 'ricerca']).default('pubblicato'),
    category: z.enum(['3d', 'video', 'pipeline']),
    sector: z.string(),
    tagsLine: z.string(),
    year: z.string(),
    accentColor: z.string().default('#6E6A61'),
    excerpt: z.string(),
    lead: z.string(),
    overview: z.string(),
    coverImage: z.string(),
    coverVideo: z.string().optional(),
    details: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
        href: z.string().optional(),
      })
    ),
    gallery: z.array(
      z.object({
        type: z.enum(['img', 'video']).default('img'),
        src: z.string(),
        poster: z.string().optional(),
        alt: z.string(),
      })
    ),
    story: z.array(
      z.object({
        label: z.string(),
        text: z.string(),
      })
    ),
    outcomes: z.array(z.string()),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    readingTime: z.string(),
    category: z.enum(['pipeline', 'video', 'metodo']),
    excerpt: z.string(),
    lead: z.string(),
    coverImage: z.string().optional(),
    coverVideo: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const materiale = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/materiale' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    featured: z.boolean().default(false),
    category: z.enum(['github', 'gumroad', 'workflow']),
    metaLabel: z.string(),
    version: z.string(),
    excerpt: z.string(),
    coverImage: z.string().optional(),
    codeSnippet: z.string().optional(),
    linkLabel: z.string(),
    linkHref: z.string(),
  }),
});

export const collections = { pages, aboutPage, contactPage, work, blog, materiale };
