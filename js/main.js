(function () {

    /* ── 1. SCROLL PROGRESS BAR ── */
    const bar = document.getElementById('scroll-bar');
    function updateBar() {
      const s = document.documentElement.scrollTop;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (s / h) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', updateBar, { passive: true });

    /* ── 2. CURSOR SPOTLIGHT ── */
    const light = document.getElementById('cursor-light');
    document.addEventListener('mousemove', e => {
      light.style.left = e.clientX + 'px';
      light.style.top  = e.clientY + 'px';
    });

    /* ── 3. PARTICLES ── */
    const canvas = document.getElementById('particle-canvas');
    const ctx    = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = document.documentElement.scrollHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const COLORS = [
      'rgba(100,60,220,',
      'rgba(230,55,72,',
      'rgba(200,160,48,',
      'rgba(60,140,230,',
    ];

    for (let i = 0; i < 72; i++) {
      particles.push({
        x:  Math.random() * window.innerWidth,
        y:  Math.random() * 4000,
        r:  Math.random() * 1.8 + 0.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(Math.random() * 0.35 + 0.08),
        a:  Math.random() * Math.PI * 2,
        col: COLORS[Math.floor(Math.random() * COLORS.length)],
        op: Math.random() * 0.55 + 0.15,
      });
    }

    let lastT = 0;
    function animParticles(ts) {
      const dt = Math.min(ts - lastT, 32); lastT = ts;
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        p.a += 0.008;
        if (p.y < -20) { p.y = H + 10; p.x = Math.random() * W; }
        ctx.beginPath();
        ctx.arc(
          p.x + Math.sin(p.a) * 18,
          p.y + Math.cos(p.a * 0.7) * 12,
          p.r, 0, Math.PI * 2
        );
        ctx.fillStyle = p.col + p.op + ')';
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.col + '0.6)';
        ctx.fill();
      }
      requestAnimationFrame(animParticles);
    }
    requestAnimationFrame(animParticles);

    /* ── 4. SCROLL REVEAL ── */
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -32px 0px' });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

    /* ── 5. COUNTER ANIMATION ── */
    function animateCount(el, target, suffix, duration) {
      let start = null;
      const isTop = suffix === 'ТОП 5';
      if (isTop) return;
      function step(ts) {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(ease * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const statsObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const text = el.textContent.trim();
        if (text === '26')    animateCount(el, 26,    '',  1400);
        if (text === '1247+') animateCount(el, 1247,  '+', 1800);
        statsObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-val').forEach(el => statsObs.observe(el));

    /* ── 6. 3D TILT ON CARDS ── */
    function addTilt(sel, strength) {
      document.querySelectorAll(sel).forEach(card => {
        card.addEventListener('mousemove', e => {
          const r   = card.getBoundingClientRect();
          const cx  = r.left + r.width  / 2;
          const cy  = r.top  + r.height / 2;
          const dx  = (e.clientX - cx) / (r.width  / 2);
          const dy  = (e.clientY - cy) / (r.height / 2);
          card.style.transform =
            `perspective(700px) rotateY(${dx * strength}deg) rotateX(${-dy * strength}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
    addTilt('.svc-card',  5);
    addTilt('.port-card', 4);
    addTilt('.rev-card',  3);

    /* ── 7. ANIMATED CONIC BORDER ON SVC CARDS ── */
    document.querySelectorAll('.svc-card').forEach(card => {
      // inject card-glow div
      const glow = document.createElement('div');
      glow.className = 'card-glow';
      card.insertBefore(glow, card.firstChild);

      let angle = 0, raf = null;
      card.addEventListener('mouseenter', () => {
        function spin() {
          angle = (angle + 1.4) % 360;
          glow.style.setProperty('--angle', angle + 'deg');
          raf = requestAnimationFrame(spin);
        }
        raf = requestAnimationFrame(spin);
      });
      card.addEventListener('mouseleave', () => {
        cancelAnimationFrame(raf);
      });
    });

    /* ── 8. MAGNETIC BUTTONS ── */
    document.querySelectorAll('.btn-primary, .btn-secondary, .about-cta, .hero-cta').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r  = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width  / 2)) * 0.22;
        const dy = (e.clientY - (r.top  + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    /* ── 9. PORTFOLIO FILTER ── */
    document.querySelectorAll('.pf-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    /* ── 10. NAVBAR SHRINK ON SCROLL ── */
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 80) {
        navbar.style.height     = '52px';
        navbar.style.background = 'rgba(8,5,26,0.95)';
      } else {
        navbar.style.height     = '';
        navbar.style.background = '';
      }
    }, { passive: true });

    /* ── 11. LOGO ENTRANCE ── */
    const logoImg = document.querySelector('.logo img');
    if (logoImg) {
      logoImg.style.animation = 'card-in 0.8s 0.1s cubic-bezier(0.22,1,0.36,1) both';
    }

  })();

    /* ── Mobile menu ── */
    const burger = document.getElementById('nav-burger');
    const mMenu  = document.getElementById('mobile-menu');
    if (burger && mMenu) {
      burger.addEventListener('click', () => {
        const open = mMenu.classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
        const spans = burger.querySelectorAll('span');
        if (open) {
          spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
          spans[1].style.opacity   = '0';
          spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
        } else {
          spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
      });
    }
    window.closeMobileMenu = function() {
      if (mMenu) mMenu.classList.remove('open');
      if (burger) {
        burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    };