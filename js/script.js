document.addEventListener('DOMContentLoaded', () => {
  // 1. Menu mobile responsive
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Fond étoilé subtil (ambiance spatiale AURORA)
  const canvas = document.getElementById('starfield');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    const starCount = 95;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function initStars() {
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.3,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.15 + 0.03,
        tint: Math.random() > 0.8 ? '#AE2831' : '#F6EFF0'
      }));
    }

    function animateStars() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.y -= s.speed;
        if (s.y < 0) {
          s.y = canvas.height;
          s.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = s.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(animateStars);
    }

    resizeCanvas();
    initStars();
    animateStars();
    window.addEventListener('resize', () => {
      resizeCanvas();
      initStars();
    });
  }

  // 3. Validation du formulaire Canal Direct
  const alertForm = document.getElementById('alertForm');
  const emailInput = document.getElementById('emailInput');
  const formFeedback = document.getElementById('formFeedback');

  if (alertForm && emailInput && formFeedback) {
    alertForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        formFeedback.textContent = 'Veuillez saisir une adresse e-mail valide pour recevoir les transmissions.';
        formFeedback.style.color = '#AE2831';
        return;
      }

      formFeedback.textContent = `Signal confirmé : ${email} est désormais relié au canal de la cellule SALOMAYA.`;
      formFeedback.style.color = '#F6EFF0';
      emailInput.value = '';
    });
  }

  // 4. Chargement dynamique des missions depuis data/missions.json
  const missionsGrid = document.getElementById('missionsGrid');

  if (missionsGrid) {
    fetch('data/missions.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Erreur lors du chargement de missions.json');
        }
        return response.json();
      })
      .then((missions) => {
        missionsGrid.innerHTML = missions
          .map((mission) => {
            let formattedDateTime = mission.datetime || '';
            if (mission.datetime && mission.datetime.includes(' ')) {
              const [datePart, timePart] = mission.datetime.split(' ');
              const [year, month, day] = datePart.split('-');
              if (year && month && day) {
                formattedDateTime = `${day}/${month}/${year} • ${timePart}`;
              }
            }

            return `
              <article class="transmission-card">
                <div class="transmission-meta">
                  <span class="badge-tag">${mission.phase}</span>
                  <span class="mission-status">${mission.date}</span>
                </div>
                <time class="mission-datetime" datetime="${mission.datetime}">${formattedDateTime}</time>
                <h3>${mission.titre}</h3>
                <p>${mission.description}</p>
              </article>
            `;
          })
          .join('');
      })
      .catch((error) => {
        console.error(error);
        missionsGrid.innerHTML =
          '<p>Impossible de charger les transmissions pour le moment.</p>';
      });
  }

  // 5. Gestion du Mode Dégradé (Tempête solaire EVT04-C) & texte corrompu temporaire
  const toggleBtn = document.getElementById('degradedToggleBtn');
  const alertMessage = document.getElementById('solarAlertMessage');
  const hudTop = document.querySelector('.hud-top');
  let corruptionTimer = null;

  function scrambleString(str) {
    const glitchChars = '#%&@*!?/\\01';
    return str
      .split('')
      .map((char) => {
        if (char === ' ' || Math.random() > 0.22) return char;
        return glitchChars[Math.floor(Math.random() * glitchChars.length)];
      })
      .join('');
  }

  function startCorruptionEffect() {
    stopCorruptionEffect();
    corruptionTimer = setInterval(() => {
      if (!document.body.classList.contains('degraded-mode')) return;

      const targets = document.querySelectorAll('.transmission-card h3, .pillar-card h3, .hud-badge');
      if (!targets.length) return;

      const target = targets[Math.floor(Math.random() * targets.length)];
      if (target.dataset.corrupting === 'true') return;

      const originalText = target.textContent;
      target.dataset.corrupting = 'true';
      target.classList.add('corrupted-flash');
      target.textContent = scrambleString(originalText);

      // Rétablit immédiatement le vrai texte après 260 ms pour garantir la lisibilité
      setTimeout(() => {
        target.textContent = originalText;
        target.classList.remove('corrupted-flash');
        delete target.dataset.corrupting;
      }, 260);
    }, 2800);
  }

  function stopCorruptionEffect() {
    if (corruptionTimer) {
      clearInterval(corruptionTimer);
      corruptionTimer = null;
    }
  }

  function updateDegradedUI(isDegraded) {
    document.body.classList.toggle('degraded-mode', isDegraded);

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDegraded));
      toggleBtn.textContent = isDegraded
        ? 'Rétablir liaison normale'
        : 'Simuler tempête solaire';
    }

    if (alertMessage) {
      alertMessage.textContent = isDegraded
        ? 'ALERTE CCA — SECONDE TEMPÊTE SOLAIRE DE GRANDE AMPLEUR • COMMUNICATIONS DÉGRADÉES • PROTOCOLE COM-DEGRAD ACTIF'
        : 'STATUT CCA — LIAISON ORBITALE NOMINALE • COMMUNICATIONS STABILISÉES';
    }

    if (hudTop) {
      hudTop.textContent = isDegraded ? 'SIGNAL : DÉGRADÉ (42%)' : 'SIGNAL : OPTIMAL';
    }

    if (isDegraded) {
      startCorruptionEffect();
    } else {
      stopCorruptionEffect();
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextState = !document.body.classList.contains('degraded-mode');
      updateDegradedUI(nextState);
    });
  }

  // Initialisation selon la classe présente sur <body>
  updateDegradedUI(document.body.classList.contains('degraded-mode'));

  // 6. Slider Galerie & Lightbox
  const sliderTrack = document.getElementById('sliderTrack');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dotsContainer = document.getElementById('sliderDots');
  const cards = sliderTrack ? Array.from(sliderTrack.querySelectorAll('.gallery-card')) : [];

  let currentIndex = 0;

  function getVisibleCount() {
    if (window.innerWidth <= 720) return 1;
    if (window.innerWidth <= 960) return 2;
    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCount());
  }

  function renderDots() {
    if (!dotsContainer) return;
    const maxIdx = getMaxIndex();
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxIdx; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', `Aller à la position ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function goToSlide(index) {
    if (!sliderTrack || !cards.length) return;
    const maxIdx = getMaxIndex();
    currentIndex = Math.max(0, Math.min(index, maxIdx));

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(sliderTrack).gap) || 0;
    const offset = currentIndex * (cardWidth + gap);
    sliderTrack.style.transform = `translateX(-${offset}px)`;

    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= maxIdx;

    if (dotsContainer) {
      Array.from(dotsContainer.children).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  if (sliderTrack) {
    let startX = 0;
    let isDragging = false;

    sliderTrack.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      isDragging = true;
    });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    });
  }

  window.addEventListener('resize', () => {
    renderDots();
    goToSlide(currentIndex);
  });

  renderDots();
  goToSlide(0);

  // Lightbox
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let activeCardIndex = 0;

  function openLightbox(index) {
    if (!lightbox || !cards.length) return;
    activeCardIndex = (index + cards.length) % cards.length;
    const card = cards[activeCardIndex];
    const img = card.querySelector('img');
    lightboxImg.src = img ? img.src : '';
    lightboxImg.alt = img ? img.alt : '';
    lightboxTitle.textContent = card.dataset.title || '';
    lightboxMeta.textContent = `Lieu : ${card.dataset.location || ''} • Date : ${card.dataset.date || ''} • Astronaute : ${card.dataset.astronaut || ''}`;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => openLightbox(activeCardIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => openLightbox(activeCardIndex + 1));
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activeCardIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(activeCardIndex + 1);
  });
});



//Carte interactive Eva
  const poiData = {
    1: {
      cx: 65,
      cy: 225,
      title: 'Étape 01 — Déploiement module d’atterrissage (Point de départ)',
      time: '10:30 UTC',
      desc: 'Sortie du sas et vérification des combinaisons. Sol stable, visibilité nominale dans la vallée d’Aurelia.'
    },
    2: {
      cx: 165,
      cy: 185,
      title: 'Étape 02 — Prélèvement formations stratifiées (Zone tampon)',
      time: '10:36 UTC',
      desc: 'Échantillonnage des roches stratifiées observées lors du survol basse altitude. Relevés spectroscopiques transmis.'
    },
    3: {
      cx: 265,
      cy: 140,
      title: 'Étape 03 — Détection optique à 200 mètres',
      time: '10:42 UTC',
      desc: 'Identification d’un point de réflexion inhabituel non rocheux en direction du centre du secteur 7.'
    },
    4: {
      cx: 365,
      cy: 85,
      title: 'Étape 04 — Formation cristalline (Position actuelle)',
      time: '10:49 UTC',
      desc: 'Observation directe par Lt. Laurent et Spc. Wong : structure translucide de ~3 mètres émettant une pulsation lumineuse faible et régulière.'
    }
  };

  const mapPois = document.querySelectorAll('.map-poi');
  const activeMarker = document.getElementById('activeMarker');
  const poiTitle = document.getElementById('poiTitle');
  const poiTime = document.getElementById('poiTime');
  const poiDesc = document.getElementById('poiDesc');

  mapPois.forEach((poi) => {
    const selectPoi = () => {
      const step = poi.dataset.step;
      const info = poiData[step];
      if (!info || !poiTitle) return;

      poiTitle.textContent = info.title;
      poiTime.textContent = info.time;
      poiDesc.textContent = info.desc;

      if (activeMarker) {
        const dx = info.cx - 365;
        const dy = info.cy - 85;
        activeMarker.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    };

    poi.addEventListener('click', selectPoi);
    poi.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPoi();
      }
    });
  });
  
// 7. Système d'alerte signal électromagnétique anormal
  const signalAlertBox = document.getElementById('signalAlertBox');
  const signalBadge = document.getElementById('signalClassificationBadge');
  const signalModeBtn = document.getElementById('signalModeBtn');
  const signalTitle = document.getElementById('signalAlertTitle');
  const signalSummary = document.getElementById('signalAlertSummary');
  const signalUpdatesList = document.getElementById('signalUpdatesList');

  const SIGNAL_STATES = {
    confidential: {
      badge: 'CONFIDENTIEL',
      button: 'Passer en PUBLIC',
      pressed: 'false',
      title: 'Détection signal électromagnétique anormal',
      summary:
        "Émission électromagnétique atypique captée en provenance de la Vallée d'Aurelia (secteur 7). Donnée maintenue sous accès restreint le temps de l'analyse spectrale."
    },
    public: {
      badge: 'PUBLIC',
      button: 'Repasser en CONFIDENTIEL',
      pressed: 'true',
      title: 'Communiqué officiel — Signal électromagnétique anormal (Vallée d’Aurelia)',
      summary:
        "La cellule SALOMAYA rend publics les relevés du signal électromagnétique détecté dans la Vallée d'Aurelia (secteur 7). L'équipage est informé et poursuit le suivi."
    }
  };

  function setSignalClassification(mode) {
    if (!signalAlertBox) return;
    const state = SIGNAL_STATES[mode] || SIGNAL_STATES.confidential;
    const isPublic = mode === 'public';

    signalAlertBox.dataset.classification = isPublic ? 'public' : 'confidential';
    signalAlertBox.classList.toggle('is-public', isPublic);
    signalAlertBox.classList.toggle('is-confidential', !isPublic);

    if (signalBadge) signalBadge.textContent = state.badge;
    if (signalTitle) signalTitle.textContent = state.title;
    if (signalSummary) signalSummary.textContent = state.summary;
    if (signalModeBtn) {
      signalModeBtn.textContent = state.button;
      signalModeBtn.setAttribute('aria-pressed', state.pressed);
    }
  }

  function addSignalUpdate(timestampLabel, message) {
    if (!signalUpdatesList) return;
    const li = document.createElement('li');
    const timeSpan = document.createElement('span');
    timeSpan.className = 'update-time';
    timeSpan.textContent = timestampLabel;

    const textSpan = document.createElement('span');
    textSpan.className = 'update-text';
    textSpan.textContent = message;

    li.append(timeSpan, textSpan);
    signalUpdatesList.prepend(li);
  }

  window.pushSignalUpdate = addSignalUpdate;

  if (signalModeBtn && signalAlertBox) {
    signalModeBtn.addEventListener('click', () => {
      const current = signalAlertBox.dataset.classification || 'confidential';
      const next = current === 'confidential' ? 'public' : 'confidential';
      setSignalClassification(next);
    });
  }

  if (signalAlertBox) {
    setSignalClassification(signalAlertBox.dataset.classification || 'confidential');
  }

  // 8. Décodeur interactif de séquence
  const sequenceStream = document.getElementById('sequenceStream');
  const decoderStepBtn = document.getElementById('decoderStepBtn');
  const decoderAutoBtn = document.getElementById('decoderAutoBtn');
  const decoderResetBtn = document.getElementById('decoderResetBtn');
  const decoderStepLabel = document.getElementById('decoderStepLabel');
  const decoderProgressText = document.getElementById('decoderProgressText');
  const decoderStageNote = document.getElementById('decoderStageNote');
  const decoderHypothesis = document.getElementById('decoderHypothesis');

  const SEQUENCE_BLOCKS = [
    { raw: '0x47-A1', decoded: 'ÉCOUTE',  step: 1 },
    { raw: '0x47-B4', decoded: 'SECTEUR', step: 1 },
    { raw: '0x04-C2', decoded: 'SEPT',    step: 2 },
    { raw: '0x04-D9', decoded: 'RÉPONSE', step: 2 },
    { raw: '0x07-E3', decoded: 'REÇUE',   step: 3 },
    { raw: '0x07-F8', decoded: 'VOIX',    step: 3 },
    { raw: '0x99-G1', decoded: 'HUM.',    step: 4 },
    { raw: '0x99-H5', decoded: 'ATTENTE', step: 4 }
  ];

  const DECODER_STEPS = [
    {
      label: 'ÉTAPE 0 / 4 — SÉQUENCE BRUTE (4,7 s)',
      progress: '0 % décodé',
      note: "Signal brut capté sur le cycle de 4,7 s : répétition harmonique non naturelle détectée dans la structure cristalline du secteur 7.",
      hypothesis: "Hypothèse initiale (Protocole NOVA) : un motif récurrent est présent, mais aucune signification ne peut être affirmée avant isolation des blocs.",
      buttonText: "Décoder l'étape suivante"
    },
    {
      label: 'ÉTAPE 1 / 4 — ISOLATION DU MOTIF DE BASE',
      progress: '25 % décodé',
      note: "Extraction des deux premiers paquets récurrents (0x47-A1 / 0x47-B4), corrélés à l'accélération du cycle de 47 s vers 4,7 s.",
      hypothesis: "Hypothèse (Protocole NOVA) : le motif pourrait marquer une ouverture d'écoute ou un appel de synchronisation, sans certitude établie.",
      buttonText: "Poursuivre le décodage (2/4)"
    },
    {
      label: 'ÉTAPE 2 / 4 — CORRÉLATION STRUCTURALE',
      progress: '50 % décodé',
      note: "Alignement des paquets 0x04-C2 / 0x04-D9 avec les mesures électromagnétiques décuplées relevées par le Dr. Patel et le Lt. Laurent.",
      hypothesis: "Hypothèse (Protocole NOVA) : la séquence évoquerait une réaction liée au secteur 7, à traiter strictement comme une piste d'analyse.",
      buttonText: "Poursuivre le décodage (3/4)"
    },
    {
      label: 'ÉTAPE 3 / 4 — SYNCHRONISATION DES HARMONIQUES',
      progress: '75 % décodé',
      note: "Mise en évidence d'un écho structuré sur les blocs 0x07-E3 / 0x07-F8, en lien avec la transmission de la Cdt. Ripley.",
      hypothesis: "Hypothèse (Protocole NOVA) : un signal structuré semble répondre à l'observation, mais son origine et son intention restent hypothétiques.",
      buttonText: 'Révéler la synthèse finale (4/4)'
    },
    {
      label: 'ÉTAPE 4 / 4 — SYNTHÈSE DE SÉQUENCE (HYPOTHÈSE NOVA)',
      progress: '100 % décodé',
      note: "Séquence complète assemblée : « ÉCOUTE SECTEUR SEPT — RÉPONSE REÇUE — VOIX HUM. ATTENTE ». La décision sur la réponse humaine demeure ouverte.",
      hypothesis: "Conclusion prudente (Protocole NOVA) : cette lecture reste une hypothèse issue du décodage de la séquence ; aucune certitude absolue n'est déclarée.",
      buttonText: 'Séquence décodée'
    }
  ];

  let decoderStep = 0;
  let autoDecoderTimer = null;

  function stopAutoDecoder() {
    if (autoDecoderTimer) {
      clearInterval(autoDecoderTimer);
      autoDecoderTimer = null;
    }
    if (decoderAutoBtn) {
      decoderAutoBtn.textContent = 'Lecture auto (4,7 s)';
    }
  }

  function renderDecoder() {
    if (!sequenceStream) return;
    const info = DECODER_STEPS[decoderStep] || DECODER_STEPS[0];

    sequenceStream.innerHTML = SEQUENCE_BLOCKS.map((blk) => {
      const isDecoded = decoderStep >= blk.step;
      return `
        <div class="seq-token is-pulse ${isDecoded ? 'is-decoded' : ''}">
          <span class="seq-raw">${blk.raw}</span>
          <span class="seq-decoded">${isDecoded ? blk.decoded : '••••'}</span>
        </div>
      `;
    }).join('');

    if (decoderStepLabel) decoderStepLabel.textContent = info.label;
    if (decoderProgressText) decoderProgressText.textContent = info.progress;
    if (decoderStageNote) decoderStageNote.textContent = info.note;
    if (decoderHypothesis) decoderHypothesis.textContent = info.hypothesis;
    if (decoderStepBtn) {
      decoderStepBtn.textContent = info.buttonText;
      decoderStepBtn.disabled = decoderStep >= DECODER_STEPS.length - 1;
    }
  }

  function advanceDecoderStep() {
    if (decoderStep < DECODER_STEPS.length - 1) {
      decoderStep += 1;
      renderDecoder();
    } else {
      stopAutoDecoder();
    }
  }

  if (decoderStepBtn) {
    decoderStepBtn.addEventListener('click', () => {
      stopAutoDecoder();
      advanceDecoderStep();
    });
  }

  if (decoderAutoBtn) {
    decoderAutoBtn.addEventListener('click', () => {
      if (autoDecoderTimer) {
        stopAutoDecoder();
        return;
      }
      if (decoderStep >= DECODER_STEPS.length - 1) {
        decoderStep = 0;
        renderDecoder();
      }
      decoderAutoBtn.textContent = 'Arrêter la lecture auto';
      autoDecoderTimer = setInterval(() => {
        if (decoderStep < DECODER_STEPS.length - 1) {
          advanceDecoderStep();
        } else {
          stopAutoDecoder();
        }
      }, 4700);
    });
  }

  if (decoderResetBtn) {
    decoderResetBtn.addEventListener('click', () => {
      stopAutoDecoder();
      decoderStep = 0;
      renderDecoder();
    });
  }

  renderDecoder();


});
