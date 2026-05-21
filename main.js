// ===== PhòngTốt.vn — main.js =====

let allRooms = [];

// 0. LOAD DỮ LIỆU TỪ ROOMS.JSON
async function loadRooms() {
  try {
    const response = await fetch('rooms.json');
    allRooms = await response.json();
    renderRooms(allRooms.slice(0, 3));
    initializeFilters();
    initializeSearch();
  } catch (error) {
    console.error('Lỗi khi load dữ liệu:', error);
  }
}

function renderRooms(rooms) {
  const roomsGrid = document.querySelector('.rooms-grid');
  if (!roomsGrid) return;
  
  roomsGrid.innerHTML = ''; // Clear dữ liệu cũ

  rooms.forEach((room, index) => {
    const card = document.createElement('div');
    card.className = 'room-card';
    
    // Chuyển giá từ chuỗi sang số để định dạng
    const priceNum = parseInt(room.gia_thue.replace(/\D/g, ''));
    const formattedPrice = (priceNum / 1000000).toFixed(1).replace('.0', '');
    
    // Xác định badge
    let badgeHTML = '';
    if (index < 3) {
      badgeHTML = '<span class="room-badge new">Mới</span>';
    } else if (index < 6) {
      badgeHTML = '<span class="room-badge">Hot</span>';
    }
    const imageHTML = room.hinh_anh && room.hinh_anh.length
      ? `<img src="${encodeURI(room.hinh_anh[0])}" alt="${room.loai_phong} - ${room.so_phong}" class="room-thumb" onerror="this.style.display='none'" />`
      : '🏠';
    const titleImageHTML = room.hinh_anh && room.hinh_anh.length
      ? `<img src="${encodeURI(room.hinh_anh[0])}" alt="${room.loai_phong} - ${room.so_phong}" class="room-title-thumb" onerror="this.style.display='none'" />`
      : '';

    card.innerHTML = `
      <div class="room-img">
        ${imageHTML}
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
        ${room.mo_ta ? `<div class="room-desc">${room.mo_ta}</div>` : ''}
        <div class="room-footer">
          <div class="room-host">Địa chỉ: <strong>${room.dia_chi}</strong></div>
          <button class="fav-btn">♡</button>
        </div>
      </div>
    `;
    
    roomsGrid.appendChild(card);
  });

  initializeScrollReveal();
}

function getPriceRange(priceLabel) {
  if (priceLabel === '3 – 7 triệu') {
    return { min: 3000000, max: 7000000 };
  }
  if (priceLabel === 'Trên 7 triệu') {
    return { min: 7000000, max: Infinity };
  }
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
    const matchesArea = !area || area === 'Tất cả' || areaKeywords.some(keyword => roomText.includes(keyword)) || area === 'Hà Nội';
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
    const area = document.querySelector('.area-select')?.value || 'Hà Nội';
    const district = document.querySelector('.district-input')?.value || '';
    const price = document.querySelector('.price-select')?.value || 'Tất cả';
    
    const params = new URLSearchParams();
    if (area) params.append('area', area);
    if (district) params.append('district', district);
    if (price !== 'Tất cả') params.append('price', price);
    
    const queryString = params.toString();
    window.location.href = queryString ? `timphong.html?${queryString}` : 'timphong.html';
  });
}

function initializeFilters() {
  setupRoomInteractions();
}

function setupRoomInteractions() {
  document.querySelectorAll('.fav-btn').forEach(btn => {
    if (btn.dataset.interactionAttached === 'true') return;
    btn.dataset.interactionAttached = 'true';

    btn.addEventListener('click', e => {
      e.stopPropagation();
      const active = btn.dataset.active === 'true';
      btn.dataset.active = !active;
      btn.textContent    = active ? '♡' : '♥';
      btn.style.color    = active ? '' : '#e25555';
      btn.style.borderColor = active ? '' : '#e25555';

      btn.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.4)' },
        { transform: 'scale(1)' }
      ], { duration: 280, easing: 'ease-out' });
    });
  });

  document.querySelectorAll('.room-card').forEach(card => {
    if (card.dataset.hoverAttached === 'true') return;
    card.dataset.hoverAttached = 'true';

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'box-shadow 0.25s, transform 0.25s';
      card.style.boxShadow  = '0 8px 28px rgba(26,79,58,0.14)';
      card.style.transform  = 'translateY(-3px)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
      card.style.transform = '';
    });
  });
}

// Khởi động khi trang load xong
document.addEventListener('DOMContentLoaded', loadRooms);

// 5. TOAST HELPER
function showToast(msg) {
  const existing = document.getElementById('pt-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'pt-toast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    left:         '50%',
    transform:    'translateX(-50%) translateY(20px)',
    background:   '#1a4f3a',
    color:        '#fff',
    padding:      '12px 22px',
    borderRadius: '40px',
    fontSize:     '13px',
    fontFamily:   "'DM Sans', sans-serif",
    boxShadow:    '0 4px 20px rgba(0,0,0,0.2)',
    opacity:      '0',
    transition:   'opacity 0.3s, transform 0.3s',
    zIndex:       '9999',
    whiteSpace:   'nowrap',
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

// 6. SCROLL REVEAL — cards fade in khi cuộn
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