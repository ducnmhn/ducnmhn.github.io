/* =========================================================
   MDmedical — Giao thời Xuân Sắc (2.5D Interactive KV Controller)
   - 2.5D Perspective Diorama Camera + Mouse Tilt + Floating Petals
   - Exact wording: Chặng Giao thời - Rõ tâm chuyển vận,
     Hộ chiếu thông hành Passport, Chặng Xuân sắc - Rạng rỡ cát tường
   - Uniform 7-milestone list (no bold/highlight emphasis)
   - Official Slide PDF promotion tables
   ========================================================= */

(function () {
  const TABLES = {
    'giao-thoi-dv': {
      title: '⏳ Chặng Giao thời – Dịch vụ',
      captionLeft: 'CHẶNG GIAO THỜI — RÕ TÂM CHUYỂN VẬN (01/12 – 25/12/2026)',
      captionRight: 'Tích dấu: Công nghệ cao = 4 dấu • Chăm sóc da = 2 dấu',
      headers: ['Dịch vụ / Gói dịch vụ', 'Chính sách ưu đãi', 'Giá trị quà tặng'],
      rows: [
        ['05 buổi điều trị mụn', 'Tặng 1 buổi Peel (MD1O, MD1S) hoặc 1 buổi Tinh khiết da (MDAS)', '950.000đ (>20% combo)'],
        ['Plasma 10 phút', 'Tặng thêm 2 phút Plasma', 'Tương đương 20% thời lượng'],
        ['03 buổi SkinNeedler', 'Giảm 20% & Tặng 1 bộ kit chăm sóc sau SkinNeedler', '9.000.000đ + 3.500.000đ'],
        ['05 buổi Dưỡng Collagen', 'Tặng 1 buổi MD3', '2.000.000đ'],
        ['10 buổi Dưỡng Collagen', 'Tặng 2 buổi Oxygen', '4.000.000đ'],
        ['KH mới – Khám + chăm sóc da mụn + Plasma 2 phút', '990.000đ / buổi đầu tiên', '500.000đ']
      ]
    },
    'giao-thoi-sp': {
      title: '🎁 Chặng Giao thời – Sản phẩm',
      captionLeft: 'CHẶNG GIAO THỜI — ƯU ĐÃI SẢN PHẨM CHĂM SÓC TẠI NHÀ',
      captionRight: 'Áp dụng đồng hành cùng liệu trình Chặng Giao thời',
      headers: ['Sản phẩm / Gói sản phẩm', 'Chính sách ưu đãi', 'Giá trị quà tặng'],
      rows: [
        ['Enzyme Foam – Tẩy tế bào chết', 'Mua 5 gói tặng 1 gói', '80.000đ'],
        ['Smoothing Double Peel 200ml (tẩy tế bào chết body)', 'Tặng Velvet Illusion Lipstick (3.5g, nhiều màu lựa chọn)', 'Quà tặng son cao cấp'],
        ['Enzyme Foam Powder hộp 20 gói (tẩy tế bào chết vật lý cho mặt)', 'Tặng Purity Roll-on Forte 10ml (con lăn vùng mụn)', '1.089.000đ'],
        ['Bộ sản phẩm sau điều trị > Trên 5 triệu', 'Tặng Mineral Lacquer Gloss 2C Candied Strawberry 4.5ml', '1.067.000đ'],
        ['Bộ sản phẩm sau điều trị > Trên 10 triệu', 'Tặng Smoothing Double Peel 200ml (tẩy tế bào chết body)', '2.030.000đ']
      ]
    },
    'xuan-sac-dv': {
      title: '🌸 Chặng Xuân sắc – Dịch vụ CNC',
      captionLeft: 'CHẶNG XUÂN SẮC — RẠNG RỠ CÁT TƯỜNG (25/12/2026 – 03/02/2027)',
      captionRight: 'Mở khóa tối đa 20% khi đủ 8 dấu (hoặc tối đa 15% theo cơ chế linh hoạt)',
      headers: ['Dịch vụ / Gói dịch vụ', 'Chính sách ưu đãi', 'Giá trị ưu đãi / Quà tặng'],
      rows: [
        ['MesoJet', 'Giảm 20%', '8.000.000đ (giá sau ưu đãi)'],
        ['HIFU', 'Giảm 20%', 'Theo giá trị thực tế liệu trình'],
        ['05 buổi Vega', 'Mua 5 tặng 1', '7.000.000đ'],
        ['05 buổi Ultrasound', 'Mua 5 tặng 1', '6.000.000đ'],
        ['B.A.P', 'Giảm 20%', '3.000.000đ'],
        ['B.A.P 4 buổi', 'Mua 3 tặng 1', '15.000.000đ']
      ]
    }
  };

  const ZONES = {
    'giao-thoi': {
      badge: 'CHẶNG 1 • 01/12 – 25/12/2026',
      title: 'Chặng Giao thời',
      subtitle: 'Rõ tâm chuyển vận — Chủ động đánh giá da, điều trị nền & tích dấu Passport',
      nextZone: 'passport',
      nextLabel: 'Xem Hộ chiếu Passport →',
      intro: 'Chặng Giao thời - Rõ tâm chuyển vận là thời điểm nhìn lại các vấn đề nền da hiện tại (mụn, sẹo, da suy yếu, lão hóa sớm) để xử lý từ gốc trước Tết. Mỗi dịch vụ tại đây giúp bạn tích lũy dấu vào Hộ chiếu thông hành Passport để mở khóa Đặc quyền Xuân sắc.',
      milestones: [
        'Cải thiện mụn',
        'Giảm thô sần',
        'Giảm nhạy cảm',
        'Hàng rào bảo vệ da khỏe mạnh',
        'Da đồng đều màu sắc hơn',
        'Da căng hơn & Giảm nếp nhăn',
        'Giảm dầu, bít tắc'
      ],
      tableKeys: ['giao-thoi-dv', 'giao-thoi-sp']
    },
    passport: {
      badge: 'HỘ CHIẾU THÔNG HÀNH • TÍCH ĐỦ 8 DẤU',
      title: 'Hộ chiếu thông hành Passport',
      subtitle: 'Tích đủ 8 dấu ở Chặng Giao thời → Mở khóa Đặc quyền Xuân sắc tới 20%',
      nextZone: 'xuan-sac',
      nextLabel: 'Tới Chặng Xuân sắc →',
      intro: 'Hộ chiếu thông hành Passport là hoạt động trung tâm kết nối toàn bộ hành trình chăm sóc da cá nhân giữa Chặng Giao thời và Chặng Xuân sắc. Quy tắc tích dấu rất dễ theo dõi:',
      milestones: [
        'Nhận Hộ chiếu thông hành Passport (bản giấy tại cơ sở hoặc đồng bộ online)',
        'Dịch vụ Công nghệ cao được ghi nhận 4 dấu / 1 dịch vụ',
        'Dịch vụ Chăm sóc da (không công nghệ cao) được ghi nhận 2 dấu / 1 dịch vụ',
        'Hoàn thành đủ tối thiểu 8 dấu ở Chặng Giao thời để mở khóa Đặc quyền Xuân sắc',
        'Cơ chế linh hoạt: sử dụng 1 dịch vụ công nghệ cao bất kỳ nhận ưu đãi tối đa 15% (không tham gia tích điểm)'
      ],
      customTable: {
        headers: ['Lộ trình tham gia', 'Điều kiện ghi nhận', 'Quyền lợi mở khóa'],
        rows: [
          ['Lộ trình nhanh nhất', '2 Dịch vụ Công nghệ cao (4 × 2 = 8 dấu)', 'Mở khóa Đặc quyền Xuân sắc (Ưu đãi tới 20%, quà đến 15 triệu)'],
          ['Lộ trình kết hợp', '1 Công nghệ cao + 2 Chăm sóc da (4 + 2 + 2 = 8 dấu)', 'Mở khóa Đặc quyền Xuân sắc & phục hồi nền da toàn diện'],
          ['Lộ trình chăm sóc định kỳ', '4 Dịch vụ Chăm sóc da (2 × 4 = 8 dấu)', 'Mở khóa Đặc quyền Xuân sắc với nền da khỏe mịn'],
          ['Cơ chế tích dấu linh hoạt', '1 Dịch vụ Công nghệ cao bất kỳ (chưa đủ 8 dấu)', 'Ưu đãi theo chương trình hiện hành tối đa 15% (không tích điểm)']
        ]
      }
    },
    'xuan-sac': {
      badge: 'CHẶNG 2 • 25/12/2026 – 03/02/2027',
      title: 'Chặng Xuân sắc',
      subtitle: 'Rạng rỡ cát tường — Phục hồi, trẻ hóa căng bóng & đón Tết trọn vẹn',
      nextZone: 'giao-thoi',
      nextLabel: 'Xem lại Chặng Giao thời',
      intro: 'Chặng Xuân sắc - Rạng rỡ cát tường tiếp nối nền da khỏe đã được xây dựng ở Chặng Giao thời, mang đến các giải pháp công nghệ cao an toàn, hiệu quả nhanh, giúp làn da căng bóng rạng rỡ đón năm mới.',
      milestones: [
        'Làn da không mụn',
        'Bề mặt da mịn màng',
        'Rạng rỡ, tinh thần tốt',
        'Thu nhỏ lỗ chân lông',
        'Làn da sáng khỏe',
        'Da săn chắc đàn hồi & Đường nét hài hòa',
        'Da ẩm mượt & Có độ bóng đẹp'
      ],
      tableKeys: ['xuan-sac-dv']
    }
  };

  // =========================================================
  // RENDER SLIDE-STYLE TABLE HELPER
  // =========================================================
  function buildTableHtml(headers, rows, compact = false) {
    const thead = headers.map((h) => `<th>${h}</th>`).join('');
    const tbody = rows.map((r) => {
      if (r.length === 3) {
        return `
          <tr>
            <td class="col-name">${r[0]}</td>
            <td class="col-perk">${r[1]}</td>
            <td class="col-value">${r[2]}</td>
          </tr>
        `;
      }
      return `
        <tr>
          <td class="col-name">${r[0]}</td>
          <td class="col-price">${r[1]}</td>
          <td class="col-perk">${r[2]}</td>
          ${r[3] !== undefined ? `<td class="col-value">${r[3]}</td>` : ''}
        </tr>
      `;
    }).join('');
    return `
      <div class="table-scroll">
        <table class="promo-table ${compact ? 'compact' : ''}">
          <thead><tr>${thead}</tr></thead>
          <tbody>${tbody}</tbody>
        </table>
      </div>
    `;
  }

  // =========================================================
  // EMBEDDED GILDED MAP SYNC (map-embed.html)
  // =========================================================
  const mapFrame = document.getElementById('gilded-map-frame');

  function syncMapPreset(presetKey) {
    if (mapFrame && mapFrame.contentWindow) {
      mapFrame.contentWindow.postMessage({ type: 'setMapPreset', preset: presetKey }, '*');
    }
  }

  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'mapPresetChanged' && e.data.preset) {
      const key = e.data.preset;
      const idx = ORDER.indexOf(key);
      if (idx >= 0) currentStopIdx = idx;
      journeyCards.forEach((c) => c.classList.toggle('active', c.dataset.zone === key));
    }
  });

  // Floating ambient sakura petals
  const petalsLayer = document.getElementById('petals-layer');
  if (petalsLayer) {
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const size = 8 + (i % 4) * 4;
      p.style.width = `${size}px`;
      p.style.height = `${Math.round(size * 0.72)}px`;
      p.style.left = `${(i * 6.3) % 100}%`;
      p.style.animationDuration = `${9 + (i % 5) * 2.5}s`;
      p.style.animationDelay = `${-(i * 1.1)}s`;
      petalsLayer.appendChild(p);
    }
  }

  // =========================================================
  // DRAWER CONTROLLER
  // =========================================================
  const drawer = document.getElementById('zone-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const dBadge = document.getElementById('drawer-badge');
  const dTitle = document.getElementById('drawer-title');
  const dSub = document.getElementById('drawer-subtitle');
  const dBody = document.getElementById('drawer-body');
  const dNext = document.getElementById('drawer-next-zone');
  const dClose = document.getElementById('drawer-close');
  const dCta = document.getElementById('drawer-cta');
  let activeZoneId = null;

  function openZoneDrawer(zoneId) {
    const z = ZONES[zoneId];
    if (!z) return;
    activeZoneId = zoneId;
    dBadge.textContent = z.badge;
    dTitle.textContent = z.title;
    dSub.textContent = z.subtitle;
    dNext.textContent = z.nextLabel;

    let html = `
      <p style="font-size:0.9rem;color:var(--ink-muted);margin-bottom:14px;">${z.intro}</p>
      ${zoneId === 'passport' ? '<div class="drawer-section-label">Thể lệ tích dấu &amp; đặc quyền</div>' : ''}
      <ul class="milestone-list">
        ${z.milestones.map((m) => `<li>${m}</li>`).join('')}
      </ul>
    `;

    if (z.customTable) {
      html += `
        <div class="drawer-section-label">Các lộ trình mở khóa ưu đãi</div>
        ${buildTableHtml(z.customTable.headers, z.customTable.rows, true)}
      `;
    }

    if (z.tableKeys) {
      z.tableKeys.forEach((tk) => {
        const t = TABLES[tk];
        const label = tk === 'giao-thoi-sp'
          ? 'Bảng ưu đãi sản phẩm – Chặng Giao thời'
          : tk === 'xuan-sac-dv'
            ? 'Bảng ưu đãi dịch vụ – Chặng Xuân sắc'
            : 'Bảng ưu đãi dịch vụ – Chặng Giao thời';
        html += `
          <div class="drawer-section-label">${label}</div>
          ${buildTableHtml(t.headers, t.rows, true)}
        `;
      });
    }

    dBody.innerHTML = html;
    dBody.scrollTop = 0;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('open');
  }

  function closeZoneDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('open');
  }

  dClose.addEventListener('click', closeZoneDrawer);
  backdrop.addEventListener('click', closeZoneDrawer);
  dCta.addEventListener('click', closeZoneDrawer);
  dNext.addEventListener('click', () => {
    if (activeZoneId && ZONES[activeZoneId]) {
      selectZone(ZONES[activeZoneId].nextZone, true);
    }
  });

  // =========================================================
  // WAYPOINT NAVIGATION
  // =========================================================
  const ORDER = ['overview', 'giao-thoi', 'passport', 'xuan-sac'];
  let currentStopIdx = 0;
  const dockBtns = document.querySelectorAll('.dock-btn');
  const journeyCards = document.querySelectorAll('.j-card');
  const nextStopBtn = document.getElementById('btn-next-stop');

  function selectZone(key, openDrawer = false) {
    const idx = ORDER.indexOf(key);
    if (idx >= 0) currentStopIdx = idx;

    dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.focus === key));
    journeyCards.forEach((c) => c.classList.toggle('active', c.dataset.zone === key));
    nextStopBtn.textContent = currentStopIdx === ORDER.length - 1
      ? 'Quay lại Toàn cảnh ↺'
      : 'Đi tới trạm tiếp theo →';

    syncMapPreset(key);

    if (openDrawer && ZONES[key]) {
      openZoneDrawer(key);
    } else if (key === 'overview') {
      closeZoneDrawer();
    }
  }

  dockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.focus;
      selectZone(key, key !== 'overview');
    });
  });

  const OFFER_SCROLL_TARGETS = {
    'giao-thoi': 'offer-giao-thoi-dv',
    'xuan-sac': 'offer-xuan-sac-dv'
  };

  journeyCards.forEach((card) => {
    card.addEventListener('click', () => {
      const zone = card.dataset.zone;
      const targetId = OFFER_SCROLL_TARGETS[zone];
      if (targetId) {
        selectZone(zone, false);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        selectZone(zone, true);
      }
    });
  });

  document.querySelectorAll('.kv-hotspot-zone, .kv-pad-dot').forEach((el) => {
    el.addEventListener('click', () => selectZone(el.dataset.zone, true));
  });

  nextStopBtn.addEventListener('click', () => {
    const nextKey = ORDER[(currentStopIdx + 1) % ORDER.length];
    selectZone(nextKey, nextKey !== 'overview');
  });

  // =========================================================
  // INTERACTIVE 8-STAMP PASSPORT SIMULATOR
  // =========================================================
  let simStamps = 0;
  const simCountEl = document.getElementById('sim-count');
  const simStatusEl = document.getElementById('sim-status');
  const simStampNoteEl = document.getElementById('sim-stamp-note');
  const simSlots = document.querySelectorAll('#sim-slots .stamp-slot');

  function updateSimulatorStatus() {
    simCountEl.textContent = simStamps;

    if (simStamps >= 8) {
      simStatusEl.classList.add('unlocked');
      simStatusEl.innerHTML = '🎉 CHÚC MỪNG! Bạn đã đủ 8 dấu — <strong>MỞ KHÓA ĐẶC QUYỀN XUÂN SẮC (ƯU ĐÃI TỚI 20% &amp; QUÀ ĐẾN 15 TRIỆU)</strong>!';
    } else if (simStamps > 0) {
      simStatusEl.classList.remove('unlocked');
      const rem = 8 - simStamps;
      simStatusEl.innerHTML = `Bạn đang có <strong>${simStamps}/8 dấu</strong> — chỉ cần thêm <strong>${rem} dấu</strong> nữa để mở khóa Đặc quyền Xuân sắc 20%!`;
    } else {
      simStatusEl.classList.remove('unlocked');
      simStatusEl.innerHTML = 'Chạm các nút bên dưới để thử tính số dịch vụ cần thiết để mở khóa <strong>Đặc quyền Xuân sắc (20%)</strong>!';
    }

    simStatusEl.classList.remove('pop');
    void simStatusEl.offsetWidth;
    simStatusEl.classList.add('pop');
  }

  function renderSlots() {
    simSlots.forEach((slot, idx) => {
      const filled = idx < simStamps;
      slot.classList.toggle('filled', filled);
      slot.textContent = filled ? '✦' : String(idx + 1);
    });
  }

  function addStamps(count) {
    simStamps = Math.min(8, simStamps + count);
    renderSlots();
    updateSimulatorStatus();
  }

  simSlots.forEach((slot, i) => {
    slot.setAttribute('role', 'button');
    slot.setAttribute('tabindex', '0');

    const handleSlotSelect = () => {
      const clickedNum = i + 1;
      const targetStamps = Math.max(2, Math.floor(clickedNum / 2) * 2);
      const isFilled = i < simStamps;

      if (targetStamps === simStamps && isFilled) {
        simStamps = Math.max(0, targetStamps - 2);
      } else {
        simStamps = targetStamps;
      }

      renderSlots();
      updateSimulatorStatus();
      if (simStampNoteEl) {
        simStampNoteEl.hidden = false;
      }
    };

    slot.addEventListener('click', handleSlotSelect);
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSlotSelect();
      }
    });
  });

  document.getElementById('btn-add-hitech').addEventListener('click', () => {
    addStamps(4);
  });
  document.getElementById('btn-add-care').addEventListener('click', () => {
    addStamps(2);
  });
  document.getElementById('btn-sim-reset').addEventListener('click', () => {
    simStamps = 0;
    renderSlots();
    updateSimulatorStatus();
    if (simStampNoteEl) {
      simStampNoteEl.hidden = true;
    }
  });

  // =========================================================
  // MAIN SECTION SLIDE-STYLE PROMOTION TABLES (ALL STAGES)
  // =========================================================
  const tableContainer = document.getElementById('offers-table-container');

  function renderAllOffers() {
    if (!tableContainer) return;
    const stageKeys = ['giao-thoi-dv', 'giao-thoi-sp', 'xuan-sac-dv'];
    tableContainer.innerHTML = stageKeys.map((key) => {
      const t = TABLES[key];
      if (!t) return '';
      return `
        <div class="offer-stage-block" id="offer-${key}">
          <div class="offer-stage-title">${t.title}</div>
          <div class="table-stage-caption">
            <strong>${t.captionLeft}</strong>
            <span>${t.captionRight}</span>
          </div>
          ${buildTableHtml(t.headers, t.rows, false)}
        </div>
      `;
    }).join('');
  }

  renderAllOffers();

  // =========================================================
  // TOPBAR SCROLL & BOOKING FORM
  // =========================================================
  const topbar = document.getElementById('topbar');
  window.addEventListener('scroll', () => {
    topbar.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  const bookingForm = document.getElementById('booking-form');
  const formToast = document.getElementById('form-toast');
  if (bookingForm && formToast) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inp-name').value.trim();
      const stage = document.getElementById('inp-stage').value;
      const branch = document.getElementById('inp-branch').value;
      formToast.textContent = `✓ Cảm ơn ${name}! Yêu cầu nhận Hộ chiếu thông hành Passport (${stage} — ${branch}) đã được ghi nhận. Đội ngũ CSKH MDmedical sẽ liên hệ xác nhận lịch hẹn sớm nhất.`;
      formToast.classList.add('show');
      bookingForm.reset();
    });
  }
})();
