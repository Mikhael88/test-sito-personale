# UX-WIREFRAME — Nuovo Sito Michele Faccoli (`michelefaccoli.com`)

Documento di architettura UX e scheletro delle sezioni per le 4 pagine principali (più le 2 pagine di servizio `/privacy` e `/404`). Nessun componente Astro viene ancora scritto in questa fase: questo documento fissa gerarchia, obiettivi di blocco, comportamenti interattivi e percorso di conversione.

---

## 1. Sistema di Navigazione, Header & Footer (Condivisi)

### Header (1 riga, fisso o sticky sobrio)
- **Desktop (`>= 768px`):** griglia pulita su 3 zone:
  1. **Sinistra:** Wordmark testuale `Michele Faccoli` (link a `/`, niente logo finto).
  2. **Centro/Destra:** 3 voci di navigazione dirette + 1 micro-CTA:
     - `Come lavoro` (`/come-lavoro`)
     - `Appunti` (`/appunti`)
     - `Chi sono & Contatti` (`/chi-sono-contatti`)
     - Pillola/bottone sobrio `Parliamone` (`/chi-sono-contatti#contatto`)
  3. **Estrema destra:** Toggle tema chiaro/scuro (`button` accessibile con `aria-pressed`, icona sole/luna essenziale, zero dipendenze esterne).
- **Mobile (`< 768px`):**
  - Barra superiore con Wordmark `Michele Faccoli` a sinistra, toggle tema + pulsante `Menu` (`aria-expanded`, `aria-controls`) a destra.
  - Al tap su `Menu`, pannello a discesa/overlay pulito con i 3 link principali, la CTA `Parliamone`, email e telefono cliccabili. Chiusura su click di un link, click esterno o tasto `Esc` (solo JS vanilla minimale).
- **Accessibilità trasversale:** skip-link iniziale `Vai al contenuto`, focus ring visibile WCAG AA in entrambi i temi (`#161616` dark / `#FAF7F6` light), rispetto completo di `prefers-reduced-motion`.

### Footer (sobrio, uguale su tutte le pagine)
- Riga superiore a 2–3 colonne leggere:
  - Identità sintetica: **Michele Faccoli** · Consulenza operativa su media, 3D e AI per PMI · Brescia, Nord Italia e ibrido.
  - Link rapidi: `Home`, `Come lavoro`, `Appunti dal campo`, `Chi sono & Contatti`.
  - Contatti diretti: `info@michelefaccoli.com` · `+39 328 619 1696` · `LinkedIn`.
- Riga inferiore legale: `P.IVA 03695740989` · link a `Privacy` (`/privacy`).

---

## 2. Pagina 1 — Home (`/`)

**Obiettivo della pagina:** far capire in 20 secondi chi è Michele, perché il suo modello a giornate fisse è diverso da un fornitore spot, quali risultati concreti porta (ieri e oggi con l'AI) e invitare al primo incontro conoscitivo.

### Gerarchia sezioni (dall'alto in basso)

1. **Hero Umano (2 colonne su desktop `~60/40`, stack verticale su mobile con foto subito visibile):**
   - **Obiettivo:** presentare subito persona reale, ruolo e territorio senza barriere 3D o slogan astratti.
   - **Colonna testo (sinistra):**
     - Kicker: `Brescia · Nord Italia e ibrido`
     - `H1`: titolo diretto e umano sul lavoro a fianco dell'azienda (es. affiancamento settimanale su grafica, marketing, prodotto e AI pratica).
     - Sottotitolo (2–3 righe): chi sei (15+ anni tra prodotto, 3D e media), modello a giornate fisse a settimana per 2–4 aziende, onestà da non-programmatore.
     - Azioni: CTA primaria `Fissiamo un primo incontro` (`/chi-sono-contatti#contatto`) + link testuale secondario `Come funziona il lavoro a giornate →` (`/come-lavoro`).
   - **Colonna media (destra) — Gestione Slot "Foto subito + Video opzionale":**
     - **Stato default (`videoEnabled: false` oppure `videoUrl` vuoto in frontmatter):** mostra il ritratto reale in formato `4:5` (bordi editoriali sobri, `loading="eager"`, `fetchpriority="high"`). Se il file foto non è ancora presente, mostra un **fallback elegante** in CSS (riquadro 4:5 coerente con la palette, monogramma/didascalia discreta, nessun placeholder rotto né testo "video in arrivo").
     - **Stato video attivo (`videoEnabled: true` + `videoUrl` compilato da Pages CMS):** mantiene il ritratto 4:5 come poster visivo iniziale e sovrappone in basso un pulsante pulito `Guarda la presentazione in 60s ▶` (senza caricare iframe YouTube/Vimeo/Loom al page load — tecnica **facade leggera**). Al click, sostituisce il poster o apre un `<dialog>` nativo accessibile con l'embed `16:9` pronto a partire e chiusura tramite `Esc` o pulsante `Chiudi`.

2. **Striscia di fiducia statica (Aziende seguite):**
   - **Obiettivo:** dare prova immediata di esperienza industriale reale senza animazioni invasive (niente marquee scorrevoli).
   - **Contenuto:** etichetta discreta *"Aziende con cui ho lavorato negli anni"* + griglia statica pulita di loghi/nomi tipografici: `Altrenotti`, `DND Martinelli`, `Marmogranito`, `Heltyair`, `Intimissimi`, `Prussiani Engineering`.

3. **Le 3 Storie Oneste ("Problema → Ieri → Oggi con l'AI"):**
   - **Obiettivo:** dimostrare concretezza ed evoluzione del metodo senza mantenere pesanti gallerie portfolio.
   - **Struttura:** titolo sezione + 3 blocchi editoriali ordinati (`01`, `02`, `03`), leggibili anche su mobile senza slider:
     1. **DND Martinelli** *(Cataloghi e varianti)*: il collo di bottiglia delle 20.000+ immagini prodotto -> ieri pipeline semi-automatica 3D -> oggi base 3D essenziale + varianti/ambientazioni AI dove il millimetro non serve.
     2. **Bausola** *(Azienda senza file digitali)*: partire dal campione fisico -> ieri ricostruzione 3D manuale da foto e misure -> oggi acquisizione rapida/AI e uso del 3D solo dove aiuta davvero a vendere o spiegare.
     3. **Heltyair** *(Spiegare prodotti tecnici e manualistica)*: ridurre errori e richieste di assistenza -> ieri configuratore 3D interattivo per montaggio e manutenzione -> oggi combinazione di pillole visive veloci e assistenti AI sui manuali aziendali.
   - Ogni storia espone esattamente 4 etichette fisse: **Contesto** · **Problema** · **Come l'abbiamo risolto ieri** · **Come lo farei oggi con l'AI**.

4. **Ultimi 3 Appunti dal campo:**
   - **Obiettivo:** mostrare pensiero vivo, approccio pratico e continuità con LinkedIn, senza creare attesa di "articoli da rivista".
   - **Layout:** lista tipografica essenziale (massimo 3 voci, ordinate per data decrescente). Ogni riga mostra: data in `tabular-nums`, titolo cliccabile (`/appunti/[slug]`), estratto di 1 riga e eventuale etichetta discreta `[Video]` se `videoUrl` è presente. Nessuna miniatura obbligatoria.
   - Link di chiusura sezione: `Leggi tutti gli appunti →` (`/appunti`).

5. **Invito diretto al primo incontro (Chiusura Home):**
   - **Obiettivo:** trasformare la lettura in contatto umano a bassa frizione.
   - **Contenuto:** 2–3 righe chiare (chiacchierata conoscitiva di 20–30 minuti o prima giornata di prova in azienda, senza vincoli) + bottone primario `Fissiamo un primo incontro` (`/chi-sono-contatti#contatto`) + telefono ed email copiabili/cliccabili direttamente.

---

## 3. Pagina 2 — Come lavoro (`/come-lavoro`)

**Obiettivo della pagina:** spiegare chiaramente come funziona la collaborazione continuativa a giornate fisse, cosa succede in reparto e dove si ferma il perimetro di Michele.

### Gerarchia sezioni (dall'alto in basso)

1. **Intestazione pagina (`Page Header`):**
   - Kicker `Metodo di lavoro`, `H1` diretto sul modello a giornate fisse a settimana (2–4 aziende attive tra Brescia, Nord Italia e ibrido), lead breve che chiarisce perché non lavora più a preventivi spot.
2. **Il modello a giornate fisse vs lavori a progetto:**
   - Confronto concreto: perché avere una persona che conosce prodotti, file e colleghi ogni settimana sblocca molto più lavoro rispetto a commissionare un singolo render o catalogo una volta l'anno.
3. **Dove metto le mani in azienda (Esempi pratici per reparto):**
   - 3 blocchi ordinati per area reale:
     - **Grafica & Cataloghi:** velocizzare impaginati, varianti prodotto, schede tecniche, visual ripetitivi.
     - **Marketing & Commerciale:** video brevi, presentazioni, materiali per fiera/rete vendita, uso di 3D e AI dove accorciano i tempi.
     - **Ufficio quotidiano & Formazione sul campo:** documenti, manuali, prompt utili alla scrivania; insegnare al team interno a fare in autonomia ciò che prima richiedeva giorni.
4. **La regola pratica sull'AI (85% veloce vs 15 anni di mestiere):**
   - Spiegazione schietta di quando conviene adattare il problema a ciò che fa già l'AI in 5 minuti (e lasciarlo al team interno) e quando invece serve competenza tecnica/3D per non perdere coerenza, tolleranze e qualità.
5. **Cosa NON faccio (Confini onesti):**
   - Blocco ad alta leggibilità e valore fiduciario: niente sviluppo software custom, niente ERP o gestionali, niente infrastruttura IT pesante. Quando serve codice vero, Michele aiuta l'imprenditore a capire cosa chiedere a una software house ed evitare spese inutili.
6. **Come si parte (3 passi semplici):**
   - `01` Chiacchierata conoscitiva (20–30 min per capire dove si perde tempo oggi).
   - `02` Prima giornata di prova in azienda (si lavora su un problema reale, senza vincoli lunghi).
   - `03` Eventuale affiancamento continuativo (1 o più giornate fisse a settimana finché ha senso per entrambi).
7. **CTA finale:** invito alla pagina contatti (`/chi-sono-contatti#contatto`).

---

## 4. Pagina 3 — Appunti dal campo (`/appunti` + `/appunti/[slug]`)

**Obiettivo della pagina:** permettere a Michele di pubblicare note pratiche, riflessioni viste in azienda e video LinkedIn/YouTube in 2 minuti dal pannello Pages CMS, mantenendo un design impeccabile **anche con zero immagini**.

### Layout Tipografico Indice (`/appunti`)
- **Intestazione:** `H1` `Appunti dal campo` + sottotitolo breve (cosa sono: note brevi di lavoro reale, strumenti provati, nessun articolo riempitivo).
- **Lista cronologica editoriale (zero card fotografiche, zero griglie asimmetriche):**
  - Ogni voce è separata da un filetto sottile (`1px solid var(--border)`).
  - Struttura a 2 colonne fluide su desktop (`data` a sinistra in `tabular-nums`, testo a destra):
    - **Meta:** Data (es. `24 Nov 2026`) · badge `[Video]` solo se `videoUrl` è valorizzato · max 2–3 tag testuali discreti.
    - **Titolo (`H2`):** link diretto a `/appunti/[slug]`.
    - **Estratto (`excerpt`):** 1–2 righe max (`~65ch`), leggibile a colpo d'occhio.
  - Se l'appunto non ha né immagine né video, la riga resta comunque equilibrata e completa.

### Layout Articolo Singolo (`/appunti/[slug]`)
- **Colonna singola centrata o allineata a griglia editoriale (`max-width: 68ch`):**
  1. Breadcrumb minimo: `← Tutti gli appunti` (`/appunti`).
  2. Testata: Data · eventuali tag · `H1` titolo · eventuale lead/estratto.
  3. **Media opzionali (renderizzati SOLO se presenti nel frontmatter):**
     - Se `videoUrl` è presente: player embed `16:9` pulito (YouTube/LinkedIn) subito sotto la testata o prima del testo.
     - Else/e se `image` è presente: `<figure>` sobria con `alt` e didascalia opzionale.
     - Se entrambi sono assenti: il testo parte subito dopo un separatore sottile, senza alcuno spazio vuoto o box segnaposto.
  4. Corpo Markdown (`prose` leggibile, `line-height: 1.65`, link sottolineati, citazioni sobrie, niente tabelle pesanti).
  5. Chiusura articolo: nota di confronto aperta (*"Succede qualcosa di simile anche da voi? Scrivimi o parlamone su LinkedIn"*) + navigazione `Appunto precedente / successivo`.

---

## 5. Pagina 4 — Chi sono & Contatti (`/chi-sono-contatti`)

**Obiettivo della pagina:** raccontare chi c'è dietro al metodo, radicare la presenza sul territorio (Brescia e Nord Italia) e offrire un punto di contatto immediato senza barriere da preventivatore.

### Gerarchia sezioni (dall'alto in basso)

1. **Profilo & Ritratto ("Poliglotta digitale"):**
   - Ritratto reale (con lo stesso fallback pulito della Home se necessario) affiancato alla storia essenziale: 15+ anni tra prodotto fisico, 3D, grafica, video e AI; perché un profilo trasversale oggi sblocca le PMI più velocemente di dieci micro-specialisti scollegati.
2. **Territorio e modalità di lavoro:**
   - Presenza fisica a **Brescia e nel Nord Italia** (Lombardia, Veneto, Emilia) per sedersi davvero accanto ai reparti + continuità ibrida da remoto tra una giornata in sede e l'altra.
3. **Sezione `#contatto` (2 colonne desktop, stack mobile):**
   - **Colonna sinistra — Contatti diretti:**
     - Email: `info@michelefaccoli.com`
     - Telefono / WhatsApp: `+39 328 619 1696`
     - LinkedIn: `linkedin.com/in/michelefaccoli`
     - Indicazione chiara di tempi di risposta e di cosa aspettarsi dalla prima telefonata.
   - **Colonna destra — Form essenziale FormSubmit (`https://formsubmit.co/info@michelefaccoli.com`):**
     - Campo nascosto honeypot `_honey` + `_subject` / `_template` puliti.
     - **Solo 4 campi umani** (zero menu budget, zero selezione pacchetti):
       1. `Nome` (testo, obbligatorio)
       2. `Azienda` (testo, opzionale o consigliato)
       3. `Email o telefono` (testo, obbligatorio — per farsi richiamare come preferisce l'utente)
       4. `Dove sentite di perdere più tempo oggi?` (textarea breve, obbligatoria)
     - Checkbox consenso privacy obbligatoria con link a `/privacy`.
     - Bottone invio: `Invia e fissiamo una chiacchierata`.

### Pagine di servizio collegate
- `/privacy`: informativa GDPR completa recuperata da `privacy.html` (Titolare Michele Faccoli, P.IVA `03695740989`, FormSubmit, analytics no-cookie GoatCounter).
- `/404`: pagina errore sobria nello stesso stile, con link diretti a `/`, `/come-lavoro`, `/appunti`, `/chi-sono-contatti`.

---

## 6. Flusso di Conversione (Primo Incontro / Giornata di Prova)

```mermaid
flowchart LR
    H["Home / (Foto + Posizionamento + 3 Storie)"] -->|"CTA: Fissiamo un primo incontro"| C["/chi-sono-contatti#contatto"]
    H -->|"Link: Come funziona"| M["/come-lavoro (Giornate fisse + Confini)"]
    H -->|"Lettura Appunti"| A["/appunti/[slug]"]
    M -->|"Chiariti metodo e confini"| C
    A -->|"Riconoscimento del problema reale"| C
    C -->|"Tel / Email / Form 4 campi"| K["Chiacchierata conoscitiva (20-30 min)"]
    K -->|"Se c'è incastro"| G["Giornata di prova in azienda (senza vincoli)"]
    G -->|"Verifica sul campo"| R["Collaborazione a giornate fisse/settimana"]
```

| Punto di ingresso | Cosa convince l'imprenditore / responsabile | Azione successiva (max 1 clic) |
|---|---|---|
| **Home (`/`)** | Persona reale + 6 clienti industriali + 3 casi onesti *Ieri vs Oggi* | `/chi-sono-contatti#contatto` oppure `/come-lavoro` |
| **Come lavoro (`/come-lavoro`)** | Chiarezza su giornate fisse, AI pratica e cosa NON viene toccato | `/chi-sono-contatti#contatto` |
| **Appunti (`/appunti/[slug]`)** | Competenza vissuta sul campo senza fuffa | `/chi-sono-contatti#contatto` o contatto diretto |
| **Contatti (`#contatto`)** | Zero preventivatori rigidi: 4 campi umani o chiamata diretta | Invio richiesta / telefonata per chiacchierata e giornata di prova |

---

## 7. Mappa Separazione Contenuti → `src/content/` & Pages CMS

Tutti i testi editabili vivranno fuori dai file `.astro`:

| File contenuto (`src/content/`) | Pagina servita | Campi principali editabili in Pages CMS |
|---|---|---|
| `src/content/pages/home.md` | `/` | `seo`, `hero` (`kicker`, `title`, `subtitle`, `ctaLabel`), `media` (`photo`, `photoAlt`, `videoEnabled`, `videoUrl`, `videoButtonLabel`), `clients[]`, `stories[3]` (`client`, `tag`, `context`, `problem`, `yesterday`, `todayWithAi`), `closingCta` |
| `src/content/pages/come-lavoro.md` | `/come-lavoro` | `seo`, `header`, `modelComparison`, `areas[]` (`title`, `items[]`), `aiRule`, `boundaries[]` (Cosa NON faccio), `steps[3]`, `closingCta` |
| `src/content/pages/chi-sono-contatti.md` | `/chi-sono-contatti` | `seo`, `bio` (`title`, `photo`, `paragraphs[]`), `territory`, `directContacts`, `formLabels` |
| `src/content/pages/privacy.md` | `/privacy` | `seo`, `title`, `updatedAt`, corpo Markdown informativa GDPR |
| `src/content/appunti/*.md` | `/appunti` e `/appunti/[slug]` | `title`, `date`, `excerpt`, `tags[]`, `videoUrl` (opzionale), `image` (opzionale), `draft` (opzionale), corpo Markdown |
