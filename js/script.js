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
});
