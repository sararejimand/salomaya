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
  
  // 6. Lightbox
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');

  function openLightbox(card) {
    if (!lightbox || !card) return;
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

  document.querySelectorAll('.gallery-card').forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

});
