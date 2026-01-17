
(() => {
  'use strict';
  const translations = window.__ABC_TRANSLATIONS__ || {};
  const legalContent = window.__ABC_LEGAL__ || null;

  const qs = new URLSearchParams(location.search);
  const stored = localStorage.getItem('abc_lang');
  let lang = (qs.get('lang') || stored || document.documentElement.lang || 'pl').toLowerCase();
  if (lang !== 'pl' && lang !== 'en') lang = 'pl';

  const getByPath = (obj, path) => {
    const parts = path.split('.');
    let cur = obj;
    for (const p of parts) {
      if (!cur || typeof cur !== 'object' || !(p in cur)) return null;
      cur = cur[p];
    }
    return cur;
  };

  const setLang = (next) => {
    lang = next;
    localStorage.setItem('abc_lang', lang);
    document.documentElement.lang = lang;
    const label = document.getElementById('langLabel');
    if (label) label.textContent = lang;

    // text nodes
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = getByPath(translations[lang], key);
      if (typeof val === 'string') el.textContent = val;
    });

    // placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = getByPath(translations[lang], key);
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });

    // update services/about/process blocks (arrays)
    const svc = document.getElementById('servicesCards');
    if (svc) {
      // server-rendered for pl; client updates for en by cloning templates stored in JS
      svc.innerHTML = '';
      const icons = ['target','briefcase','trendingUp','factory'];
      const items = translations[lang]?.expertise?.items || [];
      svc.innerHTML = items.map((item,i) => {
        return `\
<article class="card-elevated group relative">\
  <span class="service-number font-display">${item.number||''}</span>\
  <div class="relative z-10">\
    <div class="mb-6"><div class="inline-flex items-center justify-center w-14 h-14 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors" data-icon="${icons[i]}"></div></div>\
    <h3 class="font-display text-2xl font-semibold text-foreground mb-4">${item.title||''}</h3>\
    <p class="text-muted-foreground leading-relaxed">${item.description||''}</p>\
  </div>\
  <div class="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-accent to-accent/50 w-0 group-hover:w-full transition-all duration-500"></div>\
</article>`;
      }).join('');
      hydrateIcons();
    }

    const aboutValues = document.getElementById('aboutValues');
    if (aboutValues) {
      const icons = ['award','lightbulb','users'];
      const vals = translations[lang]?.about?.values || [];
      aboutValues.innerHTML = vals.map((v,i)=>`\
<div class="flex gap-4">\
  <div class="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center" data-icon="${icons[i]}"></div>\
  <div>\
    <h4 class="font-display font-semibold text-foreground mb-1">${v.title||''}</h4>\
    <p class="text-muted-foreground text-sm">${v.description||''}</p>\
  </div>\
</div>`).join('');
      hydrateIcons();
    }

    const aboutStats = document.getElementById('aboutStats');
    if (aboutStats) {
      const stats = translations[lang]?.about?.stats || [];
      aboutStats.innerHTML = stats.map((s,i)=>{
        const border = i < stats.length-1 ? 'pb-8 border-b border-border/30' : '';
        return `\
<div class="flex items-center gap-6 ${border}">\
  <div class="text-5xl md:text-6xl font-display font-bold text-gradient">${s.value||''}</div>\
  <div class="text-muted-foreground">${s.label||''}</div>\
</div>`;
      }).join('');
    }

    const steps = document.getElementById('processSteps');
    if (steps) {
      const icons = ['search','map','playCircle','barChart'];
      const arr = translations[lang]?.process?.steps || [];
      steps.innerHTML = arr.map((st,i)=>`\
<div class="relative text-center lg:text-left">\
  <div class="relative inline-flex items-center justify-center w-16 h-16 mb-6 mx-auto lg:mx-0">\
    <div class="absolute inset-0 bg-accent/20 rounded-full animate-pulse-glow"></div>\
    <div class="relative w-full h-full bg-card border-2 border-accent rounded-full flex items-center justify-center" data-icon="${icons[i]}"></div>\
    <span class="absolute -top-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold text-primary-foreground">${st.step||''}</span>\
  </div>\
  <h3 class="font-display text-xl font-semibold text-foreground mb-3">${st.title||''}</h3>\
  <p class="text-muted-foreground text-sm leading-relaxed">${st.description||''}</p>\
</div>`).join('');
      hydrateIcons();
    }

    // Update legal pages
    if (legalContent) {
      const t = legalContent[lang];
      const h1 = document.querySelector('[data-legal-title]');
      const upd = document.querySelector('[data-legal-updated]');
      if (h1) h1.textContent = t.title;
      if (upd) upd.textContent = t.lastUpdated;
      const sections = document.getElementById('legalSections');
      if (sections) {
        sections.innerHTML = t.sections.map(sec => `\
<div>\
  <h2 class="font-display text-xl font-semibold text-foreground mb-3">${sec.title}</h2>\
  <p class="text-muted-foreground leading-relaxed">${sec.content}</p>\
</div>`).join('');
      }
      const back = document.getElementById('legalBack');
      if (back) back.textContent = lang === 'pl' ? '← Powrót do strony głównej' : '← Back to homepage';
    }

    // Contact labels (Lokalizacja/Telefon headings are hardcoded in PL in the original too; optional)
  };

  // Very small inline icon registry for dynamic blocks
  const ICON_SVGS = {
    target: document.querySelector('svg[data-static-icon="target"]')?.outerHTML,
  };

  const ICON_MAP = {
    target: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    briefcase: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/></svg>`,
    trendingUp: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>`,
    factory: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l4 2V9l4 2V7l6 3v11"/><path d="M9 21v-8"/><path d="M13 21v-6"/><path d="M17 21v-4"/></svg>`,
    award: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    lightbulb: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12c.4.4.8 1.2 1 2h6c.2-.8.6-1.6 1-2a7 7 0 0 0-4-12z"/></svg>`,
    users: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    search: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    map: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    playCircle: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
    barChart: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="8"/><rect x="12" y="6" width="3" height="12"/><rect x="17" y="13" width="3" height="5"/></svg>`,
  };

  const hydrateIcons = () => {
    document.querySelectorAll('[data-icon]').forEach(el => {
      const key = el.getAttribute('data-icon');
      if (key && ICON_MAP[key]) el.innerHTML = ICON_MAP[key];
      el.removeAttribute('data-icon');
    });
  };

  const initHeader = () => {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const onScroll = () => {
      const sc = window.scrollY > 50;
      header.className = `fixed top-0 left-0 right-0 z-50 transition-all duration-500 backdrop-blur-md border-b border-border/50 ${sc ? 'bg-background/70 py-2' : 'bg-background/50 py-3'}`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  const initMobileMenu = () => {
    const btn = document.getElementById('mobileMenuBtn');
    const menu = document.getElementById('mobileMenu');
    const openI = document.getElementById('mobileIconOpen');
    const closeI = document.getElementById('mobileIconClose');
    if (!btn || !menu) return;
    let open = false;
    const setOpen = (v) => {
      open = v;
      menu.classList.toggle('opacity-100', open);
      menu.classList.toggle('visible', open);
      menu.classList.toggle('opacity-0', !open);
      menu.classList.toggle('invisible', !open);
      if (openI && closeI) {
        openI.classList.toggle('hidden', open);
        closeI.classList.toggle('hidden', !open);
      }
    };
    btn.addEventListener('click', () => setOpen(!open));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  };

  const initLang = () => {
    const btn = document.getElementById('langBtn');
    if (btn) btn.addEventListener('click', () => setLang(lang === 'pl' ? 'en' : 'pl'));
    setLang(lang);
  };

  const initNewsletter = () => {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    const email = document.getElementById('newsletterEmail');
    const ok = document.getElementById('newsletterSuccess');
    const err = document.getElementById('newsletterError');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (err) err.textContent = '';
      const v = (email?.value || '').trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 255;
      if (!valid) {
        if (err) err.textContent = 'Invalid email';
        return;
      }
      // demo
      await new Promise(r => setTimeout(r, 800));
      if (ok) ok.classList.remove('hidden');
      form.classList.add('hidden');
      if (email) email.value = '';
      setTimeout(() => {
        if (ok) ok.classList.add('hidden');
        form.classList.remove('hidden');
      }, 5000);
    });
  };

  const initContact = () => {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const status = document.getElementById('contactStatus');

    const setErr = (name, msg) => {
      const el = form.querySelector(`[data-error-for="${name}"]`);
      if (el) el.textContent = msg || '';
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name')||'').trim();
      const email = String(fd.get('email')||'').trim();
      const company = String(fd.get('company')||'').trim();
      const phone = String(fd.get('phone')||'').trim();
      const message = String(fd.get('message')||'').trim();

      // clear
      ['name','email','company','phone','message'].forEach(k=>setErr(k,''));
      if (status) status.textContent = '';

      let ok = true;
      if (name.length < 2 || name.length > 100) { setErr('name','Minimum 2 characters'); ok=false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>255) { setErr('email','Invalid email address'); ok=false; }
      if (company.length>100) { setErr('company','Too long'); ok=false; }
      if (phone.length>20) { setErr('phone','Too long'); ok=false; }
      if (message.length<10 || message.length>1000) { setErr('message','Minimum 10 characters'); ok=false; }
      if (!ok) return;

      if (status) status.textContent = translations[lang]?.contact?.form?.sending || 'Sending...';
      await new Promise(r => setTimeout(r, 1200));
      form.reset();
      if (status) status.textContent = translations[lang]?.contact?.form?.success || 'Success';
      setTimeout(()=>{ if (status) status.textContent=''; }, 5000);
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    hydrateIcons();
    initHeader();
    initMobileMenu();
    initLang();
    initNewsletter();
    initContact();
  });
})();


/* --- Team modal logic --- */
(() => {
  const modal = document.getElementById("teamModal");
  if (!modal) return;

  const dialog = modal.querySelector(".modal-dialog");
  const titleEl = document.getElementById("teamModalTitle");
  const roleEl = document.getElementById("teamModalRole");
  const bodyEl = document.getElementById("teamModalBody");
  let lastFocus = null;

  const teamData = {
    1: { name: "Imię Nazwisko", role: "Partner / Managing Consultant", body: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus.",
      "Suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor.",
      "Cras elementum ultrices diam. Maecenas ligula massa, varius a, semper congue."
    ]},
    2: { name: "Imię Nazwisko", role: "Senior Consultant", body: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus.",
      "Proin porttitor, orci nec nonummy molestie, enim est eleifend mi.",
      "Duis arcu massa, scelerisque vitae, consequat in, pretium a, enim."
    ]},
    3: { name: "Imię Nazwisko", role: "Consultant", body: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus.",
      "Phasellus ultrices nulla quis nibh. Quisque a lectus.",
      "Donec consectetuer ligula vulputate sem tristique cursus."
    ]},
  };

  function setBodyParagraphs(lines){
    // Clear and set safe text nodes (no HTML injection)
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
    lines.forEach(t => {
      const p = document.createElement("p");
      p.textContent = t;
      bodyEl.appendChild(p);
    });
  }

  function openModal(id){
    const d = teamData[id];
    if (!d) return;
    lastFocus = document.activeElement;

    titleEl.textContent = d.name;
    roleEl.textContent = d.role;
    setBodyParagraphs(d.body);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    // Prevent background scroll
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Focus close button
    const closeBtn = modal.querySelector("[data-close='1']");
    closeBtn && closeBtn.focus();
  }

  function closeModal(){
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".team-plus");
    if (btn){
      openModal(btn.getAttribute("data-team"));
      return;
    }
    if (e.target && e.target.getAttribute && e.target.getAttribute("data-close") === "1"){
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  // basic focus trap
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key !== "Tab") return;

    const focusables = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first){
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last){
      e.preventDefault();
      first.focus();
    }
  });
})();
