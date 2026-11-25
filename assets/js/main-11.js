/* Faccoli · Digitalizzazione Prodotto — JS condiviso statico
   Difensivo: ogni blocco verifica l'esistenza dei suoi elementi prima di agire. */
(function(){
  document.documentElement.classList.add('js');
  var THEME = document.documentElement.getAttribute('data-theme') || 'light';

  /* toggle tema: scelta persistita in localStorage (applicata al load dallo script
     inline nel <head> di ogni pagina, tema default = light). Sincronizzazione label + ARIA. */
  var ts = document.querySelector('.theme-switch');
  if (ts){
    var sp = ts.querySelector('span');
    function syncThemeSwitch(){
      if (sp) sp.textContent = THEME === 'dark' ? '☀ luce' : '☾ scuro';
      ts.setAttribute('aria-pressed', THEME === 'dark' ? 'true' : 'false');
      ts.setAttribute('aria-label', 'Tema scuro');
    }
    syncThemeSwitch();
    ts.addEventListener('click', function(){
      var root = document.documentElement;
      root.classList.add('theme-switching');
      THEME = THEME === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', THEME);
      void root.offsetHeight;
      try{ localStorage.setItem('fac-theme', THEME); }catch(err){}
      syncThemeSwitch();
      requestAnimationFrame(function(){ root.classList.remove('theme-switching'); });
    });
  }

  /* menu mobile: hamburger + pannello (chiusura: link, Esc con focus restore, click fuori) */
  var nt = document.querySelector('.nav-toggle');
  var nl = document.querySelector('.nav-links');
  if (nt && nl){
    function setNav(open){
      nl.classList.toggle('open', open);
      nt.setAttribute('aria-expanded', open ? 'true' : 'false');
      nt.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    }
    nt.addEventListener('click', function(){ setNav(!nl.classList.contains('open')); });
    nl.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setNav(false); }); });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && nl.classList.contains('open')){
        setNav(false);
        nt.focus();
      }
    });
    document.addEventListener('click', function(e){
      if (nl.classList.contains('open') && !nl.contains(e.target) && !nt.contains(e.target)) setNav(false);
    });
  }

  /* marquee: fill da un data-array.
     Solo la prima serie è esposta alle tecnologie assistive; le copie clonate per
     il loop continuo ricevono aria-hidden="true". */
  function fillMarquee(id, items){
    var t = document.getElementById(id); if (!t) return;
    function buildSeries(isClone){
      var attr = isClone ? ' aria-hidden="true"' : '';
      var out = '';
      for (var i = 0; i < items.length; i++){
        out += '<div class="marquee-item"'+attr+'><span class="m-label">'+items[i]+' <span class="star" aria-hidden="true">✳</span></span></div>';
      }
      return out;
    }
    var reps = 4; /* minimo 4 copie; cresce se serve */
    t.innerHTML = buildSeries(false);
    var cloneSeries = buildSeries(true);
    for (var d = 1; d < reps; d++) t.innerHTML += cloneSeries;
    /* se ancora stretto rispetto a 2× viewport, raddoppia finché basta */
    var vw = window.innerWidth || 1280;
    var guard = 0;
    while (t.scrollWidth < vw * 2 && guard < 8){
      t.innerHTML += cloneSeries;
      guard++;
    }
  }
  var m1 = document.getElementById('m1');
  if (m1) fillMarquee('m1', ['Configuratori 3D','Render & Animazioni','AI applicata','Fotogrammetria','Gaussian Splatting','Rendering prodotto']);

  /* clienti: marquee scorrevole (stessa riga servizi) */
  var CLI = ['Altrenotti','Marmogranito','DND','Rizzoli','Sunshading','Silverplat','Robosan','Alcofer','Cosmo','Tredo','Prussiani Engineering','Intimissimi','Olfice','Maxema','Heltyair','Limago'];
  var cli = document.getElementById('mc');
  if (cli) fillMarquee('mc', CLI);

  /* controlli pausa marquee (WCAG 2.2.2) */
  document.querySelectorAll('.marquee-pause').forEach(function(btn){
    var wrap = btn.closest('.marquee-wrap') || btn.parentElement;
    var mq = wrap ? wrap.querySelector('.marquee') : null;
    if (!mq) return;
    function syncMarqueeBtn(paused){
      btn.textContent = paused ? '▶' : '⏸';
      btn.setAttribute('aria-label', paused ? 'Avvia testo scorrevole' : 'Metti in pausa testo scorrevole');
    }
    syncMarqueeBtn(mq.classList.contains('is-user-paused'));
    btn.addEventListener('click', function(){
      var paused = mq.classList.toggle('is-user-paused');
      syncMarqueeBtn(paused);
    });
  });

  /* pausa motion fuori viewport (WCAG 2.2.2): marquee */
  var mIO = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ e.target.classList.toggle('paused', !e.isIntersecting); });
  }, {rootMargin:'80px 0px 80px 0px'});
  document.querySelectorAll('.marquee').forEach(function(m){ mIO.observe(m); });

  /* case carousel: fill + velocity-linked loop (solo se presente)
     Card color = payoff d'effetto NON cliccabili (interruzione estetica);
     card photo = progetti cliccabili. Solo la prima serie di #case-a è navigabile da tastiera. */
  var PAYOFFS = [
    'Il 3D non è un render: è il prodotto che parla.',
    'L\'IA potenzia il modello, non lo sostituisce.',
    'Coerenza di finiture: il vero lusso digitale.',
    'Dal fisico al digitale in una sola mossa.',
    'Un\'immagine coerente vale mille foto.',
    'Il configuratore vende, il catalogo aspetta.',
    'La manutenzione si capisce prima di toccare.',
    'Il prodotto migliore è quello che si spiega da solo.',
    'Il digitale non è il futuro: è il presente del tuo prodotto.',
    'Un modello 3D vale più di mille parole tecniche.'
  ];
  var payoffIdx = 0;
  function nextPayoff(){
    var p = PAYOFFS[payoffIdx % PAYOFFS.length];
    payoffIdx++;
    return p;
  }
  var CASES = [
    {type:'photo', name:'Altrenotti', img:'assets/img/case-altrenotti.webp', href:'case-study/altrenotti.html'},
    {type:'color', cls:'cc-lime'},
    {type:'photo', name:'Marmogranito', img:'assets/img/case-marmogranito.webp', href:'case-study/marmogranito.html'},
    {type:'color', cls:'cc-lav'},
    {type:'photo', name:'DND', img:'assets/img/case-dnd.webp', href:'case-study/dnd-martinelli.html'},
    {type:'color', cls:'cc-surface'},
    {type:'photo', name:'Robosan', img:'assets/img/case-robosan.webp', href:'case-study/robosan.html'},
    {type:'color', cls:'cc-lime'},
    {type:'photo', name:'Heltyair', img:'assets/img/case-heltyair.webp', href:'case-study/heltyair.html'},
    {type:'color', cls:'cc-lav'},
    {type:'photo', name:'Bausola', img:'assets/img/case-bausola.webp', href:'case-study/bausola-3d.html'},
    {type:'color', cls:'cc-lime'}
  ];
  function caseCard(c, isClone){
    var cloneAttr = isClone ? ' aria-hidden="true" tabindex="-1"' : '';
    if (c.type === 'brand'){
      return '<a class="case-card color brand '+(c.cls||'cc-surface')+'" href="'+c.href+'"'+cloneAttr+'><div class="c-name">'+c.name+'</div><div class="c-payoff">Caso studio completo →</div></a>';
    }
    if (c.type === 'color'){
      /* payoff: card NON cliccabile, solo interruzione estetica */
      var pay = nextPayoff();
      return '<div class="case-card color '+c.cls+'" aria-hidden="true"><div class="c-payoff">'+pay+'</div></div>';
    }
    return '<a class="case-card photo" href="'+c.href+'"'+cloneAttr+'><img src="'+c.img+'" alt="Caso studio '+c.name+'" loading="lazy" decoding="async"><div class="c-name">'+c.name+'</div></a>';
  }
  function fillCase(id, items){
    var t = document.getElementById(id); if (!t) return 0;
    var h = '';
    for (var d = 0; d < 3; d++){
      var isClone = (id === 'case-b') || (d > 0);
      for (var i = 0; i < items.length; i++) h += caseCard(items[i], isClone);
    }
    t.innerHTML = h; return t.scrollWidth / 3;
  }
  var setA = fillCase('case-a', CASES);
  var setB = fillCase('case-b', CASES.slice().reverse());
  if (document.getElementById('case-a')) {
    var scrollVel = 0, lastY = window.scrollY, posA = 0, posB = 0, caseReady = false;
    var caseVisible = true, caseHover = false;
    var casePaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cIO = new IntersectionObserver(function(en){ en.forEach(function(e){ caseVisible = e.isIntersecting; }); }, {rootMargin:'120px 0px'});
    var rowsHost = document.querySelector('.case-rows'); if (rowsHost) cIO.observe(rowsHost);

    /* controllo pausa carosello progetti + marquee clienti (WCAG 2.2.2) */
    var carPauseBtn = document.querySelector('.car-pause');
    var cliMarquee = document.querySelector('.marquee.clienti-m');
    function syncCasePause(){
      if (carPauseBtn){
        carPauseBtn.textContent = casePaused ? '▶' : '⏸';
        carPauseBtn.setAttribute('aria-label', casePaused ? 'Avvia scorrimento progetti' : 'Metti in pausa scorrimento progetti');
      }
      if (cliMarquee){
        cliMarquee.classList.toggle('is-user-paused', casePaused);
      }
    }
    syncCasePause();
    if (carPauseBtn){
      carPauseBtn.addEventListener('click', function(){
        casePaused = !casePaused;
        syncCasePause();
      });
    }

    /* frecce del carosello (navigazione esplicita, oltre al drag) */
    /* le frecce spostano ENTRAMBE le righe (direzioni opposte) con easing fluido:
       navLeft = pixel residui da percorrere, consumati a ogni frame in caseLoop */
    var navLeft = 0;
    document.querySelectorAll('.car-btn[data-dir]').forEach(function(b){
      b.addEventListener('click', function(){
        if (!setA) return;
        var dir = b.dataset.dir === '1' ? -1 : 1;
        navLeft += dir * (setA / CASES.length);
      });
    });
    window.addEventListener('scroll', function(){ var y = window.scrollY; scrollVel = y - lastY; lastY = y; }, {passive:true});

    /* drag con mouse/dito (Pointer Events: funziona touch e desktop).
       Un drag orizzontale sposta entrambe le righe (direzioni opposte):
       trascinare a destra fa scorrere la riga A avanti e la B indietro. */
    var dragCase = null, dragStartX = 0, dragDelta = 0, dragLastX = 0, dragVel = 0;
    var rows = document.querySelector('.case-rows');
    if (rows){
      rows.addEventListener('mouseenter', function(){ caseHover = true; });
      rows.addEventListener('mouseleave', function(){ caseHover = false; });
      rows.addEventListener('pointerdown', function(e){
        dragCase = {id: e.pointerId};
        dragStartX = dragLastX = e.clientX;
        dragDelta = 0; dragVel = 0;
        try { rows.setPointerCapture(e.pointerId); } catch(err){}
      });
      rows.addEventListener('pointermove', function(e){
        if (!dragCase || dragCase.id !== e.pointerId) return;
        var dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragDelta += dx;
        dragVel = dx;
        posA += dx; posB -= dx; /* A e B scorrono in direzioni opposte */
        while (posA <= -setA) posA += setA;
        while (posB >= 0) posB -= setB;
        var a = document.getElementById('case-a'); if (a) a.style.transform = 'translateX('+posA+'px)';
        var b = document.getElementById('case-b'); if (b) b.style.transform = 'translateX('+posB+'px)';
      });
      function endDrag(e){
        if (!dragCase || dragCase.id !== e.pointerId) return;
        dragCase = null;
      }
      rows.addEventListener('pointerup', function(e){
        if (!dragCase || dragCase.id !== e.pointerId) return;
        var isTap = Math.abs(dragDelta) <= 8;
        endDrag(e);
        if (isTap){
          /* setPointerCapture ruba il click all'anchor (la naviga non parte):
             se era un tap su una card, si naviga manualmente */
          var el = document.elementFromPoint(e.clientX, e.clientY);
          var a = el && el.closest ? el.closest('a.case-card') : null;
          if (a && a.getAttribute('href')) window.location.href = a.getAttribute('href');
        }
      });
      rows.addEventListener('pointercancel', endDrag);
      rows.addEventListener('pointerleave', endDrag);
      /* evita che il drag inizi quando si clicca una card (navigazione) */
      rows.addEventListener('click', function(e){
        if (Math.abs(dragDelta) > 8){ e.preventDefault(); e.stopPropagation(); }
      }, true);
      rows.style.cursor = 'grab';
      rows.style.touchAction = 'pan-y';
    }

    function caseLoop(){
      /* pausa durante drag/tap: la card deve essere ferma sotto puntatore/dito */
      if (!caseVisible || dragCase){ requestAnimationFrame(caseLoop); return; }
      /* easing delle frecce (anche in pausa / hover) */
      if (caseReady && setA && setB && Math.abs(navLeft) > 0.5){
        var stepNav = navLeft * 0.12;
        posA += stepNav; posB -= stepNav; navLeft -= stepNav;
        while (posA <= -setA) posA += setA;
        while (posA > 0) posA -= setA;
        while (posB >= 0) posB -= setB;
        while (posB < -setB) posB += setB;
        var na = document.getElementById('case-a'); if (na) na.style.transform = 'translateX('+posA+'px)';
        var nb = document.getElementById('case-b'); if (nb) nb.style.transform = 'translateX('+posB+'px)';
        requestAnimationFrame(caseLoop); return;
      }
      if (casePaused || caseHover){ requestAnimationFrame(caseLoop); return; }
      if (caseReady && setA && setB){
        scrollVel *= 0.9;
        var base = 0.6, boost = Math.min(Math.abs(scrollVel) * 0.35, 14);
        /* inerzia del drag: continua il movimento dopo il rilascio */
        var inertia = 0;
        if (!dragCase && Math.abs(dragVel) > 0.1){ inertia = dragVel * 0.35; dragVel *= 0.9; }
        posA -= (base + boost) + inertia; posB += (base + boost) + inertia;
        while (posA <= -setA) posA += setA;
        while (posB >= 0) posB -= setB;
        var a = document.getElementById('case-a'); if (a) a.style.transform = 'translateX('+posA+'px)';
        var b = document.getElementById('case-b'); if (b) b.style.transform = 'translateX('+posB+'px)';
      }
      requestAnimationFrame(caseLoop);
    }
    window.addEventListener('load', function(){
      setA = document.getElementById('case-a').scrollWidth / 3;
      setB = document.getElementById('case-b').scrollWidth / 3;
      posA = 0; posB = -setB; caseReady = true;
    });
    requestAnimationFrame(caseLoop);
  }

  /* hero title animation */
  var ht = document.getElementById('ht');
  if (ht) setTimeout(function(){ ht.classList.add('done'); }, 300);

  /* icone Lottie sulle card servizi: i JSON Lordicon (assets/lottie/) vengono
     renderizzati da lottie-web. Play una volta quando la card entra in vista,
     replay al hover. prefers-reduced-motion: frame finale fermo. */
  var lottieEls = document.querySelectorAll('.card .glb.ico[data-lottie]');
  var lottieAnims = [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  lottieEls.forEach(function(el){
    if (typeof lottie === 'undefined') return;
    var anim = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: el.getAttribute('data-lottie')
    });
    anim.addEventListener('DOMLoaded', function(){
      if (reduced){ anim.goToAndStop(anim.totalFrames - 1, true); }
    });
    lottieAnims.push({el: el, anim: anim, played: false});
  });
  var icoIO = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting){
        lottieAnims.forEach(function(item){
          if (item.el === e.target && !item.played){
            item.played = true;
            if (!reduced) item.anim.play();
            else item.anim.goToAndStop(item.anim.totalFrames - 1, true);
            icoIO.unobserve(e.target);
          }
        });
      }
    });
  }, {threshold:.45});
  lottieEls.forEach(function(el){ icoIO.observe(el); });
  /* micro-bob al hover: replay dell'animazione della card quando ci passi sopra */
  lottieAnims.forEach(function(item){
    var card = item.el.closest('.card');
    if (!card) return;
    card.addEventListener('mouseenter', function(){
      if (reduced || !item.played) { item.anim.goToAndStop(item.anim.totalFrames - 1, true); return; }
      item.anim.goToAndPlay(0, true);
    });
    card.addEventListener('touchstart', function(){
      if (reduced || !item.played) return;
      item.anim.goToAndPlay(0, true);
    }, {passive:true});
  });

  /* reveal on scroll + counters + steps */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var el = e.target; el.classList.add('in');
      if (el.querySelector('.cnt')) runCount(el);
      io.unobserve(el);
    });
  }, {threshold:.08, rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });
  /* fallback di sicurezza: sblocca subito qualsiasi .rv rimasta nascosta
     (evita titoli "slittati in basso" / invisibili se l'IO non scatta) */
  function revealSafely(){
    document.querySelectorAll('.rv:not(.in)').forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.top <= window.innerHeight && r.bottom >= 0) el.classList.add('in');
    });
  }
  if (document.readyState === 'complete') revealSafely();
  else window.addEventListener('load', function(){ setTimeout(revealSafely, 400); });
  window.addEventListener('scroll', revealSafely, {passive:true});

  function runCount(box){
    var el = box.querySelector('.cnt'); if (!el || !el.dataset.to) return;
    var to = +el.dataset.to;
    if (reduced){ el.textContent = to; return; }
    var cur = 0, step = Math.max(1, Math.round(to / 50));
    var iv = setInterval(function(){ cur += step; if (cur >= to) { cur = to; clearInterval(iv); } el.textContent = cur; }, 26);
  }

  /* parallax media-block: solo desktop, solo quando visibile */
  var canParallax = window.matchMedia('(min-width:901px) and (prefers-reduced-motion:no-preference)').matches;
  if (canParallax){
    var pBlocks = document.querySelectorAll('.mblock');
    if (pBlocks.length){
      var pSet = [];
      pBlocks.forEach(function(b){
        var inner = b.querySelector('.mblock-inner'); if (!inner) return;
        pSet.push({b:b, inner:inner});
        inner.style.transform = 'translateY(0)';
      });
      var pIO = new IntersectionObserver(function(entries){
        entries.forEach(function(e){ if (e.isIntersecting) e.target.dataset.act = '1'; else delete e.target.dataset.act; });
      }, {rootMargin:'20% 0px 20% 0px'});
      pSet.forEach(function(o){ pIO.observe(o.b); });
      function pTick(){
        for (var i = 0; i < pSet.length; i++){
          var o = pSet[i]; if (!o.b.dataset.act) continue;
          var r = o.b.getBoundingClientRect(), vh = window.innerHeight;
          if (r.bottom < 0 || r.top > vh) continue;
          var prog = (r.top + r.height / 2 - vh / 2) / vh; /* -0.5..0.5 */
          o.inner.style.transform = 'translateY(' + (prog * 70) + 'px)';
        }
        requestAnimationFrame(pTick);
      }
      requestAnimationFrame(pTick);
    }
  }

  /* form contatti: validazione accessibile + invio AJAX + stato visibile */
  var form = document.querySelector('.contact-form');
  if (form){
    var stEl = form.querySelector('.form-status');
    if (!stEl){
      stEl = document.createElement('div');
      stEl.className = 'form-status';
      stEl.setAttribute('role', 'status');
      stEl.setAttribute('aria-live', 'polite');
      form.appendChild(stEl);
    }
    function status(msg, ok){
      stEl.classList.remove('is-ok', 'is-err');
      if (!msg){ stEl.textContent = ''; return; }
      stEl.textContent = (ok ? '✓ ' : 'Attenzione: ') + msg;
      stEl.classList.add(ok ? 'is-ok' : 'is-err');
    }

    function getFieldBox(el){
      return el.closest('.field') || el.parentElement;
    }
    function clearFieldError(el){
      el.removeAttribute('aria-invalid');
      var box = getFieldBox(el);
      if (!box) return;
      var err = box.querySelector('.field-err');
      if (err){
        if (err.id){
          var kept = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(function(id){ return id && id !== err.id; });
          if (kept.length) el.setAttribute('aria-describedby', kept.join(' '));
          else el.removeAttribute('aria-describedby');
        }
        err.remove();
      }
    }
    function setFieldError(el, msg){
      el.setAttribute('aria-invalid', 'true');
      var box = getFieldBox(el);
      if (!box) return;
      var err = box.querySelector('.field-err');
      var errId = (el.id || el.name || 'field') + '-err';
      if (!err){
        err = document.createElement('div');
        err.className = 'field-err';
        err.id = errId;
        box.appendChild(err);
      }
      err.textContent = msg;
      var ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      if (ids.indexOf(err.id) === -1) ids.push(err.id);
      el.setAttribute('aria-describedby', ids.join(' '));
    }
    function validateField(el){
      if (el.type === 'checkbox'){
        return el.checked ? '' : 'Accetta l\'informativa privacy per continuare.';
      }
      var val = (el.value || '').trim();
      if (el.hasAttribute('required') && !val){
        if (el.tagName === 'SELECT') return 'Seleziona un\'opzione.';
        return 'Questo campo è obbligatorio.';
      }
      if (el.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){
        return 'Inserisci un indirizzo email valido (es. nome@azienda.it).';
      }
      return '';
    }

    form.addEventListener('input', function(e){
      if (e.target && e.target.matches('input, select, textarea')) clearFieldError(e.target);
    });
    form.addEventListener('change', function(e){
      if (e.target && e.target.matches('input, select, textarea')) clearFieldError(e.target);
    });

    var submitting = false;
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (submitting) return;
      status('', true);

      if (form.hasAttribute('novalidate')){
        var firstInvalid = null;
        form.querySelectorAll('[required], input[type="email"]').forEach(function(el){
          var msg = validateField(el);
          if (msg){
            setFieldError(el, msg);
            if (!firstInvalid) firstInvalid = el;
          } else {
            clearFieldError(el);
          }
        });
        if (firstInvalid){
          status('Controlla i campi evidenziati.', false);
          firstInvalid.focus();
          return;
        }
      } else if (!form.checkValidity()){
        form.reportValidity();
        return;
      }

      var fd = new FormData(form);
      var payload = {};
      fd.forEach(function(v, k){ payload[k] = v; });
      payload._subject = 'Richiesta dal sito michelefaccoli.com';
      var btn = form.querySelector('button[type="submit"]');
      var oldLabel = btn ? btn.textContent : '';
      submitting = true;
      if (btn){
        btn.setAttribute('aria-disabled', 'true');
        btn.textContent = 'Invio in corso…';
      }
      fetch('https://formsubmit.co/ajax/info@michelefaccoli.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function(r){ return r.json(); }).then(function(j){
        if (j && (j.success === 'true' || j.success === true)){
          submitting = false;
          form.reset();
          form.querySelectorAll('[aria-invalid]').forEach(clearFieldError);
          if (btn){
            btn.removeAttribute('aria-disabled');
            btn.textContent = 'Richiesta inviata ✓';
          }
          status('Grazie! Rispondo entro un giorno lavorativo', true);
        } else { throw new Error('submit-failed'); }
      }).catch(function(){
        submitting = false;
        if (btn){
          btn.removeAttribute('aria-disabled');
          btn.textContent = oldLabel;
        }
        status('Invio non riuscito. Scrivimi direttamente: info@michelefaccoli.com', false);
      });
    });
  }
})();
