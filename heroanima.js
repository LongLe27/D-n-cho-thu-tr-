// ===== Hero Animation — PhòngTốt.vn =====

(function () {

  const hero = document.querySelector('.hero');
  if (!hero) return;

  // ── 1. CANVAS NỀN (bong bóng nổi) ──────────────────────────────────
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0',
    width: '100%', height: '100%',
    pointerEvents: 'none', opacity: '0.5',
  });
  hero.style.position = 'relative';
  hero.insertBefore(canvas, hero.firstChild);

  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const bubbles = Array.from({ length: 22 }, () => ({
    x: Math.random() * 1200,
    y: Math.random() * 600 + 80,
    r: 3 + Math.random() * 14,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.2 - Math.random() * 0.45,
    a: 0.1 + Math.random() * 0.5,
  }));

  function drawBubbles() {
    ctx.clearRect(0, 0, W, H);
    bubbles.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${b.a})`;
      ctx.fill();

      b.x += b.vx; b.y += b.vy;
      if (b.y < -20)      { b.y = H + 20; b.x = Math.random() * W; }
      if (b.x < -20)        b.x = W + 20;
      if (b.x > W + 20)    b.x = -20;
    });
    requestAnimationFrame(drawBubbles);
  }
  drawBubbles();


  // ── 2. FLOATING CARDS ────────────────────────────────────────────────
  const listings = [
    { emoji: '🏠', price: '2.5tr', area: 'Cầu Giấy', tag: 'Mới' },
    { emoji: '🏢', price: '4.2tr', area: 'Bình Thạnh', tag: 'Hot' },
    { emoji: '🏡', price: '3.0tr', area: 'Bách Khoa', tag: '' },
    { emoji: '🏘️', price: '1.8tr', area: 'Đông Anh', tag: '2 phòng' },
    { emoji: '🏙️', price: '5.5tr', area: 'Quận 1', tag: 'Mới' },
  ];

  const positions = [
    { top: '12%', left: '-130px',  rot: '-6deg',  delay: '0s'    },
    { top: '55%', left: '-110px',  rot:  '5deg',  delay: '0.6s'  },
    { top: '18%', right: '-130px', rot:  '7deg',  delay: '0.3s'  },
    { top: '58%', right: '-110px', rot: '-5deg',  delay: '0.9s'  },
    { top: '80%', left: '50%',     rot:  '3deg',  delay: '1.2s', transform: 'translateX(-50%)' },
  ];

  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatCard {
      0%,100% { transform: var(--fc-base) translateY(0px) rotate(var(--fc-rot)); }
      50%      { transform: var(--fc-base) translateY(-10px) rotate(var(--fc-rot)); }
    }
    @keyframes fadeSlideIn {
      from { opacity:0; transform: var(--fc-base) translateY(24px) rotate(var(--fc-rot)); }
      to   { opacity:1; transform: var(--fc-base) translateY(0px) rotate(var(--fc-rot)); }
    }
    .hero-float-card {
      position: absolute;
      background: rgba(255,255,255,0.14);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 0.5px solid rgba(255,255,255,0.3);
      border-radius: 14px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 140px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.18);
      animation:
        fadeSlideIn 0.6s var(--fc-delay) both ease-out,
        floatCard 4s var(--fc-delay) infinite ease-in-out;
      cursor: default;
      z-index: 2;
    }
    .hero-float-card .fc-emoji { font-size: 26px; line-height:1; }
    .hero-float-card .fc-info  { display:flex; flex-direction:column; gap:1px; }
    .hero-float-card .fc-price {
      font-family:'Playfair Display',serif;
      font-size:14px; font-weight:600;
      color:#fff; line-height:1;
    }
    .hero-float-card .fc-area  { font-size:11px; color:rgba(255,255,255,0.7); }
    .hero-float-card .fc-badge {
      position:absolute; top:-7px; right:8px;
      background:#e8a045; color:#fff;
      font-size:10px; font-weight:500;
      padding:2px 8px; border-radius:20px;
    }
    @media(max-width:640px){ .hero-float-card{ display:none; } }
  `;
  document.head.appendChild(style);

  listings.slice(0, 5).forEach((item, i) => {
    const pos = positions[i];
    const card = document.createElement('div');
    card.className = 'hero-float-card';
    const base = pos.transform || '';
    card.style.cssText = `
      --fc-rot: ${pos.rot};
      --fc-delay: ${pos.delay};
      --fc-base: ${base};
      ${pos.top    ? 'top:' + pos.top + ';'     : ''}
      ${pos.left   ? 'left:' + pos.left + ';'   : ''}
      ${pos.right  ? 'right:' + pos.right + ';' : ''}
      ${pos.bottom ? 'bottom:' + pos.bottom + ';': ''}
    `;
    card.innerHTML = `
      ${item.tag ? `<div class="fc-badge">${item.tag}</div>` : ''}
      <div class="fc-emoji">${item.emoji}</div>
      <div class="fc-info">
        <div class="fc-price">${item.price}/tháng</div>
        <div class="fc-area">${item.area}</div>
      </div>
    `;
    hero.appendChild(card);
  });


  // ── 3. COUNTER ANIMATION (stats) ────────────────────────────────────
  const statNums = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const raw = el.textContent.trim();
      const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
      const suffix = raw.replace(/[0-9.]/g, '');
      if (isNaN(num)) return;

      let start = 0, dur = 1400, startTime = null;
      function step(ts) {
        if (!startTime) startTime = ts;
        const p = Math.min((ts - startTime) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const val = ease * num;
        el.textContent = (num % 1 === 0 ? Math.floor(val) : val.toFixed(1)) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => counterObserver.observe(el));

})();