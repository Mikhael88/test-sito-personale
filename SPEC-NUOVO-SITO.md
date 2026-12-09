# SPEC-NUOVO-SITO — Michele Faccoli (michelefaccoli.com)

## 1. Posizionamento e Offerta (NON negoziabili)
- **Chi è Michele:** Poliglotta digitale con 15+ anni tra prodotto fisico, 3D, media e AI. Non è un programmatore software e lo dichiara come valore di onestà: risolve i colli di bottiglia reali con gli strumenti già esistenti più adatti e fa da filtro indipendente quando serve codice pesante/ERP.
- **Obiettivo di business & Strategia "Pull" implicita:** Michele lavora nel tempo con **pochissime aziende in parallelo** (target: 2–4 PMI tra Brescia, Nord Italia in presenza + ibrido), con una presenza continuativa part-time / a giornate. **Regola di comunicazione critica:** il sito **NON** chiede, **NON** propone e **NON** nomina mai formule commerciali esplicite (*"contratto a giornate fisse"*, *"part-time"*, *"retainer"*, *"niente lavori spot"*, *"giornata di prova"*). Il sito guida l'imprenditore a desiderare naturalmente quel rapporto continuativo facendo emergere tre fatti concreti:
  1. Prodotto, cataloghi, materiali visivi e strumenti AI evolvono continuamente dentro l'azienda;
  2. Michele segue poche realtà alla volta per conoscerne davvero archivi, prodotti, file e persone di reparto;
  3. Lavorare fianco a fianco con chi è già in ufficio scioglie nodi operativi che un fornitore chiamato una volta l'anno non può vedere.
- **Reparti dove opera:** Grafica, Marketing, Prodotto e Ufficio quotidiano (cataloghi, visual/video/3D, documentazione tecnica, uso pratico dell'AI alla scrivania e affiancamento diretto del personale interno).
- **Porta d'ingresso:** Un primo confronto operativo diretto sui colli di bottiglia reali dell'azienda.

## 2. Asset del repo attuale e Direzione Visiva (Anti-AI-Slop)
- **Dominio:** `CNAME` (`michelefaccoli.com`)
- **Font locali GDPR-safe:** `assets/fonts/funnel-display-*.woff2` e `assets/fonts/funnel-sans-*.woff2` -> spostare in `public/fonts/`
- **Favicon:** `assets/img/favicon.svg` -> spostare in `public/`
- **Direzione visiva "Luce & Materia" (da Google Stitch, anti-"AI-slop" generico):**
  - Minimalismo editoriale + vetro satinato a strati su fondale diffusivo (`#FAF9F6` in light con orb radiali morbide champagne `#E8D9C5` e grigio-blu seta `#D5DCE6`; `#0E1118` notte-ardesia in dark con contrasti WCAG AA).
  - Tipografia scultorea con font locali GDPR-safe (`Funnel Display` + `Funnel Sans`), gerarchia inchiostri `#040C21` / `#1A2238` (light) e `#F4F3EE` / `#DCE4FF` (dark), raggi calibrati (`6px` chip, `8px` bottoni/input, `14px` righe/header, `24px` pannelli vetro).
  - Header flottante in vetro satinato, Hero asimmetrico `7/5` con plinth ritratto `4:5` a doppio strato, fascia tipografica statica clienti, 3 schede vetro `8/4` con callout *"Perché regge nel tempo"*, sezione ponte con 3 pilastri, righe vetro essenziali per gli Appunti e form scolpito.
  - **Eliminare:** Hero 3D (`three.js`/GLB), marquee scorrevoli, card giganti impilate stile Rayo, icone Lottie, CDN esterni (Tailwind/Google Fonts/Material Symbols).
- **Dati legali, form e analytics:**
  - P.IVA `03695740989` · Email `info@michelefaccoli.com` · Tel `+39 328 619 1696` · Sede `Brescia, Italia`
  - LinkedIn: `https://www.linkedin.com/in/michelefaccoli`
  - Form contatti: `https://formsubmit.co/info@michelefaccoli.com` (honeypot `_honey` + consenso privacy obbligatorio, solo 4 campi umani: Nome, Azienda, Email o telefono, "Dove sentite di perdere più tempo oggi?", zero menu preventivi/budget!)
  - Analytics no-cookie: `<script data-goatcounter="https://michelefaccoli.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
  - Testi legali: recuperare la base GDPR già validata in `privacy.html`
- **File vietati in git (mantenere in `.gitignore`):** `assets/img/card-ai-picco.svg`, `assets/img/card-ai-test.svg`, `modelli-3d.blend`, `modelli-3d.blend1`, `.env`.

## 3. Architettura Pagine & Content Collections (Astro)
1. `/` (`Home`): apertura tipografica scultorea + posizionamento schietto (senza formule commerciali esplicite) + ritratto reale `4:5` a taglio vivo (con fallback elegante se assente) e slot video embed opzionale attivabile da frontmatter booleano/URL; elenco editoriale clienti storici (`DND Martinelli`, `Altrenotti`, `Heltyair`, `Marmogranito`, `Prussiani Engineering`, `Intimissimi`); **3 storie di mestiere e tenuta nel tempo** (`DND Martinelli`, `Bausola`, `Heltyair`) — **regola critica: nessuna contrapposizione o critica verso il lavoro svolto con clienti attivi** (niente *"Ieri vs Oggi con l'AI"* sui nomi clienti); sezione ponte dedicata a come convivono 3D di precisione, media e AI; ultimi 3 *Appunti dal campo*; chiusura diretta al primo confronto.
2. `/come-lavoro`: perché seguire poche aziende alla volta, dove intervengo nei reparti, come convivono 3D di precisione e strumenti AI (separato dai clienti storici), confini onesti (cosa non faccio), come nasce una collaborazione.
3. `/appunti` + `/appunti/[slug]`: Content Collection `src/content/appunti/*.md` (campi: `title`, `date`, `excerpt`, `tags`, `videoUrl` opzionale YouTube/LinkedIn, `image` opzionale — **nessuna immagine obbligatoria!**).
4. `/chi-sono-contatti`: percorso da poliglotta digitale, territorio Brescia/Nord Italia + ibrido, contatti diretti (Tel, Email, LinkedIn) + form essenziale FormSubmit.
5. `/privacy` + `/404`: pagine di servizio accessibili.

## 4. SEO, GEO & Pannello CMS Autonomo
- Generazione automatica in build di: `sitemap-index.xml` / `sitemap.xml`, `robots.txt`, JSON-LD (`Person` + `ProfessionalService` localizzato Brescia), OpenGraph e endpoint statico `/llms.txt` (`src/pages/llms.txt.ts`) che elenca posizionamento + link e sintesi automatica di tutti gli Appunti pubblicati.
- Configurazione `.pages.yml` in radice per **Pages CMS** (`app.pagescms.org`): collezioni editabili via browser per `Appunti dal campo` e per i file dati/contenuto delle pagine principali (`src/content/pages/*.md` o JSON/YAML), così Michele modifica testi, foto e link video senza mai toccare file `.astro`.
