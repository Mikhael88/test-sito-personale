# Guida Contenuti — Sito Faccoli

> Sito statico su GitHub Pages (`https://michelefaccoli.com/`). Il deploy pubblica i file **così come sono** nel repo.
> **NON eseguire `build.py`**: esiste solo come vecchio riferimento storico e sovrascriverebbe modifiche manuali.

---

## Struttura dei file

| File | Cosa contiene |
| --- | --- |
| `index.html` | Homepage (hero 3D + servizi + progetti + ultimi 4 post blog + approccio) |
| `template/index.template.html` | Template di riferimento della home (da tenere allineato a `index.html`) |
| `servizi.html`, `case-history.html`, `blog.html`, `contatti.html`, `privacy.html` | Pagine principali e archivi |
| `blog/<slug>.html` | Articoli del blog pubblicati |
| `content/blog/<slug>.md` | Sorgenti Markdown degli articoli + `_TEMPLATE-post.md` |
| `case-study/<slug>.html` | Case history |
| `servizio/<slug>.html` | Pagine servizio |
| `assets/css/style-12.css` | Stili condivisi (design Rayo: base `#161616`, lime `#DDF160`, lavanda `#9F8BE7`) |
| `assets/js/main-11.js` | JS condiviso (marquee, carousel, reveal, parallax, tema) |
| `assets/js/glb-hero-1.js` | Hero 3D interattivo (modelli `assets/models/hero3D1-3.glb` + HDR `assets/hdri/studio.hdr`) |
| `scripts/publish_post.py` | Script CLI per pubblicare nuovi post del blog da Markdown |

Per modificare pagine statiche esistenti (es. testi in `index.html`, case study o servizi), modifica direttamente l'HTML (tenendo allineato `template/index.template.html` se tocchi `index.html`), verifica con `python validate_site.py`, poi fai commit e push su `main`.

---

## Come pubblicare un nuovo blog post (2 modi)

### Modo 1 — Via chat con Antigravity (consigliato)
Chiedi ad Antigravity di creare o pubblicare un nuovo articolo del blog (la procedura è guidata dalla skill `.agent/skills/blog-post/SKILL.md`):
1. Descrivi tema, eventuali punti chiave, target e immagine (o chiedi di scegliere tra quelle in `assets/img/`).
2. Antigravity genera il file `content/blog/<slug>.md` conforme al template.
3. Esegue `python scripts/publish_post.py --dry-run content/blog/<slug>.md` per validare front-matter e immagini.
4. Su tua conferma pubblica con `python scripts/publish_post.py content/blog/<slug>.md` e controlla l'integrità del sito con `python validate_site.py`.

### Modo 2 — Scrivendo il `.md` e lanciando `scripts/publish_post.py`
Se preferisci scrivere tu l'articolo in locale:
1. Prepara le immagini in `assets/img/` (consigliato `.webp`, formato `16:10` o `16:9`).
2. Copia `content/blog/_TEMPLATE-post.md` in `content/blog/<slug>.md` e compila front-matter (`title`, `slug`, `date`, `tags`, `image`, eventuale `hero_image`, `image_alt`, `excerpt`) e corpo Markdown (`##`, `###`, `- `, `1. `, `> `, `**bold**`, `*italic*`, `[testo](url)`, `![alt](assets/img/foo.webp "Didascalia")`).
3. Esegui prima la verifica a secco (non scrive nulla su disco):
   ```bash
   python scripts/publish_post.py --dry-run content/blog/<slug>.md
   ```
4. Pubblica l'articolo:
   ```bash
   python scripts/publish_post.py content/blog/<slug>.md
   ```
   Lo script crea/aggiorna `blog/<slug>.html`, aggiorna l'elenco in `blog.html` in ordine di data decrescente, aggiorna le 4 card più recenti in `index.html` e `template/index.template.html`, collega `.a-prevnext` negli articoli adiacenti e aggiunge l'URL a `sitemap.xml` se assente.
5. Verifica tutto prima di committare:
   ```bash
   python validate_site.py
   ```

---

## Come sostituire la foto ritratto nella sezione Chi sono

La pagina `chi-sono.html` (blocco `.cs-photo`) usa un contenitore verticale con rapporto **4:5**.
Per sostituire il placeholder con il tuo ritratto definitivo:
1. Esporta la foto in formato `.webp` con proporzioni **4:5** (es. `720×900` px o `960×1200` px) e salvala in `assets/img/michele-faccoli.webp`.
2. Apri `chi-sono.html` e assicurati che il tag `<img>` dentro `<figure class="cs-photo">` punti a `assets/img/michele-faccoli.webp` con `alt` descrittivo.
3. Esegui `python validate_site.py` per verificare che il percorso dell'immagine sia valido, poi committa e pusha.

---

## Hero 3D (modelli e cache-buster)

- Per cambiare i modelli hero sostituisci `assets/models/hero3D1.glb`, `hero3D2.glb`, `hero3D3.glb` e incrementa `MODEL_VERSION` in `assets/js/glb-hero-1.js` + `glb-hero-1.js?v=N` in `index.html` e `template/index.template.html`.
- `assets/hdri/studio.hdr` gestisce illuminazione e riflessioni.
