/* ═══════════════════════════════════════
   INDOSECURE — Script Engine (Minimalist)
   ═══════════════════════════════════════ */

const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

// ── Custom Cursor ──
(function initCursor() {
  if (isTouch) return;
  const dot   = document.getElementById('cursor');
  const trail = document.getElementById('cursor-trail');
  let mx = 0, my = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function tick() {
    tx += (mx - tx) * 0.13;
    ty += (my - ty) * 0.13;
    dot.style.left   = mx + 'px';
    dot.style.top    = my + 'px';
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(tick);
  }
  tick();

  document.querySelectorAll('a, button, input, .faq-q, .pipe-node, .cap-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.classList.add('expand');
      trail.classList.add('expand');
    });
    el.addEventListener('mouseleave', () => {
      dot.classList.remove('expand');
      trail.classList.remove('expand');
    });
  });
})();

// ── Subtle canvas background: noise field ──
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, running = true;

  const POINT_COUNT = isTouch ? 60 : 140;
  const points = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let mouseX = -9999, mouseY = -9999;
  document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
  document.addEventListener('mouseleave', () => { mouseX = -9999; mouseY = -9999; });

  class Point {
    constructor() { this.init(); }
    init() {
      this.x  = Math.random() * (W || 800);
      this.y  = Math.random() * (H || 600);
      this.vx = (Math.random() - 0.5) * 0.18;
      this.vy = (Math.random() - 0.5) * 0.18;
      this.r  = Math.random() * 2 + 0.5;
      this.alpha = Math.random() * 0.2 + 0.04;
      this.red = Math.random() > 0.7;
    }
    update() {
      const dx   = this.x - mouseX;
      const dy   = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        const f = (1 - dist / 100) * 1.4;
        this.vx += (dx / dist) * f * 0.06;
        this.vy += (dy / dist) * f * 0.06;
      }
      this.vx *= 0.98;
      this.vy *= 0.98;
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.init();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.red
        ? `rgba(192,57,43,${this.alpha})`
        : `rgba(12,12,11,${this.alpha * 0.6})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < POINT_COUNT; i++) points.push(new Point());

  const MAX_DIST = 80;

  function frame() {
    ctx.clearRect(0, 0, W, H);
    if (!running) { requestAnimationFrame(frame); return; }
    for (const p of points) { p.update(); p.draw(); }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < MAX_DIST * MAX_DIST) {
          const d = Math.sqrt(d2);
          const a = 0.035 * (1 - d / MAX_DIST);
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.strokeStyle = `rgba(192,57,43,${a})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  frame();

  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
})();

// ── 3D Card Tilt Engine ──
(function init3DTilt() {
  if (isTouch) return;

  // Apply tilt to any element with class tilt-card
  function applyTilt(el, maxTilt = 12, scale = 1.03) {
    el.classList.add('tilt-card');
    // add shine layer
    const shine = document.createElement('div');
    shine.className = 'tilt-shine';
    el.appendChild(shine);

    el.addEventListener('mousemove', e => {
      const r   = el.getBoundingClientRect();
      const cx  = r.left + r.width  / 2;
      const cy  = r.top  + r.height / 2;
      const dx  = (e.clientX - cx) / (r.width  / 2);   // -1 to 1
      const dy  = (e.clientY - cy) / (r.height / 2);
      const rx  = -dy * maxTilt;
      const ry  =  dx * maxTilt;
      const mxPct = ((e.clientX - r.left) / r.width  * 100).toFixed(1) + '%';
      const myPct = ((e.clientY - r.top)  / r.height * 100).toFixed(1) + '%';
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(${scale},${scale},${scale})`;
      shine.style.background = `radial-gradient(circle at ${mxPct} ${myPct}, rgba(255,255,255,0.22) 0%, transparent 65%)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      el.style.transition = 'transform 0.55s cubic-bezier(0.23,1,0.32,1)';
      setTimeout(() => { el.style.transition = ''; }, 560);
    });

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'transform 0.08s linear';
    });
  }

  // Cards to tilt
  document.querySelectorAll('.cap-card').forEach(el => applyTilt(el, 10, 1.03));
  document.querySelectorAll('.rm-card').forEach(el => applyTilt(el, 7, 1.02));
  document.querySelectorAll('.faq-item').forEach(el => applyTilt(el, 4, 1.01));

  // Terminal gets a gentle tilt too
  const term = document.querySelector('.terminal');
  if (term) applyTilt(term, 5, 1.01);
})();

// ── Hero Parallax ──
(function initHeroParallax() {
  if (isTouch) return;
  const hero  = document.querySelector('.hero');
  const inner = document.querySelector('.hero-inner');
  if (!hero || !inner) return;

  inner.style.transformStyle = 'preserve-3d';
  inner.style.perspective = '1000px';

  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;  // -1 to 1
    const dy = (e.clientY - cy) / cy;

    // Subtle whole-scene tilt
    inner.style.transform = `perspective(1000px) rotateY(${dx * 4}deg) rotateX(${-dy * 3}deg)`;
    inner.style.transition = 'transform 0.1s linear';

    // canvas parallax shift
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
      canvas.style.transform = `translate(${dx * -12}px, ${dy * -8}px)`;
      canvas.style.transition = 'transform 0.15s linear';
    }
  });

  hero.addEventListener('mouseleave', () => {
    inner.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
    inner.style.transition = 'transform 0.8s cubic-bezier(0.23,1,0.32,1)';
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
      canvas.style.transform = 'translate(0,0)';
      canvas.style.transition = 'transform 0.8s cubic-bezier(0.23,1,0.32,1)';
    }
  });
})();

// ── Magnetic Buttons ──
(function initMagnetic() {
  if (isTouch) return;

  document.querySelectorAll('.cta-btn, .nav-cta').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) * 0.25;
      const dy = (e.clientY - cy) * 0.25;
      btn.style.transform  = `translate(${dx}px, ${dy}px)`;
      btn.style.transition = 'transform 0.1s linear';
      // shine tracking for cta-btn
      const mxPct = ((e.clientX - r.left) / r.width  * 100).toFixed(1);
      const myPct = ((e.clientY - r.top)  / r.height * 100).toFixed(1);
      btn.style.setProperty('--mx', mxPct + '%');
      btn.style.setProperty('--my', myPct + '%');
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform  = 'translate(0,0)';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1), background 0.2s';
    });
  });
})();

// ── Pipe step hover depth ──
(function initPipeDepth() {
  if (isTouch) return;
  document.querySelectorAll('.pipe-node').forEach((el, i) => {
    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width  - 0.5) * 14;
      const dy = ((e.clientY - r.top)  / r.height - 0.5) * 10;
      el.style.transform  = `perspective(600px) rotateY(${dx}deg) rotateX(${-dy}deg) translateY(-6px)`;
      el.style.transition = 'transform 0.08s linear';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform  = 'perspective(600px) rotateX(0) rotateY(0) translateY(0)';
      el.style.transition = 'transform 0.55s cubic-bezier(0.23,1,0.32,1)';
    });
  });
})();

// ── Nav scroll ──
(function initNav() {
  const nav = document.getElementById('main-nav');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  });
})();

// ── Mobile menu ──
(function initMobileMenu() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
})();



// ── Waitlist form ──
(function initWaitlist() {
  function bind(inputId, btnId, msgId) {
    const inp = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    const msg = document.getElementById(msgId);
    if (!inp || !btn) return;

    async function submit() {
      const email = inp.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        inp.style.outline = '2px solid #e53935';
        setTimeout(() => { inp.style.outline = ''; }, 1200);
        return;
      }
      inp.style.outline = '';
      btn.textContent = 'Sending…';
      btn.disabled = true;

      try {
        const res = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json().catch(() => ({}));
        console.log('Waitlist response:', res.status, data);
        if (res.ok) {
          btn.textContent = '✓ Joined';
          btn.style.background = '#2e7d32';
          if (msg) msg.style.display = 'block';
          inp.value = '';
        } else {
          console.error('Waitlist error:', data);
          btn.textContent = 'Try again';
          btn.disabled = false;
          btn.style.background = '#e53935';
          setTimeout(() => {
            btn.textContent = 'Get early access';
            btn.style.background = '';
            btn.disabled = false;
          }, 2500);
        }
      } catch (err) {
        console.error('Waitlist fetch error:', err);
        btn.textContent = 'Try again';
        btn.disabled = false;
        setTimeout(() => {
          btn.textContent = 'Get early access';
          btn.disabled = false;
        }, 2500);
      }
    }
    btn.addEventListener('click', submit);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  }
  bind('waitlistEmail',  'waitlistBtn',  'form-success');
  bind('waitlistEmail2', 'waitlistBtn2', 'form-success2');
})();

// ── FAQ accordion ──
(function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item   = q.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
    q.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); q.click(); }
    });
  });
})();

// ── Scroll reveal ──
(function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = e.target.dataset.delayI ? parseInt(e.target.dataset.delayI) * 70 : 0;
        setTimeout(() => e.target.classList.add('revealed'), delay);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
  els.forEach(el => obs.observe(el));
})();

// ── Terminal simulator ──
(function initTerminal() {
  const output = document.getElementById('terminal-output');
  if (!output) return;

  const lines = [
    { text: '$ indosecure scan --target 192.168.1.100 --mode full', cls: 't-cmd', delay: 600 },
    { text: '', cls: '', delay: 300 },
    { text: '[■] INDOSECURE v1.0 — AI Penetration Testing Engine', cls: 't-info', delay: 400 },
    { text: '[■] Initializing neural network pipeline...', cls: 't-info', delay: 500 },
    { text: '', cls: '', delay: 200 },
    { text: '[→] Phase 1: Reconnaissance', cls: 't-warn', delay: 400 },
    { text: '    Scanning target: 192.168.1.100', cls: 't-dim t-indent', delay: 300 },
    { text: '    Discovered 7 open ports', cls: 't-info t-indent', delay: 350 },
    { text: '    Services: nginx/1.18, OpenSSH 8.9, PostgreSQL 14.2', cls: 't-info t-indent', delay: 300 },
    { text: '', cls: '', delay: 200 },
    { text: '[→] Phase 2: Neural Classification', cls: 't-warn', delay: 400 },
    { text: '    Loading PentestNet model... ready', cls: 't-dim t-indent', delay: 450 },
    { text: '    Attack surface confidence: 94.2%', cls: 't-info t-indent', delay: 350 },
    { text: '    High-risk vectors identified: 3', cls: 't-crit t-indent', delay: 300 },
    { text: '', cls: '', delay: 200 },
    { text: '[→] Phase 3: CVE Intelligence', cls: 't-warn', delay: 400 },
    { text: '    Querying FAISS index (40+ sources)...', cls: 't-dim t-indent', delay: 400 },
    { text: '    ├─ CRITICAL  CVE-2024-32004  (CVSS 9.8)', cls: 't-crit t-indent', delay: 350 },
    { text: '    ├─ HIGH      CVE-2024-28182  (CVSS 8.1)', cls: 't-crit t-indent', delay: 300 },
    { text: '    └─ MEDIUM    CVE-2024-10979  (CVSS 6.5)', cls: 't-warn t-indent', delay: 300 },
    { text: '', cls: '', delay: 200 },
    { text: '[→] Phase 4: LLM Analysis', cls: 't-warn', delay: 400 },
    { text: '    Generating threat narrative (Mistral 7B)...', cls: 't-dim t-indent', delay: 500 },
    { text: '    Remediation steps: 12 generated', cls: 't-info t-indent', delay: 300 },
    { text: '', cls: '', delay: 300 },
    { text: '[✓] Scan complete in 47.3s', cls: 't-ok', delay: 400 },
    { text: '[✓] Report: indosecure_report_20260505.pdf', cls: 't-ok', delay: 300 },
  ];

  let idx = 0;
  let started = false;

  function runLine() {
    if (idx >= lines.length) {
      setTimeout(() => { output.innerHTML = ''; idx = 0; runLine(); }, 5000);
      return;
    }
    const { text, cls, delay } = lines[idx];
    const div = document.createElement('div');
    div.className = `t-line ${cls}`;
    div.textContent = text || '\u00A0';
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
    idx++;
    setTimeout(runLine, delay);
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      obs.disconnect();
      setTimeout(runLine, 300);
    }
  }, { threshold: 0.2 });

  obs.observe(output.closest('.terminal-wrap'));
})();

// ── Stat counter animation ──
(function initCounters() {
  const stats = document.querySelectorAll('.stat-n[data-count]');
  if (!stats.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.dataset.count);
      let start = 0;
      const step = Math.ceil(end / 30);
      const timer = setInterval(() => {
        start = Math.min(start + step, end);
        el.textContent = start;
        if (start >= end) clearInterval(timer);
      }, 40);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  stats.forEach(s => obs.observe(s));
})();
