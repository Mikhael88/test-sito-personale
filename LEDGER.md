# LEDGER — Sito Faccoli · Append-only

Formato entry: task, data, stato, criteri verificati, sintesi modifiche, comando di verifica.

## [T10] Chi sono (bozza)
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `00bd9de` (bozza NON linkata, approvazione cliente pendente)
- **Verifica:** validator 24 pagine, 0 problemi; grep: nessun link da altre pagine; lettura diretta (percorso, numeri in griglia `.cs-stats` con style locale, 3 testimonial placeholder, clienti, CTA).
- **Modifiche:** nuova `chi-sono.html`. Placeholder da completare: 2 nel percorso, 3 testimonial.

## [T11] Come uso l'AI (bozza)
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `00bd9de` (bozza NON linkata, approvazione cliente pendente)
- **Verifica:** validator 24 pagine, 0 problemi; lettura diretta (dove entra l'AI con DND 20.000+, competenza umana, confronto "Solo prompt vs Dal modello 3D" con pattern appr-compare riusato da index, promessa, CTA).
- **Modifiche:** nuova `come-uso-l-ai.html`. Aggiornare llms.txt (rimuovere "in arrivo") quando verrà linkata.

## [T9] llms.txt
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `7cd2f02`
- **Verifica:** lettura diretta post-modifica; URL già su michelefaccoli.com da T5; validator 0 problemi.
- **Modifiche:** sezione "Come uso l'AI (trasparenza)", KPI DND 20.000+ immagini, clienti riassunti (16), LinkedIn con URL, P.IVA, link privacy. Nota: riferimento a come-uso-l-ai.html marcato "in arrivo" (pagina creata in T11).

## [T8] Sitemap + robots
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `e872ad9`
- **Verifica:** lettura diretta sitemap.xml (21 URL, tutte le pagine live tranne 404, dominio michelefaccoli.com); validator 0 problemi.
- **Modifiche:** `sitemap.xml` (21 URL, lastmod 2026-11-15), `robots.txt` (Allow all + Sitemap), deploy.yml li copia in _site.

## [T7] GoatCounter
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `4f5c011`
- **Verifica:** Select-String data-goatcounter = 23 (22 pagine live + template); validator 22 pagine, 0 problemi dopo fix.
- **Modifiche:** snippet `<script data-goatcounter="https://michelefaccoli.goatcounter.com/count" async src="//gc.zgo.at/count.js">` prima di `</body>` in 22 pagine + template (privacy.html inserito a mano, skipato dallo script temporaneo per falso positivo sul link testuale); `validate_site.py`: `norm_path_parts` ora ignora URL protocol-relative `//`.

## [T6] Privacy GDPR
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `f21128b`
- **Verifica:** validator 22 pagine, 0 problemi; lettura diretta privacy.html (titolare/P.IVA, dati form, GoatCounter no-cookie, diritti, Garante) e contatti.html:100-105 (checkbox required + link); grep link privacy = 22 pagine, path corretti radice/sottocartelle.
- **Modifiche:** nuova `privacy.html`; checkbox consenso in contatti.html; footer di 21 pagine + template con P.IVA 03695740989 e link Privacy.

## [T5] CNAME + purge faccioli.it
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `55219bf` (eseguito direttamente, task meccanico da 3 modifiche)
- **Verifica:** grep `mikhael88.github.io` nelle HTML = 0 (SEO già su dominio finale); grep `faccioli.it` = residui solo in build.py/GUIDA-CONTENUTI.md (stale, in scope T12); validator 21 pagine, 0 problemi.
- **Modifiche:** `CNAME` = michelefaccoli.com; deploy.yml copia CNAME in _site; llms.txt 9 URL → https://michelefaccoli.com.

## [T4] Card Ricostruzione 3D in home
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `44ceceb`
- **Verifica:** `python validate_site.py` → 21 pagine, 0 problemi; lettura diretta index.html:138-148 (struttura card identica a /01-/03, tags Scansione/Fotogrammetria/Splatting); diff CSS sticky desktop `.card:nth-child(4){top:300px}` + mobile nth-child(3)/nth-child(4) corretto.
- **Modifiche:** 4ª card in `index.html` + `template/index.template.html` (con chiavi `servizio.4.*` in `content/testi/index.md`); CSS solo offset sticky; icona Lottie riusata `icon-configuratori.json` (nessun 4° JSON disponibile). NON toccati servizi.html/altre pagine.

## [T3] Pagina 404 custom
- **Data:** 2026-11-15
- **Stato:** ✅ DONE — commit `b3a9fde`
- **Verifica:** `python validate_site.py` → 21 pagine, 0 problemi; lettura diretta 404.html (nav/footer/head coerenti, 1 h1, canonical, favicon).
- **Modifiche:** creato `404.html` in radice (glob `*.html` nel deploy.yml lo copia già, nessuna modifica workflow).

## [T2] Favicon SVG
- **Data:** 2026-11-15
- **Stato:** ✅ DONE · **Deneme:** 1
- **Verifica:** `rel="icon"` → 21/21 file · `python validate_site.py` → exit 0 · diff = 21 insertioni + 1 file nuovo
- **Modifiche:** assets/img/favicon.svg (MF lime #DDF160) + link icon nel head di tutte le pagine (path ../ per sottocartelle).

## [T1] LinkedIn reale
- **Data:** 2026-11-15
- **Stato:** ✅ DONE · **Deneme:** 1
- **Verifica:** `grep 'linkedin\.com/"'` → 0 match · `grep 'in/michelefaccoli'` → 24 match · `python validate_site.py` → exit 0
- **Modifiche:** 21 file, 24 sostituzioni (footer + sameAs JSON-LD + item contatti ora <a>). Commit 2b0-style atomico su main.

