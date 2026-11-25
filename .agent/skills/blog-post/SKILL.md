---
name: blog-post
description: Crea e pubblica un nuovo articolo del blog su questo sito statico partendo da un file Markdown in content/blog/ tramite scripts/publish_post.py (senza build.py).
---

# Skill: Pubblicazione articolo Blog (`blog-post`)

Usa questa skill quando l'utente chiede di scrivere, preparare, aggiornare o pubblicare un articolo del blog per il sito statico di Michele Faccoli (`michelefaccoli.com`).

## Regole critiche

1. **MAI eseguire `build.py`**: il sito è statico puro su GitHub Pages e `build.py` è deprecato.
2. **Usa sempre `scripts/publish_post.py`**: è l'unico script autorizzato per generare `blog/<slug>.html` e aggiornare elenchi/home/sitemap.
3. **Niente immagini inventate o rotte**: ogni percorso immagine (`image`, `hero_image`, `![alt](...)`) deve puntare a un file realmente esistente in `assets/img/`.

## Procedura passo-passo

### 1. Raccolta tema e metadati
Chiedi o conferma con l'utente (se non già specificato):
- **Titolo** (`title`) e **slug URL** (`slug`, opzionale: se omesso viene generato dal titolo)
- **Data** (`date` in formato `YYYY-MM-DD`, default: data odierna)
- **Tag** (`tags`: 1–3 etichette brevi, es. `[Configuratori, 3D]`)
- **Excerpt** (`excerpt`: 1–2 frasi chiare per card blog/home e meta description SEO)
- **Immagini**:
  - `image` (copertina per card elenco/home e OpenGraph, es. `assets/img/nome-file.webp`)
  - `hero_image` (opzionale, immagine grande in testa all'articolo; default = `image`)
  - `image_alt` (descrizione accessibile dell'immagine; fallback = `title`)
- **Contenuto / taglio**: stile diretto, concreto e orientato alla manifattura italiana ("dal fisico al digitale").

### 2. Controllo immagini in `assets/img/`
Verifica che i file immagine indicati esistano in `assets/img/`:
- Formato consigliato: `.webp` (16:10 o 16:9 per card e hero articolo, peso ottimizzato).
- Nei file `.md`, usa sempre percorsi relativi alla root (`assets/img/nome.webp`): `scripts/publish_post.py` normalizza automaticamente i percorsi per `blog/<slug>.html` (`../assets/...`) e per `blog.html` / `index.html` (`assets/...`).
- Se l'immagine non esiste ancora in `assets/img/`, fermati e chiedi all'utente di fornirla o salvarla prima di pubblicare.

### 3. Creazione del file Markdown in `content/blog/`
Parti dalla struttura di `content/blog/_TEMPLATE-post.md` e crea `content/blog/<slug>.md` in UTF-8.

Sintassi Markdown supportata da `scripts/publish_post.py`:
- Paragrafi di testo separati da riga vuota
- Titoli `## ...` (`<h2>`) e `### ...` (`<h3>`)
- Liste puntate `- ...` (`<ul>`) e numerate `1. ...` (`<ol>`)
- Citazioni `> ...` (`<blockquote>`)
- Formattazione inline: `**grassetto**`, `*corsivo*`, `[testo](url)`
- Immagini a tutta larghezza con parallax:
  `![Testo alternativo](assets/img/esempio.webp "Didascalia opzionale")`

Non usare tabelle o blocchi di codice recintati (```) perché non sono supportati.

### 4. Anteprima e validazione (`--dry-run`)
Esegui sempre prima la simulazione senza modifiche su disco:

```bash
python scripts/publish_post.py --dry-run content/blog/<slug>.md
```

Controlla che:
- l'exit code sia `0`;
- tutti i campi del front-matter e tutte le immagini risultino validi;
- la lista dei file previsti (`blog/<slug>.html`, `blog.html`, `index.html`, `template/index.template.html`, articolo adiacente per `.a-prevnext`, `sitemap.xml`) sia corretta.

Se emergono errori di validazione, correggi `content/blog/<slug>.md` prima di procedere.

### 5. Pubblicazione
Dopo eventuale conferma dell'utente, esegui senza `--dry-run`:

```bash
python scripts/publish_post.py content/blog/<slug>.md
```

Lo script:
1. Crea o aggiorna `blog/<slug>.html` (con struttura HTML accessibile, JSON-LD `BlogPosting`, OpenGraph e canonical).
2. Inserisce o aggiorna la card in `blog.html` (`<section class="blog-list">`) in ordine di data decrescente (idempotente).
3. Aggiorna le 4 card più recenti in `<div class="bgrid">` sia in `index.html` sia in `template/index.template.html`.
4. Aggiorna `.a-prevnext` negli articoli adiacenti per mantenere connessa la navigazione tra post.
5. Aggiunge l'URL `https://michelefaccoli.com/blog/<slug>.html` a `sitemap.xml` se assente.

### 6. Verifica finale del sito
Esegui sempre il controllo globale del sito:

```bash
python validate_site.py
```

Assicurati che termini con exit code `0` (`NESSUN PROBLEMA TROVATO`).

### 7. Chiusura
Riassumi all'utente i file creati/aggiornati e chiedi se vuole procedere con `git commit` e `git push` su `main` (non fare push senza richiesta esplicita).
