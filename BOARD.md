# BOARD — Sito Faccoli · Loop agentico fix & miglioramenti

> Stato dei task. Formato pipe machine-readable (loopgraph). Durum: todo / in_progress / done / failed / blocked.
> Il loop: orchestratore GLM-5.3 → subagent DeepSeek V4.1 Flash esegue → verifica indipendente (validate_site.py + grep) → commit atomico → LEDGER.md.

| ID | Görev | Kabul Kriterleri | Öncelik | Bağımlılıklar | Durum |
|----|-------|------------------|---------|---------------|-------|
| T1 | LinkedIn reale al posto del generico (23 occorrenze) | · grep 'linkedin\.com/"' = 0 su html<br>· grep 'in/michelefaccoli' ≥ 23<br>· contatti: LinkedIn cliccabile<br>· validate_site.py exit 0 | 1 | — | done |
| T2 | Favicon SVG + link su tutte le pagine | · assets/img/favicon.svg esiste (brand lime #DDF160)<br>· link rel=icon su 20 pagine + template (path corretto per subdir)<br>· validate exit 0 | 2 | T1 | done |
| T3 | 404.html custom | · 404.html in stile sito (1 h1, og, canonical, main-11.js, theme-switch)<br>· deploy.yml la copia in _site | 3 | T2 | done |
| T4 | Card "Ricostruzione 3D" 4ª in home + sync template | · card visibile/cliccabile → servizio/ricostruzione-3d.html<br>· sticky stack e mobile intatti (ultime card margin 0)<br>· validate exit 0 | 4 | T3 | done |
| T5 | CNAME michelefaccoli.com + purge domini vecchi | · file CNAME = michelefaccoli.com<br>· deploy.yml copia CNAME<br>· 0 riferimenti a faccioli.it/github.io nei tag SEO delle html | 5 | T4 | done |
| T6 | privacy.html + checkbox form + P.IVA footer | · privacy.html GDPR (titolare, P.IVA 03695740989, form formsubmit.co, GoatCounter no-cookie)<br>· checkbox required con link nel form contatti<br>· P.IVA + link Privacy nei footer di tutte le pagine<br>· validate exit 0 | 6 | T5 | done |
| T7 | GoatCounter su tutte le pagine | · snippet data-goatcounter prima di /body su 20 pagine + template | 7 | T6 | done |
| T8 | sitemap.xml + robots.txt | · sitemap con tutte le URL pubbliche su michelefaccoli.com (incl. privacy)<br>· robots.txt allow + Sitemap ref<br>· deploy.yml copia entrambi | 8 | T7 | done |
| T9 | llms.txt aggiornato | · URL → michelefaccoli.com<br>· sezione "Come uso l'AI nel mio lavoro"<br>· LinkedIn reale + P.IVA | 9 | T8 | done |
| T10 | Pagina "Chi sono" (bozza non linkata) | · chi-sono.html con 15+ anni, 30+ progetti, 6 configuratori live, 16 clienti, slot testimonial<br>· NON in nav/sitemap finché non approvata | 10 | T9 | done |
| T11 | Pagina "Come uso l'AI" (bozza non linkata) | · come-uso-l-ai.html: dove l'AI entra nel workflow e dove no<br>· link da ai-applicata.html solo DOPO approvazione | 11 | T10 | done |
| T12 | Cleanup repo doc stale + AGENTS.md | · lista file approvata dall'utente prima della rimozione | 12 | T9 | blocked |
| T13 | Generatore locale contenuti (fase 2) | · piano separato: template unico + contenuti .md, deploy invariato | 13 | T12 | blocked |

Input esterni forniti: dominio finale michelefaccoli.com · LinkedIn https://www.linkedin.com/in/michelefaccoli · P.IVA 03695740989 · GoatCounter https://michelefaccoli.goatcounter.com/count
