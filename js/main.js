/* ==========================================================================
   Guangdong Hongjue Textile & Apparel — Interactive Application Logic
   ========================================================================== */

/**
 * Easy Owner Customization Config:
 * Update these fields after deploying so inquiry emails & quick actions
 * route directly to your preferred export sales inbox or WhatsApp.
 */
const SOURCING_CONFIG = {
  email: 'sales@u1958.com',
  whatsapp: '', // e.g., '+8613800000000'
  formEndpoint: '', // Optional: paste your Formspree / Basin URL for direct webhook capture
};

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const state = {
    lang: 'en',
    activeWash: 'ozone',
    activeDossier: 'capacity',
    selectedCategories: new Set(['womens']),
    volume: 'growth',
    service: 'oem',
    lightboxIndex: 0,
    lastBriefText: '',
  };

  /* ------------------------------------------------------------------------
     1. Language Engine (EN default / 中文 toggle)
     ------------------------------------------------------------------------ */
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'zh' || qLang === 'en') return qLang;
    try {
      const saved = localStorage.getItem('hongjue_lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (_) {
      /* ignore storage errors */
    }
    return 'en';
  }

  function applyLanguage(lang) {
    state.lang = lang === 'zh' ? 'zh' : 'en';
    const dict = window.HONGJUE_I18N[state.lang];

    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    const switcher = document.querySelector('.lang');
    switcher.textContent = state.lang === 'zh' ? 'EN' : '中文';
    switcher.lang = state.lang === 'zh' ? 'en' : 'zh-CN';

    try {
      localStorage.setItem('hongjue_lang', state.lang);
    } catch (_) {
      /* ignore */
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    for (const [attribute, target] of [['data-label', 'aria-label'], ['data-alt', 'alt']]) {
      document.querySelectorAll('[' + attribute + ']').forEach(el => {
        el.setAttribute(target, dict[el.getAttribute(attribute)]);
      });
    }

    if (document.getElementById('wash-lab')) renderWashDetail(state.activeWash);
    if (document.getElementById('factory')) renderEquipmentTables(window.HONGJUE_DYNAMIC[state.lang].equipment);
    if (document.getElementById('rfq-form')) updateEstimate();
  }

  function initLanguageToggles() {
    document.querySelector('.lang').addEventListener('click', () => {
      applyLanguage(state.lang === 'en' ? 'zh' : 'en');
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', state.lang);
        history.replaceState(null, '', url);
      }
    });
  }

  // Preserve incoming bookmarks for sections that moved off the homepage.
  function resolveBookmark() {
    if (!document.body.classList.contains('home')) return;
    const pages = {
      '#contact': 'contact/',
      '#rfq-form': 'contact/',
      '#photos': 'factory/',
      '#wash-lab': 'collections/',
      '#factory': 'factory/',
      '#compliance': 'factory/',
      '#why-hongjue': 'factory/',
      '#process': 'factory/',
      '#heritage': 'factory/',
    };
    if (pages[location.hash]) {
      location.replace(pages[location.hash] + location.search + location.hash);
    } else if (location.hash === '#clients') {
      location.replace('#partners');
    }
  }

  function initCampaign() {
    const slides = document.querySelectorAll('.scene');
    if (!slides.length) return;
    const controls = document.querySelector('.controls');
    let current = 0;
    function changeSlide(step) {
      slides[current].hidden = true;
      current = (current + step + slides.length) % slides.length;
      slides[current].hidden = false;
      controls.querySelector('.count').textContent = String(current + 1).padStart(2, '0');
      controls.style.setProperty('--progress', ((current + 1) * 100 / slides.length) + '%');
    }
    controls.hidden = false;
    controls.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => changeSlide(Number(button.dataset.step)));
    });
    controls.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') changeSlide(-1);
      if (event.key === 'ArrowRight') changeSlide(1);
    });

    document.querySelectorAll('[data-dialog]').forEach(link => {
      const panel = document.getElementById(link.dataset.dialog);
      if (!panel?.showModal) return;
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        panel.showModal();
      });
      panel.querySelector('.close').addEventListener('click', () => panel.close());
      panel.addEventListener('click', e => {
        if (e.target === panel || e.target.closest('a')) panel.close();
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initHeaderAndDrawer() {
    const header = document.getElementById('site-header');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');

    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!menuBtn || !drawer) return;

    function toggleDrawer(open) {
      const shouldOpen = typeof open === 'boolean' ? open : drawer.hasAttribute('hidden');
      if (shouldOpen) {
        drawer.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    }

    menuBtn.addEventListener('click', () => toggleDrawer());
    document.addEventListener('click', event => {
      if (!drawer.hidden && !drawer.contains(event.target) && !menuBtn.contains(event.target)) {
        toggleDrawer(false);
      }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', () => toggleDrawer(false));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hasAttribute('hidden')) {
        toggleDrawer(false);
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Collections Filter & "Inquire This Line" Bridge
     ------------------------------------------------------------------------ */
  function initCollections() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.product-card');

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        cards.forEach((card) => {
          const cats = (card.getAttribute('data-category') || '').split(/\s+/);
          if (filter === 'all' || cats.includes(filter)) {
            card.removeAttribute('hidden');
          } else {
            card.setAttribute('hidden', '');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Wash & Textile Innovation Explorer
     ------------------------------------------------------------------------ */
  function renderWashDetail(key) {
    state.activeWash = key;
    const data = window.HONGJUE_DYNAMIC[state.lang].wash[key];
    if (!data) return;

    const titleEl = document.getElementById('wash-detail-title');
    const copyEl = document.getElementById('wash-detail-copy');
    const s1Lbl = document.getElementById('wash-spec1-lbl');
    const s1Val = document.getElementById('wash-spec1-val');
    const s2Lbl = document.getElementById('wash-spec2-lbl');
    const s2Val = document.getElementById('wash-spec2-val');

    if (titleEl) titleEl.textContent = data.title;
    if (copyEl) copyEl.textContent = data.copy;
    if (s1Lbl) s1Lbl.textContent = data.spec1_lbl;
    if (s1Val) s1Val.textContent = data.spec1_val;
    if (s2Lbl) s2Lbl.textContent = data.spec2_lbl;
    if (s2Val) s2Val.textContent = data.spec2_val;
  }

  function initTabNavigation() {
    document.querySelectorAll('[role="tablist"]').forEach(list => {
      const tabs = [...list.querySelectorAll('[role="tab"]')];
      tabs.forEach((tab, i) => {
        tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
        tab.addEventListener('click', () => {
          tabs.forEach(item => { item.tabIndex = item === tab ? 0 : -1; });
        });
        tab.addEventListener('keydown', event => {
          let next;
          switch (event.key) {
            case 'Home': next = 0; break;
            case 'End': next = tabs.length - 1; break;
            case 'ArrowLeft': next = (i + tabs.length - 1) % tabs.length; break;
            case 'ArrowRight': next = (i + 1) % tabs.length; break;
            default: return;
          }
          event.preventDefault();
          tabs[next].focus();
          tabs[next].click();
        });
      });
    });
  }

  function initWashLab() {
    const btns = document.querySelectorAll('.wash-tab-btn');
    const panel = document.getElementById('wash-detail');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-wash');
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panel.setAttribute('aria-labelledby', btn.id);
        renderWashDetail(key);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Factory Dossier Tabs & Equipment Tables
     ------------------------------------------------------------------------ */
  function renderEquipmentTables(eqData) {
    const leftBody = document.getElementById('eq-left-body');
    const rightBody = document.getElementById('eq-right-body');
    if (leftBody && eqData.left) {
      leftBody.innerHTML = eqData.left
        .map(([name, qty]) => `<tr><td>${name}</td><td class="qty">${qty}</td></tr>`)
        .join('');
    }
    if (rightBody && eqData.right) {
      rightBody.innerHTML = eqData.right
        .map(([name, qty]) => `<tr><td>${name}</td><td class="qty">${qty}</td></tr>`)
        .join('');
    }
  }

  function initDossierTabs() {
    const tabBtns = document.querySelectorAll('.dossier-tab-btn');
    const panels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-panel');
        state.activeDossier = targetId;

        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        panels.forEach((panel) => {
          if (panel.id === targetId) {
            panel.removeAttribute('hidden');
          } else {
            panel.setAttribute('hidden', '');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Lightbox (Factory Photos + Compliance Certificates)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

    if (!lb || !lbImg || !lbCap || triggers.length === 0) return;

    let previouslyFocused = null;

    function showIndex(idx) {
      const count = triggers.length;
      state.lightboxIndex = (idx + count) % count;
      const item = triggers[state.lightboxIndex];
      const src = item.getAttribute('data-lightbox-src');
      const capKey = item.getAttribute('data-caption-key');
      const dict = window.HONGJUE_I18N[state.lang];
      const caption = (capKey && dict[capKey]) || item.getAttribute('aria-label') || '';

      lbImg.src = src;
      lbImg.alt = caption;
      lbCap.textContent = caption;
    }

    function openLightbox(idx) {
      previouslyFocused = document.activeElement;
      showIndex(idx);
      lb.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lb.setAttribute('hidden', '');
      document.body.style.overflow = '';
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    }

    triggers.forEach((el, idx) => {
      el.addEventListener('click', () => openLightbox(idx));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => showIndex(state.lightboxIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => showIndex(state.lightboxIndex + 1));

    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lb.hasAttribute('hidden')) return;
      if (e.key === 'Tab' && !e.shiftKey && document.activeElement === lbClose) {
        e.preventDefault();
        lbPrev.focus();
      } else if (e.key === 'Tab' && e.shiftKey && document.activeElement === lbPrev) {
        e.preventDefault();
        lbClose.focus();
      }
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showIndex(state.lightboxIndex - 1);
      if (e.key === 'ArrowRight') showIndex(state.lightboxIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     7. RFQ Estimator, Validation & Sourcing Brief Generator
     ------------------------------------------------------------------------ */
  function updateEstimate() {
    const dyn = window.HONGJUE_DYNAMIC[state.lang].estimates;
    const elSample = document.getElementById('est-sample');
    const elBulk = document.getElementById('est-bulk');
    const elTrack = document.getElementById('est-track');
    const elQc = document.getElementById('est-qc');

    if (elSample) elSample.textContent = dyn.sampleByService[state.service] || '';
    if (elBulk) elBulk.textContent = dyn.bulkByVol[state.volume] || '';
    if (elTrack) elTrack.textContent = dyn.trackByVol[state.volume] || '';
    if (elQc) elQc.textContent = dyn.qcByVol[state.volume] || '';
  }

  function initRfqStudio() {
    // Only select valid categories that have a matching RFQ control.
    const category = new URLSearchParams(location.search).get('category');
    const chips = [...document.querySelectorAll('.chip-btn[data-cat]')];
    if (chips.some(chip => chip.dataset.cat === category)) {
      state.selectedCategories = new Set([category]);
      chips.forEach(chip => {
        const active = chip.dataset.cat === category;
        chip.classList.toggle('is-selected', active);
        chip.setAttribute('aria-pressed', String(active));
      });
    }

    // Category Multi-Select Chips
    chips.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        if (btn.classList.contains('is-selected') && state.selectedCategories.size > 1) {
          btn.classList.remove('is-selected');
          btn.setAttribute('aria-pressed', 'false');
          state.selectedCategories.delete(cat);
        } else {
          btn.classList.add('is-selected');
          btn.setAttribute('aria-pressed', 'true');
          state.selectedCategories.add(cat);
        }
        updateEstimate();
      });
    });

    // Volume Single-Select Chips
    document.querySelectorAll('.chip-btn[data-vol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.volume = btn.getAttribute('data-vol');
        document.querySelectorAll('.chip-btn[data-vol]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        updateEstimate();
      });
    });

    // Partnership Service Single-Select Chips
    document.querySelectorAll('.chip-btn[data-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.service = btn.getAttribute('data-srv');
        document.querySelectorAll('.chip-btn[data-srv]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        updateEstimate();
      });
    });

    const form = document.getElementById('rfq-form');
    const errorBox = document.getElementById('rfq-error');
    const confirmation = document.getElementById('rfq-confirmation');
    const briefPre = document.getElementById('rfq-brief-pre');
    const copyBtn = document.getElementById('btn-copy-brief');
    const mailtoBtn = document.getElementById('btn-mailto-brief');
    const resetBtn = document.getElementById('btn-reset-rfq');
    const printBtn = document.getElementById('btn-print-profile');

    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    if (!form) return;
    const hideOutdatedBrief = () => {
      if (confirmation) confirmation.hidden = true;
    };
    form.addEventListener('input', hideOutdatedBrief);
    form.querySelectorAll('.chip-btn').forEach(chip => chip.addEventListener('click', hideOutdatedBrief));
    document.querySelector('.lang').addEventListener('click', hideOutdatedBrief);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) errorBox.textContent = '';

      const company = (document.getElementById('rfq-company')?.value || '').trim();
      const contact = (document.getElementById('rfq-contact')?.value || '').trim();
      const email = (document.getElementById('rfq-email')?.value || '').trim();
      const city = (document.getElementById('rfq-city')?.value || '').trim();
      const notes = (document.getElementById('rfq-notes')?.value || '').trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!company || !contact || !emailValid) {
        if (errorBox) {
          errorBox.tabIndex = -1;
          errorBox.focus();
          errorBox.textContent =
            state.lang === 'zh'
              ? '请填写品牌/公司名称、您的姓名及有效的电子邮箱。'
              : 'Please enter your brand/company name, contact name, and a valid work email.';
        }
        return;
      }

      const selectedLabels = Array.from(state.selectedCategories).map((c) => {
        const el = document.querySelector(`.chip-btn[data-cat="${c}"]`);
        return el ? el.textContent.trim() : c;
      });
      const volEl = document.querySelector(`.chip-btn[data-vol="${state.volume}"]`);
      const srvEl = document.querySelector(`.chip-btn[data-srv="${state.service}"]`);
      const estSample = document.getElementById('est-sample')?.textContent || '';
      const estBulk = document.getElementById('est-bulk')?.textContent || '';
      const estTrack = document.getElementById('est-track')?.textContent || '';

      const brief = [
        window.HONGJUE_DYNAMIC[state.lang].briefPrefix,
        '--------------------------------------------------',
        `Brand / Company : ${company}`,
        `Contact         : ${contact}`,
        `Work Email      : ${email}`,
        `Location        : ${city || '—'}`,
        `Categories      : ${selectedLabels.join(', ')}`,
        `Target Volume   : ${volEl ? volEl.textContent.trim() : state.volume}`,
        `Engagement Mode : ${srvEl ? srvEl.textContent.trim() : state.service}`,
        `Est. Sampling   : ${estSample}`,
        `Est. Bulk       : ${estBulk}`,
        `Recommended Line: ${estTrack}`,
        `Notes / Specs   : ${notes || 'N/A'}`,
      ].join('\n');

      state.lastBriefText = brief;

      // Optional webhook dispatch if owner configured SOURCING_CONFIG.formEndpoint
      if (SOURCING_CONFIG.formEndpoint) {
        try {
          await fetch(SOURCING_CONFIG.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ company, contact, email, city, selectedLabels, volume: state.volume, service: state.service, notes }),
          });
        } catch (_) {
          /* Keep the email option available. */
        }
      }

      if (briefPre) briefPre.textContent = brief;
      if (mailtoBtn) {
        const subject = encodeURIComponent(`Denim Sourcing Inquiry — ${company}`);
        const body = encodeURIComponent(brief);
        mailtoBtn.href = `mailto:${SOURCING_CONFIG.email}?subject=${subject}&body=${body}`;
      }
      if (confirmation) {
        confirmation.removeAttribute('hidden');
        confirmation.scrollIntoView({ block: 'nearest' });
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!state.lastBriefText) return;
        try {
          await navigator.clipboard.writeText(state.lastBriefText);
          copyBtn.textContent = window.HONGJUE_I18N[state.lang].btn_copied;
          setTimeout(() => {
            copyBtn.textContent = window.HONGJUE_I18N[state.lang].btn_copy;
          }, 2200);
        } catch (_) {
          window.getSelection()?.selectAllChildren(briefPre);
          copyBtn.textContent = window.HONGJUE_I18N[state.lang].manual_copy;
        }
      });
    }

    if (resetBtn && confirmation) {
      resetBtn.addEventListener('click', () => {
        confirmation.setAttribute('hidden', '');
        form.scrollIntoView({ block: 'start' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Progressive Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    resolveBookmark();
    window.addEventListener('hashchange', resolveBookmark);
    document.querySelectorAll('[data-email]').forEach(link => {
      link.textContent = SOURCING_CONFIG.email;
      link.href = 'mailto:' + SOURCING_CONFIG.email;
    });
    initCampaign();
    initLanguageToggles();
    initHeaderAndDrawer();
    initCollections();
    initTabNavigation();
    initWashLab();
    initDossierTabs();
    initLightbox();
    initRfqStudio();
    applyLanguage(detectInitialLang());
    initScrollReveal();
  });
})();
