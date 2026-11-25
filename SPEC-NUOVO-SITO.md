# SPEC-NUOVO-SITO — Michele Faccoli (michelefaccoli.com)

## 1. Posizionamento e Offerta (NON negoziabili)
- **Chi è Michele:** Poliglotta digitale con 15+ anni tra prodotto fisico, 3D, media e AI. Non è un programmatore software e lo dichiara come valore di onestà: risolve i colli di bottiglia reali con gli strumenti già esistenti più furbi e fa da filtro indipendente quando serve codice pesante/ERP.
- **Modello di lavoro:** Collaboratore continuativo a contratto per *tot* giorni fissi a settimana dedicati all'azienda (target: 2–4 aziende attive tra Brescia, Nord Italia in presenza + ibrido). Niente lavori spot a cottimo.
- **Reparti dove opera:** Marketing, Grafica, Prodotto e Ufficio quotidiano (velocizzare cataloghi, visual/video/3D, contenuti + uso pratico dell'AI alla scrivania su documenti, manuali, presentazioni; rendere autonomo anche il personale interno sulle operazioni base).
- **Porta d'ingresso:** Chiacchierata conoscitiva o prima sessione/giornata di prova in azienda senza vincoli lunghi.

## 2. Asset del repo attuale da PRESERVARE (non rigenerare da zero)
- **Dominio:** `CNAME` (`michelefaccoli.com`)
- **Font locali GDPR-safe:** `assets/fonts/funnel-display-*.woff2` e `assets/fonts/funnel-sans-*.woff2` -> spostare in `public/fonts/`
- **Favicon:** `assets/img/favicon.svg` -> spostare in `public/`
- **Token colore/contrasto WCAG AA:** vedi `:root` e `[data-theme="light"]` in `assets/css/style-12.css` (base `#161616` / `#FAF7F6`, testo `#FFFFFF` / `#161616`, accenti usati con sobrietà editoriale). **Eliminare:** Hero 3D (`three.js`/GLB), marquee scorrevoli, card giganti impilate stile Rayo, icone Lottie.
- **Dati legali, form e analytics:**
  - P.IVA `03695740989` · Email `info@michelefaccoli.com` · Tel `+39 328 619 1696` · Sede `Brescia, Italia`
  - LinkedIn: `https://www.linkedin.com/in/michelefaccoli`
  - Form contatti: `https://formsubmit.co/info@michelefaccoli.com` (honeypot `_honey` + consenso privacy obbligatorio, solo 3-4 campi umani: Nome, Azienda, Email/Tel, "Dove sentite di perdere più tempo oggi?", zero menu preventivi/budget!)
  - Analytics no-cookie: `<script data-goatcounter="https://michelefaccoli.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
  - Testi legali: recuperare la base GDPR già validata in `privacy.html`
- **File vietati in git (mantenere in `.gitignore`):** `assets/img/card-ai-picco.svg`, `assets/img/card-ai-test.svg`, `modelli-3d.blend`, `modelli-3d.blend1`, `.env`.

## 3. Architettura Pagine & Content Collections (Astro)
1. `/` (`Home`): ritratto reale 4:5 (con fallback elegante se assente) + slot video embed attivabile da frontmatter booleano/URL; posizionamento schietto; lista/loghi clienti storici (Altrenotti, DND Martinelli, Marmogranito, Heltyair, Intimissimi, Prussiani Engineering); le 3 storie "Problema -> Ieri vs Oggi con l'AI"; ultimi 3 Appunti dal campo; CTA primo incontro.
2. `/come-lavoro`: metodo a giornate fisse, esempi pratici in grafica/marketing/ufficio, cosa NON faccio (confini onesti), come funziona la giornata di prova.
3. `/appunti` + `/appunti/[slug]`: Content Collection `src/content/appunti/*.md` (campi: `title`, `date`, `excerpt`, `tags`, `videoUrl` opzionale YouTube/LinkedIn, `image` opzionale — **nessuna immagine obbligatoria!**).
4. `/chi-sono-contatti`: percorso da poliglotta digitale, territorio Brescia/Nord Italia, contatti diretti (Tel, Email, LinkedIn) + form snello FormSubmit.
5. `/privacy` + `/404`: pagine di servizio accessibili.

## 4. SEO, GEO & Pannello CMS Autonomo
- Generazione automatica in build di: `sitemap-index.xml` / `sitemap.xml`, `robots.txt`, JSON-LD (`Person` + `ProfessionalService` localizzato Brescia), OpenGraph e endpoint statico `/llms.txt` (`src/pages/llms.txt.ts`) che elenca posizionamento + link e sintesi automatica di tutti gli Appunti pubblicati.
- Configurazione `.pages.yml` in radice per **Pages CMS** (`app.pagescms.org`): collezioni editabili via browser per `Appunti dal campo` e per i file dati/contenuto delle pagine principali (`src/content/pages/*.md` o JSON/YAML), così Michele modifica testi, foto e link video senza mai toccare file `.astro`.
