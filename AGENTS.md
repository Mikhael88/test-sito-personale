# AGENTS.md — Nuovo Sito Michele Faccoli (Astro + Pages CMS)

Istruzioni operative per gli agenti AI che lavorano su questo repository.

## Progetto e Posizionamento

- Sito personale di **Michele Faccoli** (`https://michelefaccoli.com`) — Poliglotta digitale per PMI manifatturiere e B2B (Brescia / Nord Italia in presenza + ibrido).
- Fonte di verità strategica e tecnica: [SPEC-NUOVO-SITO.md](file:///c:/Users/morga/dev/SITO-STATICO/SPEC-NUOVO-SITO.md).
- Repo GitHub: `Mikhael88/test-sito-personale` (branch di sviluppo v2: `feat/sito-v2-astro`; backup v1 locale: `archive/v1-static-3d`).

## Stack Tecnico

- **Astro statico**: zero framework JS lato client (niente React/Vue/Svelte). Solo HTML semantico, CSS editoriale e minimo JS vanilla per il toggle tema chiaro/scuro e il menu mobile.
- **Pages CMS** (`.pages.yml`): pannello web visuale per modificare testi delle pagine, foto/video e pubblicare *Appunti dal campo* senza toccare codice.
- **Deploy**: GitHub Pages tramite GitHub Actions (`npm run build` -> `dist/`) sul dominio personalizzato `michelefaccoli.com` (`public/CNAME`).

## Regole Critiche (NON VIOLARE)

1. **Separazione Contenuti / Codice:** tutti i testi editabili delle 4 pagine principali e gli *Appunti dal campo* devono vivere in `src/content/` (Markdown / YAML / JSON), **MAI** cablati dentro componenti `.astro`.
2. **File vietati in git (INVIOLABILI — mantenere in `.gitignore`):**
   - `assets/img/card-ai-picco.svg`
   - `assets/img/card-ai-test.svg`
   - `modelli-3d.blend`
   - `modelli-3d.blend1`
   - `.env`
3. **Branch archivio v1:** `archive/v1-static-3d` (locale) conserva lo snapshot completo del vecchio sito statico 3D — non modificarlo né eliminarlo.
4. **Asset e Design System (Anti-AI-Slop):**
   - Font locali GDPR-safe: `Funnel Display` e `Funnel Sans` in `public/fonts/*.woff2`.
   - Favicon e dominio: `public/favicon.svg` e `public/CNAME` (`michelefaccoli.com`).
   - Design system **"Luce & Materia"** (definito in Stitch e validato in `wireframe-preview/`): minimalismo editoriale + pannelli in vetro satinato su fondale diffusivo (`#FAF9F6` + orb champagne/seta in light, `#0E1118` notte-ardesia in dark) con accenti blu notte `#1A2238` (light) / `#DCE4FF` (dark) e contrasti WCAG AA.
   - **Elementi eliminati / vietati:** Hero 3D (`three.js` / GLB), marquee scorrevoli, animazioni Lottie, card neon o generiche da template SaaS, menu a tendina budget/preventivatore nel form, CDN esterni (Tailwind CDN, Google Fonts CDN, icone esterne).
5. **Strategia Pull implicita e rispetto clienti attivi (INVIOLABILI):**
   - **Mai chiedere esplicitamente** nel copy pubblico contratti part-time, retainer, giornate fisse a settimana, *"niente lavori spot"* o *"giornata di prova"*. La continuità nel tempo deve emergere come scelta ovvia dell'imprenditore grazie alla scarsità reale (poche aziende seguite in profondità) e alla natura continua dei flussi di lavoro in reparto.
   - **Mai contrapporre** il lavoro svolto con clienti reali (es. DND Martinelli, Bausola, Heltyair) a presunti metodi *"nuovi con l'AI"* che possano sminuire o far apparire superati flussi tuttora attivi. Il ruolo dell'AI va raccontato separatamente in positivo.
6. **Dati legali e servizi preservati:**
   - P.IVA `03695740989` · Email `info@michelefaccoli.com` · Tel `+39 328 619 1696` · Sede `Brescia, Italia`
   - LinkedIn: `https://www.linkedin.com/in/michelefaccoli`
   - Form contatti: `https://formsubmit.co/info@michelefaccoli.com` (honeypot `_honey` + consenso privacy obbligatorio verso `/privacy`, massimo 4 campi umani).
   - Analytics no-cookie: `<script data-goatcounter="https://michelefaccoli.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
7. **Architettura Pagine & SEO/GEO automatici:**
   - Pagine pubbliche: `/`, `/come-lavoro`, `/appunti`, `/appunti/[slug]`, `/chi-sono-contatti`, `/privacy`, `/404`.
   - Generazione automatica in build: `sitemap-index.xml` / `sitemap.xml`, `robots.txt`, JSON-LD (`Person` + `ProfessionalService` Brescia), OpenGraph e endpoint `/llms.txt` (`src/pages/llms.txt.ts`) con posizionamento + elenco e sintesi di tutti gli Appunti.
8. **Verifica obbligatoria e igiene git:**
   - Prima di consegnare codice eseguire sempre `npm run build` (exit `0`) e verificare gli output generati in `dist/` (link interni, `CNAME`, `sitemap`, `llms.txt`, JSON-LD).
   - File con CRLF warning su Windows/OneDrive: innocui, non eseguire conversioni di massa.
9. **Lavoro a Cancelli:** seguire le fasi e gli Stage Gates richiesti dall'utente; non anticipare codice Astro prima dell'approvazione dei contenuti.

## Stile e Lingua

- Lingua: **italiano** (contenuti, UI, commenti essenziali, commit).
- Tono dei testi: italiano parlato-scritto lucido, diretto, onesto, zero gergo da agenzia o parole vuote.
