---
# TEMPLATE POST — copiami in content/blog/<slug>.md e compila i campi qui sotto.
#
# Flusso di pubblicazione (NON usare build.py):
# 1. Verifica/salva le immagini in assets/img/ (formato .webp consigliato).
# 2. Controlla senza scrivere nulla:
#      python scripts/publish_post.py --dry-run content/blog/<slug>.md
# 3. Pubblica:
#      python scripts/publish_post.py content/blog/<slug>.md
# 4. Verifica il sito:
#      python validate_site.py
#
# Campi front-matter:
# - title      (obbligatorio): titolo H1 dell'articolo
# - slug       (opzionale): nome URL in blog/<slug>.html (se omesso, generato da title)
# - date       (obbligatorio): YYYY-MM-DD
# - tags       (obbligatorio): [Tag1, Tag2]
# - image      (obbligatorio): path relativo alla root, es. assets/img/card-configuratori.webp
# - hero_image (opzionale): immagine hero dell'articolo (default = image)
# - image_alt  (opzionale): testo alternativo immagine (fallback = title)
# - excerpt    (obbligatorio): descrizione breve per card e meta SEO
#
# Markdown supportato nel corpo:
#   paragrafi, ## h2, ### h3, liste - e 1., > blockquote, **grassetto**,
#   *corsivo*, [testo](url), e immagini parallax a tutta larghezza:
#   ![alt](assets/img/foo.webp "Didascalia opzionale")
title: "Il titolo del post"
slug: il-titolo-del-post
date: 2026-08-11
tags: [Configuratori, 3D]
image: assets/img/card-configuratori.webp
hero_image: assets/img/blog-idea-config1.webp
image_alt: "Configuratore 3D realtime di prodotto manifatturiero"
excerpt: "La descrizione breve per le card in home/blog e per la meta description SEO."
---

Il paragrafo di apertura. Racconta il problema concreto dell'azienda manifatturiera, non la tecnologia in astratto.

## Il contesto

Altri paragrafi con **grassetto**, *corsivo* e un eventuale [link interno](../servizi.html).

- Un punto chiave con lista puntata.
- Un altro punto rilevante.

### I passi operativi

1. Primo passo dal campione fisico o dal CAD.
2. Secondo passo di ottimizzazione 3D e materiali.
3. Terzo passo di pubblicazione e integrazione sul sito.

![Vista tecnica del configuratore 3D embedded nel sito](assets/img/blog-idea-config3.webp "Didascalia opzionale sull'immagine parallax")

> Una citazione forte che chiude il ragionamento.
