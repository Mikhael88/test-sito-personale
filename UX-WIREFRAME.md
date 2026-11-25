# UX-WIREFRAME — Nuovo Sito Michele Faccoli (`michelefaccoli.com`)

Documento di architettura UX, estetica editoriale e scheletro delle sezioni per le 4 pagine principali (più le 2 pagine di servizio `/privacy` e `/404`). Nessun codice Astro viene ancora scritto in questa fase.

---

## 1. Principi Strategici ed Estetici (Anti-AI-Slop & Pull Implicito)

1. **Strategia "Pull" implicita (zero vendita esplicita di formule orarie):**
   - L'obiettivo commerciale resta seguire poche aziende nel tempo in modo continuativo, ma il sito **non nomina e non chiede mai** *"contratti part-time"*, *"giornate fisse"*, *"retainer"* o *"giornata di prova"*.
   - L'imprenditore arriva a desiderare quella presenza continuativa da solo perché vede: (a) che Michele segue pochissime aziende in parallelo per conoscerne davvero archivi, prodotti e persone; (b) che cataloghi, materiali e strumenti cambiano ogni mese; (c) che chi siede accanto al reparto risolve al volo ciò che un fornitore esterno non vede nemmeno.
2. **Rispetto assoluto per i clienti attivi:**
   - I casi reali (`DND Martinelli`, `Bausola`, `Heltyair`) mostrano **mestiere e tenuta industriale nel tempo**, mai una contrapposizione *"Ieri vs Oggi con l'AI"* che rischi di criticare flussi tuttora operativi. Il tema AI vive positivamente e separatamente come parte naturale del lavoro quotidiano.
3. **Linguaggio visivo editoriale industriale:**
   - Griglia asimmetrica `30/70` scandita da filetti sottili (`1px`), con colonna indice/etichetta a sinistra (sticky su desktop dove utile) e contenuto a destra.
   - Tipografia scultorea (`Funnel Display` / `Funnel Sans`), raggi quasi vivi (`2px–4px`), **nessuna card arrotondata ripetitiva**, **nessuna griglia simmetrica a 3 box**, **nessun badge pillola colorato**, **nessun box CTA grigio**.
   - Palette carta calda (`#F6F4EF` / `#141414`, accento `#3E339B`) e grafite profonda (`#121212` / `#F3F2EE`, accento chirurgico `#DDF160` solo su micro-segnali).

---

## 2. Sistema di Navigazione, Header & Footer (Condivisi)

### Header (1 riga nitida con filetto inferiore `1px`)
- **Desktop (`>= 820px`):**
  - **Sinistra:** Wordmark `Michele Faccoli` + micro-coordinata `Brescia` in corpo minuto.
  - **Centro/Destra:** 3 link ariosi (`Come lavoro`, `Appunti`, `Chi sono & Contatti`), con micro-punto accento `6px` sulla voce attiva (`aria-current="page"`) e sottolineatura fine in hover.
  - **Estrema destra:** Toggle tema chiaro/scuro minimale (basato su `<meta name="color-scheme">` + `light-dark()`) + link diretto sobrio `Parliamone →` (`/chi-sono-contatti#contatto`).
- **Mobile (`< 820px`):**
  - Wordmark a sinistra, toggle tema + pulsante `Menu` a destra, che apre un `<dialog>` nativo (`showModal()`, zero scroll-lock forzato su `body`, chiusura con `Esc`, click esterno o tap sui link).
- **Accessibilità:** skip-link `Vai al contenuto`, focus ring WCAG AA, rispetto completo di `prefers-reduced-motion`.

### Footer (a filetti sottili, uguale su tutte le pagine)
- Struttura asimmetrica pulita: identità sintetica (Brescia, Nord Italia e ibrido), link alle 4 pagine, contatti diretti in chiaro (`info@michelefaccoli.com`, `+39 328 619 1696`, `LinkedIn`).
- Riga legale finale: `P.IVA 03695740989` · `/privacy`.

---

## 3. Pagina 1 — Home (`/`)

**Obiettivo della pagina:** far capire in 20 secondi l'affidabilità tecnica e pratica di Michele, mostrare solidità su aziende manifatturiere reali e rendere evidente che avere una figura così accanto ai propri reparti è un vantaggio raro.

### Gerarchia sezioni (dall'alto in basso)

1. **Hero Scultoreo (Apertura tipografica + griglia asimmetrica `60/40`):**
   - **Sopra il filetto:** `H1` grande e asciutto sul lavorare dentro i problemi reali di prodotto, grafica, marketing e ufficio.
   - **Sotto il filetto, a sinistra:** dichiarazione di mestiere schietta (15+ anni tra prodotto fisico, 3D, media e AI; non programmatore software; pochissime aziende seguite in parallelo per entrare davvero nei flussi interni), micro-dati separati da punti (`15+ anni · Prodotto, 3D, Media, AI · Poche aziende in parallelo`) e link d'azione sobrio `Parliamo del vostro caso →`.
   - **Sotto il filetto, a destra — Slot "Foto subito + Video opzionale":**
     - Ritratto reale `4:5` a taglio vivo (`border-radius: 3px`) con didascalia tecnica sobria in calce (`Ritratto · Brescia`). Se la foto non è ancora caricata, fallback elegante con monogramma.
     - Quando in CMS `videoEnabled: true` e `videoUrl` è compilato: compare il trigger discreto `▶ Presentazione · 01:00` (facade leggera, zero iframe al caricamento), che apre `<dialog>` nativo `16:9`.

2. **Aziende seguite (Elenco editoriale statico, NO marquee):**
   - Griglia a filetti sottili con 6 aziende reali e relativo settore in tono neutro: `DND Martinelli — Maniglie e ferramenta`, `Altrenotti — Sistemi letto`, `Heltyair — Ventilazione VMC`, `Marmogranito — Settore lapideo`, `Prussiani Engineering — Macchine CNC`, `Intimissimi — Retail & Visual`.

3. **3 Casi Reali di Mestiere e Tenuta (`01`, `02`, `03` — Layout asimmetrico `30/70`):**
   - **Zero critiche o confronti svalutanti:** ogni banda ha colonna indice a sinistra (numero + cliente + settore) e a destra una lettura asciutta per 3 voci: **Il nodo**, **Il lavoro**, **Perché regge nel tempo**.
   - `01 · DND Martinelli` — Coerenza industriale su scala (`20.000+` varianti prodotto gestite con pipeline 3D strutturata).
   - `02 · Bausola` — Dal campione fisico agli asset digitali (ricostruzione precisa da oggetto reale e misure per dare a marketing e vendite materiale riutilizzabile).
   - `03 · Heltyair` — Rendere leggibile un prodotto tecnico (configuratore 3D interattivo per spiegare montaggio e manutenzione a installatori e clienti).

4. **Sezione ponte "Un unico tavolo, strumenti diversi" (`30/70`):**
   - Spiega in modo naturale che un'azienda manifatturiera ha un flusso vivo (schede, varianti, video, manuali, nuovi strumenti AI) e che avere un'unica persona che capisce sia il prodotto rigoroso sia gli strumenti veloci evita di dover gestire dieci fornitori scollegati. *(Nessuna richiesta commerciale esplicita: pianta il seme della continuità.)*

5. **Ultimi 3 Appunti dal campo:**
   - Lista tipografica scandita da filetti orizzontali: data `tabular-nums`, titolo con micro-spostamento hover, estratto di 1 riga, categoria e dicitura `Video` testuale solo se presente. Nessuna immagine richiesta.

6. **Chiusura diretta (senza box grigi):**
   - Invito semplice al confronto sui problemi operativi reali (`Scrivimi due righe →`), affiancato da email e telefono in chiaro.

---

## 4. Pagina 2 — Come lavoro (`/come-lavoro`)

**Obiettivo della pagina:** far capire all'imprenditore come lavora Michele nei reparti, perché segue pochissime aziende alla volta e dove si ferma con onestà.

### Gerarchia sezioni (`30/70` a sezioni numerate `01–05`)

1. **Intestazione:** `H1` diretto sul lavorare accanto ai reparti e scegliere lo strumento più adatto, senza vendere ore di fumo.
2. **`01 · Perché seguo poche aziende alla volta`:** spiega il valore pratico della continuità e della conoscenza interna (archivi, prodotti, linguaggio dei colleghi) senza mai chiedere formule part-time o criticare il cliente.
3. **`02 · Dove intervengo nei reparti`:** lista a filetti per *Grafica & Cataloghi*, *Marketing & Vendite*, *Ufficio & Operatività quotidiana*.
4. **`03 · 3D di precisione e strumenti AI: quando serve cosa`:** spiega positivamente la distinzione tra ciò che l'AI accelera subito in ufficio e ciò che richiede geometrie/tolleranze 3D rigorose — senza collegarlo a critiche sui clienti storici.
5. **`04 · Dove mi fermo (Confini onesti)`:** niente codice software custom, niente ERP o gestionali, ruolo di filtro indipendente quando serve una software house.
6. **`05 · Come nasce una collaborazione`:** 3 righe essenziali dal primo confronto su un problema reale fino al lavoro fianco a fianco con il team, poi chiusura verso `/chi-sono-contatti#contatto`.

---

## 5. Pagina 3 — Appunti dal campo (`/appunti` + `/appunti/[slug]`)

- **Indice (`/appunti`):** elenco cronologico puramente tipografico a filetti sottili (data `tabular-nums`, titolo, estratto `1–2` righe, tag testuali separati da `·`, indicazione `Video` solo se presente). Funziona perfettamente con zero immagini.
- **Articolo (`/appunti/[slug]`):** colonna singola `~68ch`. Se `videoUrl` è presente mostra l'embed `16:9` (YouTube/LinkedIn); se `image` è presente mostra `<figure>` con didascalia; se entrambi sono vuoti parte subito sul testo senza alcuno spazio morto.

---

## 6. Pagina 4 — Chi sono & Contatti (`/chi-sono-contatti`)

1. **Profilo & Ritratto (`60/40`):** i 15+ anni tra prodotto fisico, 3D, media e AI raccontati come percorso da *poliglotta digitale*, con presenza in sede a **Brescia e Nord Italia** + lavoro ibrido.
2. **Sezione `#contatto` (`30/70`):**
   - Contatti diretti in chiaro (`+39 328 619 1696`, `info@michelefaccoli.com`, LinkedIn).
   - Form essenziale FormSubmit (`https://formsubmit.co/info@michelefaccoli.com`) con bordo inferiore nitido e soli **4 campi umani** (`Nome`, `Azienda`, `Email o telefono`, `Dove sentite di perdere più tempo oggi?`), honeypot `_honey`, checkbox consenso verso `/privacy`. Zero menu budget.
3. **Pagine di servizio:** `/privacy` (testo GDPR da `privacy.html`) e `/404`.

---

## 7. Flusso di Conversione Implicito ("Pull")

```mermaid
flowchart LR
    H["Home / (Autorevolezza tecnica + Poche aziende seguite)"] -->|"Riconosce la scala e il metodo"| CL["/come-lavoro (Reparti + AI/3D + Confini onesti)"]
    H -->|"Legge riflessioni reali"| A["/appunti/[slug]"]
    H -->|"Contatto diretto"| C["/chi-sono-contatti#contatto"]
    CL -->|"Capisce che la continuita' interna conviene"| C
    A -->|"Vede l'approccio sul campo"| C
    C -->|"Primo confronto operativo su un nodo reale"| R["L'imprenditore chiede una presenza continuativa"]
```
