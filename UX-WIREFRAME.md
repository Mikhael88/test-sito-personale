# UX-WIREFRAME — Nuovo Sito Michele Faccoli (`michelefaccoli.com`)

Documento di architettura UX, estetica editoriale e scheletro delle sezioni per le 4 pagine principali (più le 2 pagine di servizio `/privacy` e `/404`). Nessun codice Astro viene ancora scritto in questa fase.

---

## 1. Principi Strategici ed Estetici (Anti-AI-Slop & Pull Implicito)

1. **Strategia "Pull" implicita (zero vendita esplicita di formule orarie):**
   - L'obiettivo commerciale resta seguire poche aziende nel tempo in modo continuativo, ma il sito **non nomina e non chiede mai** *"contratti part-time"*, *"giornate fisse"*, *"retainer"* o *"giornata di prova"*.
   - L'imprenditore arriva a desiderare quella presenza continuativa da solo perché vede: (a) che Michele segue pochissime aziende in parallelo per conoscerne davvero archivi, prodotti e persone; (b) che cataloghi, materiali e strumenti cambiano ogni mese; (c) che chi siede accanto al reparto risolve al volo ciò che un fornitore esterno non vede nemmeno.
2. **Rispetto assoluto per i clienti attivi:**
   - I casi reali (`DND Martinelli`, `Bausola`, `Heltyair`) mostrano **mestiere e tenuta industriale nel tempo**, mai una contrapposizione *"Ieri vs Oggi con l'AI"* che rischi di criticare flussi tuttora operativi. Il tema AI vive positivamente e separatamente come parte naturale del lavoro quotidiano.
3. **Linguaggio visivo "Luce & Materia" (Minimalismo editoriale + Vetro satinato):**
   - Fondale diffusivo (`#FAF9F6` in light con orb radiali morbide champagne `#E8D9C5` e grigio-blu seta `#D5DCE6`; `#0E1118` notte-ardesia in dark) e pannelli in vetro satinato (`backdrop-filter: blur(...)`) con bordi sottili.
   - Tipografia locale GDPR-safe (`Funnel Display` / `Funnel Sans`), blu notte `#040C21` / `#1A2238` in light e `#F4F3EE` / `#DCE4FF` in dark, raggi calibrati (`6px–24px`), zero CDN esterni, zero marquee e zero Hero 3D.

---

## 2. Sistema di Navigazione, Header & Footer (Condivisi)

### Header flottante (barra in vetro satinato)
- **Desktop (`>= 860px`):**
  - **Sinistra:** Monogramma `M` su quadrato blu notte + `Michele Faccoli` + sottotitolo `Brescia · Prodotto, 3D & AI`.
  - **Destra:** 3 link (`Come lavoro`, `Appunti`, `Chi sono & Contatti`) con pillola attiva, micro-indicatore discreto `Poche aziende in parallelo` (`>= 1080px`) e toggle tema chiaro/scuro basato su `<meta name="color-scheme">` + `light-dark()`.
- **Mobile (`< 860px`):**
  - Wordmark a sinistra, toggle tema + pulsante `Menu` a destra, che apre un `<dialog>` nativo (`showModal()`, chiusura con `Esc`, click esterno o tap sui link).
- **Accessibilità:** skip-link `Vai al contenuto`, focus ring WCAG AA, rispetto completo di `prefers-reduced-motion`.

### Footer (filetto sottile superiore, uguale su tutte le pagine)
- Riga essenziale su desktop: a sinistra dati legali e contatti (`P.IVA 03695740989 · Brescia, Italia · info@michelefaccoli.com · +39 328 619 1696`), a destra link alle pagine, `LinkedIn` e `/privacy`.

---

## 3. Pagina 1 — Home (`/`)

**Obiettivo della pagina:** far capire in 20 secondi l'affidabilità tecnica e pratica di Michele, mostrare solidità su aziende manifatturiere reali e rendere evidente che avere una figura così accanto ai propri reparti è un vantaggio raro.

### Gerarchia sezioni (dall'alto in basso)

1. **Hero Asimmetrico `7/5`:**
   - **Colonna sinistra (`7`):** kicker con micro-dot, `H1` grande e asciutto sul togliere attrito tra prodotto, grafica, marketing e ufficio, dichiarazione schietta (15+ anni, non programmatore software, poche aziende seguite in parallelo tra Brescia/Nord Italia e ibrido), CTA `Parliamo del vostro caso` + link `Come lavoro nei reparti →`, micro-pillola disponibilità sobria.
   - **Colonna destra (`5`) — Plinth Ritratto `4:5` + Video opzionale:**
     - Doppia cornice in vetro satinato con retro-plinth leggermente inclinato, ritratto `4:5` (con fallback elegante monogramma `MF` e badge `Brescia Studio`) e didascalia in calce.
     - Quando in CMS `videoEnabled: true` e `videoUrl` è compilato: compare il trigger discreto `▶ Presentazione · 01:00` (facade leggera), che apre `<dialog>` nativo `16:9`.

2. **Aziende seguite (Fascia tipografica statica centrata, NO marquee):**
   - Riga pulita con i 6 nomi reali separati da `·`: `DND Martinelli · Altrenotti · Heltyair · Marmogranito · Prussiani Engineering · Intimissimi`.

3. **3 Casi Reali di Mestiere (`01`, `02`, `03` — Pannelli vetro `8/4`):**
   - **Zero critiche o confronti svalutanti:** ogni pannello ha a sinistra categoria, numero/cliente/settore, titolo e sintesi reale; a destra il riquadro *Perché regge nel tempo*.
   - `01 · DND Martinelli` — Coerenza industriale su scala (`20.000+` varianti prodotto gestite con pipeline 3D strutturata).
   - `02 · Bausola` — Dal campione fisico al digitale (ricostruzione precisa da campioni fisici, rilievi e foto per grafica, schede tecniche e vendite).
   - `03 · Heltyair` — Rendere leggibili montaggio e manutenzione di un prodotto tecnico (strumento interattivo 3D per installatori e clienti).

4. **Sezione ponte "Un unico tavolo, strumenti diversi" + 3 Pilastri:**
   - Manifesto editoriale sul flusso vivo dell'azienda e su come convivono 3D rigoroso e strumenti AI in reparto senza tenere dieci fornitori scollegati, accompagnato da 3 riquadri vetro leggeri (`01 Presenza diretta`, `02 Autonomia interna`, `03 Strumento su misura`).

5. **Ultimi 3 Appunti dal campo:**
   - Righe cliccabili in vetro leggero: data `tabular-nums`, tag testuali (con `Video` solo se presente), titolo e estratto di 1 riga. Nessuna immagine richiesta.

6. **Chiusura con Form Scolpito (`#confronto`):**
   - Pannello vetro centrato con invito diretto al primo confronto sui nodi operativi reali, form essenziale a 4 campi umani + consenso privacy e recapiti email/telefono in calce.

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
