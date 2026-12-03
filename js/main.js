/* ==========================================================================
   Chahat Interiors Tiles & Granite — Interactive Behavior & Rate Calculator
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const RATE_ITEMS = [
    { id: 'tile-2x2', num: '01', name: '2×2 Tile', category: 'tiles', catLabel: 'Vitrified Tile Fitting', rate: 18, unit: 'sq ft', step: 50 },
    { id: 'tile-2x4', num: '02', name: '2×4 Tile', category: 'tiles', catLabel: 'Vitrified Tile Fitting', rate: 22, unit: 'sq ft', step: 50 },
    { id: 'tile-25x5', num: '03', name: '2.5×5 Tile', category: 'tiles', catLabel: 'Large Format Tile', rate: 28, unit: 'sq ft', step: 50 },
    { id: 'tile-4x6', num: '04', name: '4×6 Tile', category: 'tiles', catLabel: 'Slab Format Tile', rate: 35, unit: 'sq ft', step: 50 },
    { id: 'marble', num: '05', name: 'Marble', category: 'tiles', catLabel: 'Natural Stone Flooring', rate: 30, unit: 'sq ft', step: 50 },
    { id: 'granite', num: '06', name: 'Granite', category: 'granite', catLabel: 'Slab & Countertop', rate: 45, unit: 'sq ft', step: 25 },
    { id: 'granite-skirting', num: '07', name: 'Granite Skirting', category: 'granite', catLabel: 'Wall Edge Finishing', rate: 40, unit: 'sq ft', step: 25 },
    { id: 'half-molding', num: '08', name: 'Half molding', category: 'granite', catLabel: 'Single Edge Profile', rate: 70, unit: 'sq ft', step: 10 },
    { id: 'full-molding', num: '09', name: 'Full molding', category: 'granite', catLabel: 'Double Bullnose Edge', rate: 140, unit: 'sq ft', step: 10 },
    { id: 'chowkat-granite', num: '10', name: 'Chowkat (Granite)', category: 'granite', catLabel: 'Door Frame Surround', rate: 250, unit: 'sq ft', step: 10 },
    { id: 'stair-riser', num: '11', name: 'Stair (Riser)', category: 'kitchen', catLabel: 'Staircase Treads & Risers', rate: 800, unit: 'piece', step: 1 },
    { id: 'modular-kitchen', num: '12', name: 'Modular Kitchen', category: 'kitchen', catLabel: 'Complete Kitchen Unit', rate: 20000, unit: 'set', step: 1 }
  ];

  const PRESETS = {
    flooring: { 'tile-2x4': 1000, 'granite-skirting': 120 },
    stairs: { 'stair-riser': 15, 'full-molding': 45 },
    kitchen: { 'modular-kitchen': 1, 'granite': 45, 'half-molding': 18 }
  };

  const state = {
    filter: 'all',
    quantities: Object.fromEntries(RATE_ITEMS.map((item) => [item.id, 0]))
  };

  const formatINR = (amount) => '₹' + Math.round(amount).toLocaleString('en-IN');

  /* ------------------------------------------------------------------------
     1. Scroll Reveal Choreography
     ------------------------------------------------------------------------ */
  function initReveals() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    // Immediately show hero elements above the fold
    document.querySelectorAll('.hero [data-reveal]').forEach((el) => {
      requestAnimationFrame(() => el.classList.add('is-visible'));
    });

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach((el) => {
      if (!el.closest('.hero')) {
        observer.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileDrawer');
    const closeBtn = document.getElementById('drawerClose');
    if (!toggle || !drawer || !closeBtn) return;

    const setOpen = (isOpen) => {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        closeBtn.focus();
      } else {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));

    drawer.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Rate List 2026 Ledger & Interactive Estimate Calculator
     ------------------------------------------------------------------------ */
  function renderLedger() {
    const ledger = document.getElementById('rateLedger');
    if (!ledger) return;

    ledger.innerHTML = RATE_ITEMS.map((item) => {
      const hiddenClass = state.filter !== 'all' && item.category !== state.filter ? ' is-hidden' : '';
      const qty = state.quantities[item.id] || 0;
      return `
        <div class="rate-row${hiddenClass}" data-id="${item.id}" data-category="${item.category}">
          <span class="rate-row__num">${item.num}</span>
          <div class="rate-row__info">
            <p class="rate-row__name">${item.name}</p>
            <span class="rate-row__category">${item.catLabel}</span>
          </div>
          <div class="rate-row__price">
            <span class="rate-row__amount">${formatINR(item.rate)}</span>
            <span class="rate-row__unit">/ ${item.unit} (approx)</span>
          </div>
          <div class="qty-control" aria-label="Quantity for ${item.name}">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">&minus;</button>
            <input
              type="number"
              class="qty-input"
              min="0"
              step="any"
              value="${qty || ''}"
              placeholder="0 ${item.unit}"
              data-id="${item.id}"
              aria-label="${item.name} (${item.unit})"
            >
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateSummary() {
    const linesEl = document.getElementById('estimateLines');
    const totalEl = document.getElementById('estimateTotal');
    const waBtn = document.getElementById('whatsappQuoteBtn');
    if (!linesEl || !totalEl || !waBtn) return;

    const selected = RATE_ITEMS.filter((item) => Number(state.quantities[item.id]) > 0);
    let total = 0;

    if (!selected.length) {
      linesEl.innerHTML = '<p class="estimate-empty">No items selected yet. Enter sq ft, pieces, or kitchen sets on the left to calculate your approximate cost.</p>';
      totalEl.textContent = formatINR(0);
      waBtn.href = 'https://wa.me/918884642046?text=' + encodeURIComponent(
        'Hello Chahat Interiors Tiles & Granite (Sakleshpura), I would like to discuss rates from your 2026 Rate List.'
      );
      return;
    }

    const linesHtml = selected.map((item) => {
      const qty = Number(state.quantities[item.id]);
      const subtotal = qty * item.rate;
      total += subtotal;
      return `
        <div class="estimate-line">
          <span class="estimate-line__label">${item.name} (${qty} ${item.unit})</span>
          <span class="estimate-line__val">${formatINR(subtotal)}</span>
        </div>
      `;
    }).join('');

    linesEl.innerHTML = linesHtml;
    totalEl.textContent = formatINR(total);

    const summaryLines = selected.map(
      (item) => `- ${item.name}: ${state.quantities[item.id]} ${item.unit} @ ${formatINR(item.rate)} = ${formatINR(state.quantities[item.id] * item.rate)}`
    );
    const message = [
      'Hello Chahat Interiors Tiles & Granite (Sakleshpura),',
      'I prepared an approximate 2026 project estimate on your website:',
      '',
      ...summaryLines,
      '',
      `Approx. Total: ${formatINR(total)}`,
      'Please let me know site inspection availability.'
    ].join('\n');

    waBtn.href = 'https://wa.me/918884642046?text=' + encodeURIComponent(message);
  }

  function syncInputsFromState() {
    document.querySelectorAll('.qty-input').forEach((input) => {
      const id = input.dataset.id;
      const val = state.quantities[id] || 0;
      input.value = val > 0 ? String(val) : '';
    });
  }

  function initCalculator() {
    const ledger = document.getElementById('rateLedger');
    if (!ledger) return;

    renderLedger();
    updateSummary();

    ledger.addEventListener('click', (e) => {
      const btn = e.target.closest('.qty-btn');
      if (!btn) return;
      const id = btn.dataset.id;
      const item = RATE_ITEMS.find((entry) => entry.id === id);
      if (!item) return;

      const current = Number(state.quantities[id]) || 0;
      const next = btn.dataset.action === 'inc'
        ? current + item.step
        : Math.max(0, current - item.step);

      state.quantities[id] = next;
      syncInputsFromState();
      updateSummary();
    });

    ledger.addEventListener('input', (e) => {
      const input = e.target.closest('.qty-input');
      if (!input) return;
      const id = input.dataset.id;
      const parsed = Math.max(0, parseFloat(input.value) || 0);
      state.quantities[id] = parsed;
      updateSummary();
    });

    // Category filter tabs
    const filterButtons = document.querySelectorAll('.rate-filter-btn');
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.rate-row').forEach((row) => {
          const matches = state.filter === 'all' || row.dataset.category === state.filter;
          row.classList.toggle('is-hidden', !matches);
        });
      });
    });

    // Presets
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PRESETS[btn.dataset.preset];
        if (!preset) return;
        Object.keys(state.quantities).forEach((key) => {
          state.quantities[key] = preset[key] || 0;
        });
        state.filter = 'all';
        filterButtons.forEach((b) => {
          const active = b.dataset.filter === 'all';
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.rate-row').forEach((row) => row.classList.remove('is-hidden'));
        syncInputsFromState();
        updateSummary();
      });
    });

    // Reset button
    const resetBtn = document.getElementById('resetEstimateBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Object.keys(state.quantities).forEach((key) => {
          state.quantities[key] = 0;
        });
        syncInputsFromState();
        updateSummary();
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Mobile Portfolio Single-Image Carousels
     ------------------------------------------------------------------------ */
  function initPortfolioCarousels() {
    document.querySelectorAll('[data-carousel]').forEach((study) => {
      const mainImg = study.querySelector('[data-carousel-main]');
      const prevBtn = study.querySelector('[data-carousel-prev]');
      const nextBtn = study.querySelector('[data-carousel-next]');
      const counterEl = study.querySelector('[data-carousel-counter]');
      const mosaicImgs = Array.from(study.querySelectorAll('.case-mosaic img'));
      if (!mainImg || !prevBtn || !nextBtn || !mosaicImgs.length) return;

      const slides = [
        { src: mainImg.getAttribute('src'), alt: mainImg.getAttribute('alt') },
        ...mosaicImgs.slice(0, 4).map((img) => ({
          src: img.getAttribute('src'),
          alt: img.getAttribute('alt')
        }))
      ];

      let index = 0;

      const renderSlide = () => {
        mainImg.setAttribute('src', slides[index].src);
        mainImg.setAttribute('alt', slides[index].alt);
        if (counterEl) {
          counterEl.textContent = `${index + 1} / ${slides.length}`;
        }
      };

      prevBtn.addEventListener('click', () => {
        index = (index - 1 + slides.length) % slides.length;
        renderSlide();
      });

      nextBtn.addEventListener('click', () => {
        index = (index + 1) % slides.length;
        renderSlide();
      });

      renderSlide();
    });
  }

  /* ------------------------------------------------------------------------
     5. Quick Contact Modal -> WhatsApp Deep Link
     ------------------------------------------------------------------------ */
  function initContactModal() {
    const openBtn = document.getElementById('openContactModal');
    const backdrop = document.getElementById('contactModal');
    const closeBtn = document.getElementById('closeContactModal');
    const form = document.getElementById('contactForm');
    if (!openBtn || !backdrop || !closeBtn || !form) return;

    const setOpen = (isOpen) => {
      backdrop.classList.toggle('is-open', isOpen);
      backdrop.setAttribute('aria-hidden', String(!isOpen));
      if (isOpen) {
        const nameInput = document.getElementById('clientName');
        if (nameInput) nameInput.focus();
      } else {
        openBtn.focus();
      }
    };

    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        setOpen(false);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const loc = document.getElementById('clientLocation').value.trim();
      const work = document.getElementById('workType').value;
      const notes = document.getElementById('clientNotes').value.trim();

      const msg = [
        'Hello Chahat Interiors Tiles & Granite,',
        `Name: ${name}`,
        `Location: ${loc}`,
        `Work Required: ${work}`,
        notes ? `Details: ${notes}` : ''
      ].filter(Boolean).join('\n');

      window.open(`https://wa.me/918884642046?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      setOpen(false);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveals();
    initMobileDrawer();
    initCalculator();
    initPortfolioCarousels();
    initContactModal();
  });
})();
