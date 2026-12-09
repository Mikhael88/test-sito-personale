# Brief Pre-Lancio — Sito Michele Faccoli (Astro v2)

Documento operativo da compilare prima di implementare le modifiche su `feat/sito-v2-astro` e andare online.
L'obiettivo è andare live in modo pulito: **meno immagini, più significative**, zero riempitivi.

## 0. Come usare questo file

- Rispondi solo ai punti che vuoi cambiare o aggiungere per il lancio MVP: dove non scrivi nulla manteniamo l'impostazione attuale.
- Puoi rispondere compilando le righe `> Risposta:` e le caselle `[x]` direttamente qui sotto (oppure a voce/chat citando i numeri di sezione), e salvare i nuovi file immagine/video in `public/media/` (o in una cartella temporanea indicandone il nome).

---

## 1. Immagini dei 4 progetti già presenti

Oggi ogni progetto ha 1 copertina (`coverImage`, eventuale `coverVideo`) e **4 elementi in `gallery`** dentro `src/content/work/*.md`. Per snellire il sito, l'idea è scendere a **1–2 scatti forti per progetto** (o 1 video + 1 scatto).

### 1.1 Heltyair (`src/content/work/heltyair.md`)
Stato attuale in `public/media/`:
- `coverImage`: `/media/case-heltyair.webp` (ambiente bianco di appartamento, usata anche come 1° scatto in gallery)
- `gallery[1]`: `/media/case-heltyair-exploded.webp` (esploso su fondo bianco/azzurro con logo)
- `gallery[2]`: `/media/case-heltyair-3d.webp` (render traslucido su fondo nero)
- `gallery[3]`: `/media/case-heltyair-ambient.webp` (**nota:** attualmente è uno screenshot dell'interfaccia di Blender 4.4)

- **Quali 1–2 file teniamo tra gli esistenti e quali sostituiamo?**
  > Risposta: 
- **Carichi nuove immagini per Heltyair? (indica nome file e cosa mostrano)**
  > Risposta: 
- **Testo, settore (`Climatizzazione`) e tag (`3D Tecnico · Esplosi · Visual`) vanno bene così?**
  > Risposta: 

### 1.2 DND Martinelli (`src/content/work/dnd-martinelli.md`)
Stato attuale in `public/media/`:
- `coverImage`: `/media/case-dnd-handles.webp` (**nota:** è un'immagine verticale, quindi nei box `16:10` della Home e della gallery viene tagliata in alto e in basso)
- `gallery[0]`: `/media/case-dnd.webp`
- `gallery[1]`: `/media/case-dnd-handles.webp`
- `gallery[2]`: `/media/case-dnd-batch.webp`
- `gallery[3]`: `/media/case-dnd-config.webp`

- **Quali 1–2 file teniamo o sostituiamo? (conviene avere una `coverImage` orizzontale o quadrata se resta il taglio `16:10` in Home)**
  > Risposta: 
- **Carichi nuove immagini per DND Martinelli? (indica nome file e cosa mostrano)**
  > Risposta: 
- **Testo, settore (`Maniglieria Design`) e tag (`Pipeline 3D · Batch Render · Python`) restano così?**
  > Risposta: 

### 1.3 Bausola (`src/content/work/bausola.md`)
Stato attuale in `public/media/`:
- `coverImage`: `/media/case-bausola.webp` (macchina isolata su fondo nero)
- `coverVideo`: `/media/bausola-video.mp4` (`3.5 MB`, riprodotto in hover sulla riga Home e come 1° elemento in gallery)
- `gallery[1]`: `/media/case-bausola-sample.webp`
- `gallery[2]`: `/media/case-bausola-3dmesh.webp`
- `gallery[3]`: `/media/case-bausola-landing.webp`

- **Teniamo `bausola-video.mp4` + 1 sola immagine forte (o cambiamo sia copertina che video/immagine)?**
  > Risposta: 
- **Carichi nuovi media per Bausola? (indica nome file e cosa mostrano)**
  > Risposta: 
- **Testo, settore (`Macchine Industriali`) e tag (`Video Motion · Mesh 3D · Prodotto`) restano così?**
  > Risposta: 

### 1.4 Marmogranito (`src/content/work/marmogranito.md`)
Stato attuale in `public/media/`:
- `coverImage`: `/media/case-marmo-render.webp` (primo piano pavimentazione granito con tavolino)
- `gallery[0]`: `/media/case-marmogranito.webp`
- `gallery[1]`: `/media/case-marmo-render.webp`
- `gallery[2]`: `/media/case-marmo-material.webp`
- `gallery[3]`: `/media/case-marmo-config.webp`

- **Quali 1–2 file teniamo tra quelli esistenti e quali sostituiamo?**
  > Risposta: 
- **Carichi nuove immagini per Marmogranito? (indica nome file e cosa mostrano)**
  > Risposta: 
- **Testo, settore (`Pietra Naturale`) e tag (`Shader Fisici · Lighting · Catalogo`) restano così?**
  > Risposta: 

### 1.5 Domanda tecnica trasversale sui formati e sulle immagini di sistema
Oggi il CSS (`src/styles/site.css`) impone `aspect-ratio: 16 / 10` con `object-fit: cover` sia sulle miniature in Home (`.work-thumb`) sia su tutte le immagini della gallery nei Case Study (`.cs-shot`). Inoltre in `about.json` è presente `portraitImage: /media/blog-mesh-step1.webp`, e l'immagine OpenGraph di default in `BaseLayout.astro` è `/media/case-heltyair.webp`.

- **Formati nei Case Study:**
  - [ ] Mantieni `16:10` solo nelle anteprime Home, ma lascia proporzioni libere/naturali dentro la pagina Case Study (così non tagliamo render verticali o quadrati).
  - [ ] Mantieni `16:10` ovunque (adatteremo/ritaglieremo noi le immagini).
  - > Note: 
- **Immagine pagina About (`/media/blog-mesh-step1.webp`) e OpenGraph default (`/media/case-heltyair.webp`):** vanno tenute o sostituite?
  > Risposta: 

---

## 2. Nuovi 4 progetti da aggiungere (Altrenotti, Silverplat, IAM, Sunshading)

### 2.1 Altrenotti (file già presenti in v1 e in `public/media/`)
Nel repository esistono già il vecchio case study `case-study/altrenotti.html`, la citazione in `src/content/pages/about.json` e 4 immagini già convertite in `public/media/`:
- `/media/case-altrenotti.webp`
- `/media/case-altrenotti-catalog.webp`
- `/media/case-altrenotti-live.webp`
- `/media/case-altrenotti-unbundle.webp`

- **Taglio narrativo:** confermiamo l'impostazione v1 (*da zero file CAD a configuratore 3D Web + AR con 1 miliardo+ di varianti, partendo da scansione/ricostruzione e scomposizione GLB*) o vuoi aggiornare/tagliare qualcosa?
  > Risposta: 
- **Anno e categoria filtro (`/work`):**
  - Anno da mostrare: `> Risposta: `
  - Categoria: `[ ] Sistemi 3D (3d)` · `[ ] Video & Motion (video)` · `[ ] Pipeline & Automazione (pipeline)`
- **Media da usare:** quali 1–2 immagini teniamo tra le 4 già presenti in `public/media/`, oppure quali nuove immagini carichi?
  > Risposta: 

---

### 2.2 Silverplat *(nuovo — assente nel repo)*
Compila l'essenziale per creare `src/content/work/silverplat.md`:
- **Nome esatto pubblico e vincoli (NDA o limiti su cosa mostrare):**
  > Risposta: 
- **Settore, Anno ed eventuale sito web da linkare:**
  > Risposta: 
- **Categoria filtro (`/work`):** `[ ] Sistemi 3D (3d)` · `[ ] Video & Motion (video)` · `[ ] Pipeline & Automazione (pipeline)` · `[ ] Altro (specifica):` 
- **Cosa hai fatto in 2–3 righe reali** *(punto di partenza → cosa hai costruito/consegnato → a cosa serve oggi in azienda; ricorda: non contrapporre mai metodi "nuovi" a flussi attivi del cliente)*:
  > Risposta: 
- **Media pronti (1–2 immagini o 1 video breve):** indica i nomi dei file che fornirai/caricherai:
  > Risposta: 

---

### 2.3 IAM *(nuovo — assente nel repo)*
Compila l'essenziale per creare `src/content/work/iam.md`:
- **Nome esatto pubblico (es. sigla estesa o brand) e vincoli (NDA o limiti su cosa mostrare):**
  > Risposta: 
- **Settore, Anno ed eventuale sito web da linkare:**
  > Risposta: 
- **Categoria filtro (`/work`):** `[ ] Sistemi 3D (3d)` · `[ ] Video & Motion (video)` · `[ ] Pipeline & Automazione (pipeline)` · `[ ] Altro (specifica):` 
- **Cosa hai fatto in 2–3 righe reali** *(punto di partenza → cosa hai costruito/consegnato → a cosa serve oggi in azienda)*:
  > Risposta: 
- **Media pronti (1–2 immagini o 1 video breve):** indica i nomi dei file che fornirai/caricherai:
  > Risposta: 

---

### 2.4 Sunshading *(nuovo — assente nel repo)*
Compila l'essenziale per creare `src/content/work/sunshading.md`:
- **Nome esatto pubblico e vincoli (NDA o limiti su cosa mostrare):**
  > Risposta: 
- **Settore, Anno ed eventuale sito web da linkare:**
  > Risposta: 
- **Categoria filtro (`/work`):** `[ ] Sistemi 3D (3d)` · `[ ] Video & Motion (video)` · `[ ] Pipeline & Automazione (pipeline)` · `[ ] Altro (specifica):` 
- **Cosa hai fatto in 2–3 righe reali** *(punto di partenza → cosa hai costruito/consegnato → a cosa serve oggi in azienda)*:
  > Risposta: 
- **Media pronti (1–2 immagini o 1 video breve):** indica i nomi dei file che fornirai/caricherai:
  > Risposta: 

---

## 3. Regia Home, Archivio `/work` e Pagina `/about`

Con l'aggiunta di Altrenotti, Silverplat, IAM e Sunshading arriviamo a **8 progetti** totali.

1. **Quanti e quali progetti mostriamo in Home (`featured: true`)?** *(oggi sono 4: Heltyair, Bausola, DND Martinelli, Marmogranito. Conviene restare tra 4 e 6 per mantenere la Home asciutta.)*
   > Elenco in ordine (1, 2, 3...): 
2. **Stato in `/work`:** tutti gli 8 progetti vanno sotto **Pubblicati**, oppure qualcuno va sotto **In ricerca attiva** (o vuoi cambiare etichetta)?
   > Risposta: 
3. **Categorie filtro in `/work`:** oggi sono `Tutti` · `Sistemi 3D` · `Video & Motion` · `Pipeline & Automazione`. Bastano per tutti gli 8 lavori o serve aggiungerne/rinominarne una?
   > Risposta: 
4. **Lista "Aziende seguite" in `/about` (`src/content/pages/about.json`):** oggi elenca `DND Martinelli, Heltyair, Bausola, Marmogranito, Altrenotti, Prussiani Engineering, Intimissimi`. Aggiungiamo `Silverplat`, `IAM` e `Sunshading` (e togliamo qualcosa)?
   > Risposta: 
5. **Struttura Case Study con 1–2 immagini:** per i progetti che avranno solo 1–2 scatti forti, va bene mantenere la pagina dedicata compatta (colonna info sticky + 1–2 tavole grandi + 3 colonne Contesto/Metodo/Cosa resta), oppure qualcuno preferisci tenerlo solo come riga sintetica nell'archivio `/work` senza pagina lunga?
   > Risposta: 

---

## 4. Direzione Artistica — Riquadro in basso a SX nel Footer (ex "prima e dopo" Heltyair)

### Perché oggi sembra "anni '90"
Nel file `src/components/ClosingFooter.astro`, il pannello scuro `#171717` in basso a sinistra usa il classico widget a tendina `⇄` (`Render 0% / Split 50% / Mesh 100%`) con due file non omogenei: `helty-mesh.webp` su fondo nero puro e `helty-render.webp` su gradiente azzurro chiaro con un grande logo `HELTY · Pure air for your home` in alto a destra. In più, essendo dentro il footer condiviso, quel blocco appare uguale su tutto il sito, anche in fondo ai case study di altri clienti.

### 4 proposte di direzione artistica (coerenti con lo stile Switzer / Geist Mono / `#171717` + `#BCBCB4`)

#### Proposta A — Lente X-Ray a Cursore (Cursor Loupe)
- **Come funziona:** spariscono la barra verticale `⇄`, le etichette fisse e i 3 bottoni `0% / 50% / 100%`. Vedi una sola immagine pulita e scura; passando il mouse (o trascinando il dito su mobile) si apre una **lente tecnica morbida** con coordinate in `Geist Mono` che radiografa l'oggetto mostrando sotto la superficie la mesh wireframe o la sezione interna.
- **Perché funziona:** comunica subito il valore ("vedo cosa c'è dentro il prodotto") senza l'estetica da plugin "before/after" da sito anni '90.
- **Asset richiesti:** 2 render perfettamente allineati della stessa vista su fondo scuro uniforme `#171717` (es. Heltyair o un altro oggetto, **senza loghi né sfondi azzurri**).

#### Proposta B — Turntable Scrub / Lookdev Viewport (360° o Clay → Wire → Render)
- **Come funziona:** il riquadro diventa un piccolo viewport silenzioso tipo software 3D/CAD. Trascinando orizzontalmente (o muovendo il cursore sulla larghezza del box) **ruoti l'oggetto** con fluidità (sequenza leggera di 16–24 immagini `.webp` o scrub di un micro-MP4, zero Three.js pesante), oppure passi in dissolvenza continua tra 3 passaggi reali: `Clay / Volume` → `Topologia` → `Materiale finale`.
- **Perché funziona:** invece di un taglio netto a metà immagine, restituisce fisicità al controllo manuale sull'oggetto 3D.
- **Asset richiesti:** 1 oggetto pulito renderizzato su sfondo `#171717` in 16–24 angolazioni (o un breve turntable `.mp4` leggero < 1 MB), oppure 3 pass render allineati.

#### Proposta C — Monitor di Studio Multi-Progetto ("Dal Banco · 01/04")
- **Come funziona:** slega il footer da Heltyair. Il riquadro `#171717` mostra brevi micro-clip silenziosi o macro-dettagli di lavorazione da più progetti (`01 Bausola` · `02 DND` · `03 Heltyair` · `04 Marmogranito` / nuovi lavori), con un selettore tipografico minimale (`01 02 03 04`) e un piccolo link `Apri scheda ↗` verso il relativo case study.
- **Perché funziona:** trasforma l'angolo sinistro in una finestra viva sullo studio invece che in una demo isolata sempre uguale.
- **Asset richiesti:** riutilizza direttamente 3–4 clip/scatti già presenti (o scatti migliori che scegli nella Sezione 1), zero nuovi render obbligatori.

#### Proposta D — Modulo Tecnico Parametrico / Solo Vettoriale & Tipografia (Zero Foto)
- **Come funziona:** nessuna immagine nel footer. Al posto del comparatore, un campo SVG/Canvas ultra-leggero e sobrio (linee di flusso vettoriali / griglia topografica / sezione millimetrica che reagisce al cursore con inerzia elegante, stile strumenti tecnici Braun / archivio svizzero) abbinato a 2–3 righe di stato operativo reale (`Brescia · In presenza + ibrido` · `Prossima disponibilità`).
- **Perché funziona:** zero conflitti con i progetti sopra la pagina, zero asset da produrre o mantenere, eleganza editoriale pura senza tempo.
- **Asset richiesti:** nessuno (solo codice SVG/CSS/JS leggero).

### La tua scelta per il Footer SX
- **Direzione preferita:**
  - [ ] **Proposta A** — Lente X-Ray a cursore
  - [ ] **Proposta B** — Turntable Scrub / Lookdev 3 pass
  - [ ] **Proposta C** — Monitor Multi-Progetto ("Dal Banco")
  - [ ] **Proposta D** — Modulo Parametrico / Solo Vettoriale (zero foto)
  - [ ] **Altro / Ibrido:** *(spiega sotto)*
- **Soggetto:** vuoi tenerlo ancora su un prodotto specifico (es. Heltyair senza logo/sfondo azzurro) oppure preferisci un soggetto neutro/multi-progetto?
  > Risposta: 
- **Disponibilità asset:** se scegli A, B o C, hai già i file pronti o puoi esportare un turntable/render pulito su fondo `#171717`?
  > Risposta: 

---

## 5. Note extra pre-lancio (opzionale)

Spazio libero per qualunque altro ritocco prima di andare live (testi Home/About, link GitHub/Gumroad in `/materiale`, dominio/form contatti, priorità di consegna):

> Risposta: 
