// ===== PhòngTốt.vn — timphong.js (với Detail Panel + Ảnh thật) =====

let allRooms = [];
let currentSlide = 0;
let currentImages = [];
let selectedCardEl = null;

// ───────── LOAD DỮ LIỆU ─────────
async function loadRooms() {
  try {
    const response = await fetch('rooms.json');
    allRooms = await response.json();

    const params = new URLSearchParams(window.location.search);
    const area = params.get('area');
    const district = params.get('district');
    const price = params.get('price');

    if (area || district || price) {
      const filteredRooms = filterRooms({
        area: area || 'Hà Nội',
        district: district || '',
        priceLabel: price || 'Tất cả'
      });
      renderRooms(filteredRooms);
      if (area) document.querySelector('.area-select').value = area;
      if (district) document.querySelector('.district-input').value = district;
      if (price) document.querySelector('.price-select').value = price;
    } else {
      renderRooms(allRooms);
    }

    initializeFilters();
    initializeSearch();
    initializePanel();
  } catch (error) {
    console.error('Lỗi khi load dữ liệu:', error);
  }
}

// ───────── RENDER CARDS ─────────
function renderRooms(rooms) {
  const roomsGrid = document.querySelector('.rooms-grid');
  if (!roomsGrid) return;
  roomsGrid.innerHTML = '';

  rooms.forEach((room, index) => {
    const card = document.createElement('div');
    card.className = 'room-card';

    const priceNum = parseInt(room.gia_thue.replace(/\D/g, ''));
    const formattedPrice = (priceNum / 1000000).toFixed(1).replace('.0', '');

    let badgeHTML = '';
    if (index < 3) badgeHTML = '<span class="room-badge new">Mới</span>';
    else if (index < 6) badgeHTML = '<span class="room-badge">Hot</span>';

    // Thumbnail: ảnh đầu tiên nếu có, không thì emoji
    const thumb = (room.hinh_anh && room.hinh_anh.length > 0)
      ? `<img src="${room.hinh_anh[0]}" style="width:100%;height:100%;object-fit:cover;" alt="phòng" />`
      : `<span style="font-size:48px;">🏠</span>`;
    const titleImageHTML = (room.hinh_anh && room.hinh_anh.length > 0)
      ? `<img src="${room.hinh_anh[0]}" alt="${room.loai_phong} - ${room.so_phong}" class="room-title-thumb" onerror="this.style.display='none'" />`
      : '';

    card.innerHTML = `
      <div class="room-img" style="background:#e8f4ef; padding:0; overflow:hidden;">
        ${thumb}
        ${badgeHTML}
      </div>
      <div class="room-body">
        <div class="room-price">${formattedPrice} triệu ₫<span> / tháng</span></div>
        <div class="room-title">${titleImageHTML}${room.loai_phong} - Phòng ${room.so_phong}</div>
        <div class="room-loc">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M8 8.5a2 2 0 100-4 2 2 0 000 4z"/>
            <path d="M13 7c0 4-5 7.5-5 7.5S3 11 3 7a5 5 0 0110 0z"/>
          </svg>
          ${room.quan}, Hà Nội
        </div>
        <div class="room-tags">
          <span class="room-tag">${room.dien_tich_m2} m²</span>
          <span class="room-tag">${room.media}</span>
          ${room.co_ban_cong_cua_so === 'Yes' ? '<span class="room-tag">Ban công</span>' : ''}
        </div>
        <div class="room-footer">
          <div class="room-host">Địa chỉ: <strong>${room.dia_chi}</strong></div>
          <button class="fav-btn">♡</button>
        </div>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-btn')) return;
      openDetailPanel(room, card);
    });

    roomsGrid.appendChild(card);
  });

  initializeScrollReveal();
}

// ───────── DETAIL PANEL INIT ─────────
function initializePanel() {
  const closeBtn = document.getElementById('panelClose');
  const prevBtn  = document.getElementById('slidePrev');
  const nextBtn  = document.getElementById('slideNext');

  if (closeBtn) closeBtn.addEventListener('click', closeDetailPanel);
  if (prevBtn)  prevBtn.addEventListener('click',  () => changeSlide(currentSlide - 1, 'right'));
  if (nextBtn)  nextBtn.addEventListener('click',  () => changeSlide(currentSlide + 1, 'left'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape')      closeDetailPanel();
    if (e.key === 'ArrowLeft')   changeSlide(currentSlide - 1, 'right');
    if (e.key === 'ArrowRight')  changeSlide(currentSlide + 1, 'left');
  });

  // Swipe mobile
  let touchStartX = 0;
  const slideshow = document.getElementById('slideshow');
  if (slideshow) {
    slideshow.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    slideshow.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) changeSlide(currentSlide + 1, 'left');
        else          changeSlide(currentSlide - 1, 'right');
      }
    });
  }
}

// ───────── MỞ PANEL ─────────
function openDetailPanel(room, cardEl) {
  if (selectedCardEl) selectedCardEl.classList.remove('selected');
  selectedCardEl = cardEl;
  cardEl.classList.add('selected');

  const contactCard = document.getElementById('contactCard');
  const callBtn = document.getElementById('callNowBtn');
  if (contactCard) {
    contactCard.classList.remove('show');
    contactCard.innerHTML = '';
  }
  if (callBtn) {
    callBtn.textContent = '📞 Gọi ngay';
    callBtn.disabled = false;
    callBtn.style.opacity = '';
    callBtn.style.cursor = 'pointer';
  }

  cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Thông tin cơ bản
  const priceNum = parseInt(room.gia_thue.replace(/\D/g, ''));
  const formattedPrice = (priceNum / 1000000).toFixed(1).replace('.0', '');

  document.getElementById('detailPrice').innerHTML = `${formattedPrice} triệu ₫<span> / tháng</span>`;
  document.getElementById('detailTitle').textContent = `${room.loai_phong} - Phòng ${room.so_phong}`;
  document.getElementById('detailLocText').textContent = `${room.quan}, Hà Nội`;
  document.getElementById('detailArea').textContent = `${room.dien_tich_m2} m²`;
  document.getElementById('detailType').textContent = room.loai_phong;
  document.getElementById('detailRoomNum').textContent = `Phòng ${room.so_phong}`;
  document.getElementById('detailBalcony').textContent = room.co_ban_cong_cua_so === 'Yes' ? '✅ Có' : '❌ Không';
  document.getElementById('detailAddress').textContent = `${room.dia_chi}, ${room.quan}, Hà Nội`;

  // Mô tả (nếu có trường mo_ta)
  const moTaEl = document.getElementById('detailMoTa');
  if (moTaEl) {
    const moTaText = room.mo_ta
      ? Array.isArray(room.mo_ta)
        ? room.mo_ta.join('\n')
        : room.mo_ta
      : '';
    moTaEl.textContent = moTaText;
    moTaEl.style.display = moTaText ? 'block' : 'none';
  }

  // Tiện ích: CHỈ đọc từ room.tien_ich — do bạn tự viết trong JSON
  const tagsEl = document.getElementById('detailTags');
  if (room.tien_ich && room.tien_ich.length > 0) {
    tagsEl.innerHTML = room.tien_ich
      .map(t => `<span class="detail-tag">${t}</span>`)
      .join('');
  } else {
    tagsEl.innerHTML = '<span style="font-size:13px;color:var(--text-hint);">Chưa có thông tin tiện ích</span>';
  }

  // Slideshow ảnh thật từ hinh_anh
  const images = (room.hinh_anh && room.hinh_anh.length > 0) ? room.hinh_anh : [];
  buildSlideshow(images);

  // Mở panel
  document.getElementById('detailPanel').classList.add('open');
  document.getElementById('pageWrapper').classList.add('panel-open');
}

// ───────── BUILD SLIDESHOW ĐỘNG ─────────
function buildSlideshow(images) {
  const slideshowEl = document.getElementById('slideshow');

  // Xóa các slide cũ
  slideshowEl.querySelectorAll('.slide').forEach(s => s.remove());

  currentSlide = 0;
  const total = images.length || 1;

  if (images.length === 0) {
    // Placeholder khi chưa có ảnh
    const s = document.createElement('div');
    s.className = 'slide active';
    s.innerHTML = `
      <div class="slide-bg"></div>
      <span class="slide-emoji">🏠</span>
    `;
    slideshowEl.insertBefore(s, slideshowEl.querySelector('.slide-controls'));
  } else {
    images.forEach((src, i) => {
      const s = document.createElement('div');
      s.className = 'slide' + (i === 0 ? ' active' : '');
      s.innerHTML = `
        <img
          src="${src}"
          alt="Ảnh phòng ${i + 1}"
          style="width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0;"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
        />
        <div style="display:none;position:absolute;inset:0;align-items:center;justify-content:center;font-size:60px;background:var(--brand-light);">🏠</div>
      `;
      slideshowEl.insertBefore(s, slideshowEl.querySelector('.slide-controls'));
    });
  }

  // Rebuild dots
  const dotsWrap = document.getElementById('slideDots');
  dotsWrap.innerHTML = Array.from({ length: total }, (_, i) =>
    `<div class="slide-dot${i === 0 ? ' active' : ''}" data-index="${i}"></div>`
  ).join('');

  dotsWrap.querySelectorAll('.slide-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.index);
      changeSlide(idx, idx > currentSlide ? 'left' : 'right');
    });
  });

  // Ẩn controls nếu chỉ 1 ảnh
  const controls = slideshowEl.querySelector('.slide-controls');
  if (controls) controls.style.display = total <= 1 ? 'none' : 'flex';

  updateCounter(total);
}

// ───────── CHUYỂN SLIDE ─────────
function changeSlide(newIndex, direction = 'left') {
  const slides = document.querySelectorAll('#slideshow .slide');
  const total  = slides.length;
  if (total <= 1) return;

  newIndex = ((newIndex % total) + total) % total;
  if (newIndex === currentSlide) return;

  const current = slides[currentSlide];
  const next    = slides[newIndex];

  current.classList.remove('active');
  current.classList.add(direction === 'left' ? 'exit-left' : 'exit-right');

  next.style.transform = direction === 'left' ? 'translateX(60px)' : 'translateX(-60px)';
  next.style.opacity   = '0';
  next.classList.remove('exit-left', 'exit-right');
  void next.offsetWidth;
  next.style.transform = '';
  next.style.opacity   = '';
  next.classList.add('active');

  setTimeout(() => current.classList.remove('exit-left', 'exit-right'), 420);

  currentSlide = newIndex;
  updateDots();
  updateCounter(total);
}

function updateDots() {
  document.querySelectorAll('#slideDots .slide-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlide);
  });
}

function updateCounter(total) {
  const counter = document.getElementById('slideCounter');
  if (!counter) return;
  const t = total ?? document.querySelectorAll('#slideshow .slide').length;
  counter.textContent    = `${currentSlide + 1} / ${t}`;
  counter.style.display  = t <= 1 ? 'none' : 'block';
}

// ───────── ĐÓNG PANEL ─────────
function closeDetailPanel() {
  document.getElementById('detailPanel').classList.remove('open');
  document.getElementById('pageWrapper').classList.remove('panel-open');
  if (selectedCardEl) {
    selectedCardEl.classList.remove('selected');
    selectedCardEl = null;
  }
}

function revealContactCard() {
  const contactCard = document.getElementById('contactCard');
  const callBtn = document.getElementById('callNowBtn');
  if (!contactCard) return;

  contactCard.innerHTML = `<a href="tel:0843270306">LIÊN HỆ: 0843 270 306 — LÊ HOÀNG LONG</a>`;
  contactCard.classList.add('show');

  if (callBtn) {
    callBtn.textContent = '☎️ Đã hiển thị liên hệ';
    callBtn.disabled = true;
    callBtn.style.opacity = '0.95';
    callBtn.style.cursor = 'default';
  }
}

// ───────── FILTER & SEARCH ─────────
function getPriceRange(priceLabel) {
  if (priceLabel === '3 – 7 triệu') return { min: 3000000, max: 7000000 };
  if (priceLabel === 'Trên 7 triệu') return { min: 7000000, max: Infinity };
  return { min: 0, max: Infinity };
}

function filterRooms({ area, district, priceLabel }) {
  const districtText = district.trim().toLowerCase();
  const { min, max } = getPriceRange(priceLabel);
  const cityMap = {
    'Hà Nội': ['hà nội', 'hanoi'],
    'TP. Hồ Chí Minh': ['hồ chí minh', 'tphcm', 'hcm', 'sài gòn', 'saigon'],
    'Đà Nẵng': ['đà nẵng', 'da nang'],
    'Hải Phòng': ['hải phòng', 'hai phong'],
  };
  const areaKeywords = cityMap[area] || [];
  return allRooms.filter(room => {
    const roomText = `${room.dia_chi} ${room.quan}`.toLowerCase();
    const matchesArea = !area || area === 'Tất cả' || areaKeywords.some(k => roomText.includes(k)) || area === 'Hà Nội';
    const matchesDistrict = !districtText || room.quan.toLowerCase().includes(districtText) || room.dia_chi.toLowerCase().includes(districtText);
    const priceNum = parseInt(room.gia_thue.replace(/\D/g, ''), 10);
    const matchesPrice = priceNum >= min && priceNum <= max;
    return matchesArea && matchesDistrict && matchesPrice;
  });
}

function initializeSearch() {
  const searchBtn = document.querySelector('.search-btn');
  if (!searchBtn) return;
  searchBtn.addEventListener('click', () => {
    const area     = document.querySelector('.area-select')?.value || 'Tất cả';
    const district = document.querySelector('.district-input')?.value || '';
    const price    = document.querySelector('.price-select')?.value || 'Tất cả';
    const rooms    = filterRooms({ area, district, priceLabel: price });

    closeDetailPanel();
    renderRooms(rooms);
    initializeFilters();

    showToast(rooms.length === 0
      ? '⚠️ Không tìm thấy phòng phù hợp'
      : `✅ Hiển thị ${rooms.length} phòng phù hợp`
    );
  });
}

function initializeFilters() {
  const pills = document.querySelectorAll('.pill');
  pills.forEach(pill => {
    if (pill.dataset.filterAttached === 'true') return;
    pill.dataset.filterAttached = 'true';
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const label = pill.textContent.trim();
      document.querySelectorAll('.room-card').forEach(card => {
        const show = label === 'Tất cả';
        card.style.transition    = 'opacity 0.3s, transform 0.3s';
        card.style.opacity       = show ? '1' : '0.25';
        card.style.transform     = show ? 'scale(1)' : 'scale(0.97)';
        card.style.pointerEvents = show ? '' : 'none';
      });
    });
  });
  setupRoomInteractions();
}

function setupRoomInteractions() {
  document.querySelectorAll('.fav-btn').forEach(btn => {
    if (btn.dataset.interactionAttached === 'true') return;
    btn.dataset.interactionAttached = 'true';
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const active = btn.dataset.active === 'true';
      btn.dataset.active    = !active;
      btn.textContent       = active ? '♡' : '♥';
      btn.style.color       = active ? '' : '#e25555';
      btn.style.borderColor = active ? '' : '#e25555';
      btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }],
        { duration: 280, easing: 'ease-out' });
    });
  });

  document.querySelectorAll('.room-card').forEach(card => {
    if (card.dataset.hoverAttached === 'true') return;
    card.dataset.hoverAttached = 'true';
    card.addEventListener('mouseenter', () => {
      if (card.classList.contains('selected')) return;
      card.style.transition = 'box-shadow 0.25s, transform 0.25s';
      card.style.boxShadow  = '0 8px 28px rgba(26,79,58,0.14)';
      card.style.transform  = 'translateY(-3px)';
    });
    card.addEventListener('mouseleave', () => {
      if (card.classList.contains('selected')) return;
      card.style.boxShadow = '';
      card.style.transform = '';
    });
  });
}

document.addEventListener('DOMContentLoaded', loadRooms);

// ───────── TOAST ─────────
function showToast(msg) {
  const existing = document.getElementById('pt-toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'pt-toast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed', bottom: '28px', left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    background: '#1a4f3a', color: '#fff',
    padding: '12px 22px', borderRadius: '40px',
    fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    opacity: '0', transition: 'opacity 0.3s, transform 0.3s',
    zIndex: '9999', whiteSpace: 'nowrap',
  });
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ───────── SCROLL REVEAL ─────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

function initializeScrollReveal() {
  document.querySelectorAll('.room-card').forEach((card, i) => {
    card.style.opacity    = '0';
    card.style.transform  = 'translateY(24px)';
    card.style.transition = `opacity 0.45s ${i * 0.07}s ease, transform 0.45s ${i * 0.07}s ease`;
    observer.observe(card);
  });
}