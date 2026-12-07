/* =========================================================
   MADRESEH SABZ | CORE + THEME + UI SYSTEM
   Vanilla JS | RTL | No dependencies
   ========================================================= */
(() => {
  'use strict';
  if (window.SchoolApp) return;

  const STORAGE = 'school_sabz_db_v3';
  const THEME_KEY = 'school_sabz_theme';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = value => JSON.parse(JSON.stringify(value));
  const uid = prefix => `${prefix || 'item'}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const initialData = {
    students: [
      {id:'st-1001',name:'علی محمدی',code:'۱۴۰۵۰۰۱',grade:'دهم',classroom:'دهم تجربی',status:'فعال'},
      {id:'st-1002',name:'محمد رضایی',code:'۱۴۰۵۰۰۲',grade:'یازدهم',classroom:'یازدهم ریاضی',status:'فعال'},
      {id:'st-1003',name:'فاطمه احمدی',code:'۱۴۰۵۰۰۳',grade:'نهم',classroom:'نهم الف',status:'فعال'}
    ],
    teachers: [
      {id:'te-101',name:'مریم حسینی',subject:'ریاضی',phone:'',status:'فعال'},
      {id:'te-102',name:'علی اکبری',subject:'علوم',phone:'',status:'فعال'}
    ],
    classes: [
      {id:'cl-101',name:'دهم تجربی',grade:'دهم',capacity:30,teacher:'مریم حسینی'},
      {id:'cl-102',name:'یازدهم ریاضی',grade:'یازدهم',capacity:28,teacher:'علی اکبری'}
    ],
    announcements: [
      {id:'an-101',title:'برگزاری آزمون میان‌ترم',description:'برنامه آزمون‌های میان‌ترم در سامانه قرار گرفت.',date:'امروز',createdAt:Date.now()},
      {id:'an-102',title:'جلسه اولیا و مربیان',description:'جلسه هماهنگی اولیا و مربیان هفته آینده برگزار می‌شود.',date:'این هفته',createdAt:Date.now()}
    ],
    tasks: [
      {id:'ta-101',title:'تمرین‌های فصل سوم ریاضی',subject:'ریاضی',teacher:'آقای احمدی',deadline:'۱۰ آذر',status:'pending',createdAt:Date.now()},
      {id:'ta-102',title:'تحقیق درباره انرژی',subject:'فیزیک',teacher:'خانم حسینی',deadline:'۱۲ آذر',status:'pending',createdAt:Date.now()}
    ],
    grades: [
      {id:'gr-101',studentCode:'۱۴۰۵۰۰۱',studentName:'علی محمدی',subject:'ریاضی',teacher:'آقای احمدی',exam:'میان‌ترم',score:19,date:'آذر'},
      {id:'gr-102',studentCode:'۱۴۰۵۰۰۱',studentName:'علی محمدی',subject:'علوم',teacher:'خانم حسینی',exam:'کلاسی',score:18,date:'آذر'}
    ],
    attendance: [],
    personalTasks: []
  };

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (!raw) { localStorage.setItem(STORAGE, JSON.stringify(initialData)); return clone(initialData); }
      const parsed = JSON.parse(raw);
      Object.keys(initialData).forEach(key => { if (!Array.isArray(parsed[key])) parsed[key] = clone(initialData[key]); });
      return parsed;
    } catch (error) {
      console.error('[SchoolApp] database load failed:', error);
      return clone(initialData);
    }
  }
  let db = loadDB();
  let revision = 0;
  function persist() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(db));
      revision++;
      window.dispatchEvent(new CustomEvent('school:datachange', {detail:{revision}}));
      return true;
    } catch (error) {
      console.error('[SchoolApp] database save failed:', error);
      toast('فضای ذخیره‌سازی مرورگر کافی نیست یا دسترسی مسدود شده است.', 'error');
      return false;
    }
  }
  function get(collection) { return Array.isArray(db[collection]) ? clone(db[collection]) : []; }
  function add(collection, record) {
    if (!Array.isArray(db[collection])) throw new Error('Unknown collection: ' + collection);
    const item = {...record, id: record?.id || uid(collection)};
    db[collection].push(item);
    if (!persist()) { db[collection].pop(); return null; }
    return clone(item);
  }
  function update(collection, id, patch) {
    const list = db[collection]; if (!Array.isArray(list)) return false;
    const index = list.findIndex(item => item.id === id); if (index < 0) return false;
    const before = clone(list[index]); list[index] = {...list[index], ...patch, id};
    if (!persist()) { list[index] = before; return false; }
    return true;
  }
  function remove(collection, id) {
    const list = db[collection]; if (!Array.isArray(list)) return false;
    const index = list.findIndex(item => item.id === id); if (index < 0) return false;
    const [item] = list.splice(index, 1);
    if (!persist()) { list.splice(index, 0, item); return false; }
    return true;
  }
  function reset() { db = clone(initialData); return persist(); }

  function injectStyles() {
    if ($('#school-app-styles')) return;
    const style = document.createElement('style'); style.id = 'school-app-styles';
    style.textContent = `
      :root{--app-bg:#f3faf5;--app-surface:#fff;--app-surface-2:#f8fbf9;--app-text:#173b29;--app-muted:#64748b;--app-border:#dfe9e2;--app-shadow:0 12px 35px rgba(15,60,35,.10);--app-overlay:rgba(7,25,15,.55);color-scheme:light}
      html[data-theme="dark"]{--app-bg:#101a15;--app-surface:#18251e;--app-surface-2:#202f27;--app-text:#e5f2e9;--app-muted:#a4b7aa;--app-border:#33483a;--app-shadow:0 14px 40px rgba(0,0,0,.28);--app-overlay:rgba(0,0,0,.72);color-scheme:dark}
      html[data-theme="dark"] body{background:var(--app-bg)!important;color:var(--app-text)!important}
      html[data-theme="dark"] .admin-sidebar,html[data-theme="dark"] .student-sidebar,html[data-theme="dark"] .parent-sidebar,html[data-theme="dark"] .site-header,html[data-theme="dark"] .login-form-section{background:var(--app-surface)!important;color:var(--app-text)!important;border-color:var(--app-border)!important}
      html[data-theme="dark"] .welcome-banner,html[data-theme="dark"] .student-welcome,html[data-theme="dark"] .parent-welcome,html[data-theme="dark"] .cta-content,html[data-theme="dark"] .about-main-card,html[data-theme="dark"] .dashboard-card,html[data-theme="dark"] .stat-card,html[data-theme="dark"] .student-card,html[data-theme="dark"] .parent-panel,html[data-theme="dark"] .parent-stat-card,html[data-theme="dark"] .student-stat-card,html[data-theme="dark"] .panel-card,html[data-theme="dark"] .feature-card,html[data-theme="dark"] .about-main-card,html[data-theme="dark"] .login-form-wrapper,html[data-theme="dark"] .school-data-panel{background:var(--app-surface)!important;color:var(--app-text)!important;border-color:var(--app-border)!important}
      html[data-theme="dark"] .admin-main,html[data-theme="dark"] .student-main,html[data-theme="dark"] .parent-main,html[data-theme="dark"] .admin-content,html[data-theme="dark"] .student-content,html[data-theme="dark"] .parent-content{background:var(--app-bg)!important;color:var(--app-text)!important}
      html[data-theme="dark"] .admin-topbar,html[data-theme="dark"] .student-topbar,html[data-theme="dark"] .parent-header,html[data-theme="dark"] .site-footer,html[data-theme="dark"] .admin-footer,html[data-theme="dark"] .student-footer,html[data-theme="dark"] .parent-footer,html[data-theme="dark"] .footer-bottom,html[data-theme="dark"] .login-intro{background:var(--app-surface)!important;color:var(--app-text)!important;border-color:var(--app-border)!important}
      html[data-theme="dark"] .hero-section,html[data-theme="dark"] .stats-section,html[data-theme="dark"] .panels-section,html[data-theme="dark"] .features-section,html[data-theme="dark"] .about-section,html[data-theme="dark"] .cta-section{background:var(--app-bg)!important;color:var(--app-text)!important}
      html[data-theme="dark"] h1,html[data-theme="dark"] h2,html[data-theme="dark"] h3,html[data-theme="dark"] h4,html[data-theme="dark"] strong,html[data-theme="dark"] .brand-text{color:var(--app-text)}
      html[data-theme="dark"] .sidebar-help,html[data-theme="dark"] .student-help-box,html[data-theme="dark"] .parent-user-card,html[data-theme="dark"] .quick-card,html[data-theme="dark"] .welcome-banner{border-color:var(--app-border)!important}
      html[data-theme="dark"] .school-data-panel{background:var(--app-surface)!important;color:var(--app-text)!important}
      html[data-theme="dark"] p,html[data-theme="dark"] small,html[data-theme="dark"] .page-title p,html[data-theme="dark"] .student-section-heading p,html[data-theme="dark"] .parent-panel-heading p{color:var(--app-muted)}
      html[data-theme="dark"] input,html[data-theme="dark"] textarea,html[data-theme="dark"] select{background:var(--app-surface-2)!important;color:var(--app-text)!important;border-color:var(--app-border)!important}
      html[data-theme="dark"] table th,html[data-theme="dark"] table td{border-color:var(--app-border)!important;color:var(--app-text)}
      html[data-theme="dark"] table th{background:var(--app-surface-2)!important}
      html[data-theme="dark"] .sidebar-link,html[data-theme="dark"] .student-nav-link,html[data-theme="dark"] .parent-nav-link{color:var(--app-text)}
      .school-theme-toggle{position:fixed;z-index:99990;left:22px;bottom:22px;width:50px;height:50px;border:1px solid var(--app-border);border-radius:17px;background:var(--app-surface);color:var(--app-text);box-shadow:var(--app-shadow);font-size:21px;cursor:pointer;display:grid;place-items:center;transition:transform .2s,background .2s}
      .school-theme-toggle:hover{transform:translateY(-3px) rotate(-8deg)}
      .school-scroll-progress{position:fixed;z-index:99999;top:0;right:0;height:3px;width:0;background:linear-gradient(90deg,#16a34a,#a3e635);pointer-events:none}
      .school-toast-stack{position:fixed;z-index:100005;left:22px;bottom:84px;display:grid;gap:9px;width:min(360px,calc(100vw - 32px));pointer-events:none}
      .school-toast{padding:13px 16px;border:1px solid var(--app-border);border-right:4px solid #16a34a;border-radius:13px;background:var(--app-surface);color:var(--app-text);box-shadow:var(--app-shadow);font-size:13px;animation:schoolToastIn .25s ease;pointer-events:auto}
      .school-toast.error{border-right-color:#dc2626}.school-toast.warning{border-right-color:#d97706}
      @keyframes schoolToastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      .school-modal-backdrop{position:fixed;z-index:100000;inset:0;background:var(--app-overlay);display:grid;place-items:center;padding:18px;opacity:0;transition:opacity .2s}
      .school-modal-backdrop.is-open{opacity:1}.school-modal{width:min(560px,100%);max-height:min(88vh,800px);overflow:auto;background:var(--app-surface);color:var(--app-text);border:1px solid var(--app-border);border-radius:20px;padding:22px;box-shadow:var(--app-shadow);transform:translateY(12px) scale(.98);transition:transform .2s}
      .school-modal-backdrop.is-open .school-modal{transform:none}.school-modal h2{font-size:19px;margin:0 0 6px}.school-modal-subtitle{color:var(--app-muted);font-size:12px;margin:0 0 16px}
      .school-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.school-field{display:grid;gap:6px}.school-field.full{grid-column:1/-1}.school-field label{font-size:12px;color:var(--app-muted)}
      .school-field input,.school-field select,.school-field textarea,.school-search{width:100%;padding:10px 12px;border:1px solid var(--app-border);border-radius:10px;background:var(--app-surface-2);color:var(--app-text);font:inherit;font-size:13px;outline:none}.school-field textarea{min-height:90px;resize:vertical}.school-field input:focus,.school-field select:focus,.school-field textarea:focus,.school-search:focus{border-color:#16a34a;box-shadow:0 0 0 3px #16a34a20}
      .school-modal-actions{display:flex;gap:9px;justify-content:flex-start;margin-top:18px}.school-btn{border:0;border-radius:10px;padding:10px 15px;font:inherit;font-size:12px;cursor:pointer;transition:transform .15s,filter .15s}.school-btn:hover{filter:brightness(.97);transform:translateY(-1px)}.school-btn-primary{background:#15803d;color:white}.school-btn-ghost{background:var(--app-surface-2);color:var(--app-text);border:1px solid var(--app-border)}.school-btn-danger{background:#fee2e2;color:#991b1b}.school-btn-small{padding:6px 9px;margin:2px}
      .school-data-panel{margin:18px 0;padding:18px;border:1px solid var(--app-border);border-radius:17px;background:var(--app-surface);color:var(--app-text);box-shadow:var(--app-shadow);animation:schoolReveal .35s ease}.school-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}.school-panel-head h2{font-size:17px;margin:0}.school-panel-head p{font-size:12px;color:var(--app-muted);margin:4px 0 0}.school-panel-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.school-search{max-width:260px}.school-table-wrap{overflow:auto;width:100%}.school-data-table{width:100%;min-width:560px;border-collapse:collapse;font-size:12px}.school-data-table th,.school-data-table td{padding:11px 10px;text-align:right;border-bottom:1px solid var(--app-border);vertical-align:middle}.school-data-table th{background:var(--app-surface-2);color:var(--app-muted);font-weight:600;white-space:nowrap}.school-data-table tr:hover td{background:color-mix(in srgb,var(--app-surface-2) 70%,transparent)}.school-empty{padding:24px!important;text-align:center;color:var(--app-muted)}.school-pill{display:inline-flex;padding:4px 9px;border-radius:20px;background:#dcfce7;color:#166534;font-size:11px}.school-pill.pending{background:#fef3c7;color:#92400e}.school-pill.off{background:#fee2e2;color:#991b1b}
      .school-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:14px 0}.school-kpi{padding:14px;border:1px solid var(--app-border);border-radius:13px;background:var(--app-surface-2)}.school-kpi span{display:block;color:var(--app-muted);font-size:11px}.school-kpi strong{display:block;font-size:25px;margin-top:4px;color:#16a34a}
      .school-reveal{opacity:0;transform:translateY(18px);transition:opacity .55s ease,transform .55s ease}.school-reveal.is-visible{opacity:1;transform:none}
      .school-command-backdrop{position:fixed;z-index:100010;inset:0;background:var(--app-overlay);display:none;place-items:start center;padding:13vh 16px 16px}.school-command-backdrop.open{display:grid}.school-command{width:min(600px,100%);border:1px solid var(--app-border);border-radius:18px;background:var(--app-surface);color:var(--app-text);overflow:hidden;box-shadow:var(--app-shadow)}.school-command input{width:100%;padding:17px;border:0;border-bottom:1px solid var(--app-border);outline:none;background:transparent;color:inherit;font:inherit}.school-command-list{max-height:55vh;overflow:auto;padding:7px}.school-command-item{display:flex;width:100%;justify-content:space-between;padding:11px;border:0;border-radius:9px;background:transparent;color:inherit;text-align:right;cursor:pointer}.school-command-item:hover,.school-command-item:focus{background:var(--app-surface-2)}.school-command-item small{color:var(--app-muted)}
      .school-fab{position:fixed;z-index:99980;right:22px;bottom:22px;width:48px;height:48px;border:0;border-radius:16px;background:#14532d;color:#fff;box-shadow:0 10px 28px #14532d44;font-size:20px;cursor:pointer}.school-back-top{position:fixed;z-index:99980;right:22px;bottom:82px;width:42px;height:42px;border:1px solid var(--app-border);border-radius:14px;background:var(--app-surface);color:var(--app-text);box-shadow:var(--app-shadow);opacity:0;visibility:hidden;transform:translateY(8px);transition:.2s}.school-back-top.visible{opacity:1;visibility:visible;transform:none}
      .school-ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.35);transform:scale(0);animation:schoolRipple .55s ease-out;pointer-events:none}@keyframes schoolRipple{to{transform:scale(3.2);opacity:0}}@keyframes schoolReveal{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
      .school-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.school-muted{color:var(--app-muted)}
      @media(max-width:700px){.school-form-grid{grid-template-columns:1fr}.school-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.school-theme-toggle{left:14px;bottom:14px;width:44px;height:44px}.school-toast-stack{left:12px;bottom:68px}.school-fab{right:14px;bottom:14px}.school-back-top{right:14px;bottom:68px}}
      @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}.school-reveal{opacity:1;transform:none}}
    `;
    document.head.appendChild(style);
  }

  function toast(message, type = 'success', duration = 3200) {
    let stack = $('.school-toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'school-toast-stack'; stack.setAttribute('aria-live','polite'); document.body.appendChild(stack); }
    const item = document.createElement('div'); item.className = `school-toast ${type}`; item.textContent = message; stack.appendChild(item);
    window.setTimeout(() => { item.style.opacity='0'; item.style.transform='translateY(8px)'; window.setTimeout(()=>item.remove(),220); }, duration);
  }

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    const button = $('.school-theme-toggle');
    if (button) { button.textContent = next === 'dark' ? '☀' : '☾'; button.title = next === 'dark' ? 'فعال‌کردن حالت روز' : 'فعال‌کردن حالت شب'; button.setAttribute('aria-label', button.title); button.setAttribute('aria-pressed', String(next === 'dark')); }
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = next === 'dark' ? '#101a15' : '#14532d';
  }
  function initTheme() {
    let saved = null; try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    const preferred = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(saved || preferred);
    if (!$('.school-theme-toggle')) {
      const button = document.createElement('button'); button.className = 'school-theme-toggle'; button.type = 'button'; button.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')); document.body.appendChild(button); applyTheme(document.documentElement.dataset.theme);
    }
  }

  function modal({title, subtitle = '', fields = [], values = {}, onSubmit, submitText = 'ذخیره اطلاعات'}) {
    const old = $('.school-modal-backdrop'); if (old) old.remove();
    const backdrop = document.createElement('div'); backdrop.className = 'school-modal-backdrop';
    const formFields = fields.map(field => {
      const value = values[field.name] ?? '';
      const common = `name="${escapeHTML(field.name)}" ${field.required === false ? '' : 'required'}`;
      let control = '';
      if (field.type === 'select') control = `<select ${common}>${(field.options || []).map(option => `<option value="${escapeHTML(option.value ?? option)}" ${(String(value) === String(option.value ?? option)) ? 'selected' : ''}>${escapeHTML(option.label ?? option)}</option>`).join('')}</select>`;
      else if (field.type === 'textarea') control = `<textarea ${common} placeholder="${escapeHTML(field.placeholder || '')}">${escapeHTML(value)}</textarea>`;
      else control = `<input ${common} type="${escapeHTML(field.type || 'text')}" value="${escapeHTML(value)}" placeholder="${escapeHTML(field.placeholder || '')}" ${field.min != null ? `min="${field.min}"` : ''} ${field.max != null ? `max="${field.max}"` : ''} ${field.step != null ? `step="${field.step}"` : ''}>`;
      return `<div class="school-field ${field.full ? 'full' : ''}"><label>${escapeHTML(field.label)}</label>${control}</div>`;
    }).join('');
    backdrop.innerHTML = `<section class="school-modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><h2>${escapeHTML(title)}</h2>${subtitle ? `<p class="school-modal-subtitle">${escapeHTML(subtitle)}</p>` : ''}<form class="school-modal-form"><div class="school-form-grid">${formFields}</div><div class="school-modal-actions"><button class="school-btn school-btn-primary" type="submit">${escapeHTML(submitText)}</button><button class="school-btn school-btn-ghost" type="button" data-close>انصراف</button></div></form></section>`;
    document.body.appendChild(backdrop); requestAnimationFrame(() => backdrop.classList.add('is-open'));
    const close = () => { backdrop.classList.remove('is-open'); window.setTimeout(()=>backdrop.remove(),180); };
    $('[data-close]', backdrop).addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    $('.school-modal-form', backdrop).addEventListener('submit', async e => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget).entries()); const button = $('button[type="submit"]', e.currentTarget); button.disabled = true; try { const result = await onSubmit?.(data); if (result !== false) close(); } catch (error) { console.error(error); toast('ثبت اطلاعات با خطا روبه‌رو شد.', 'error'); } finally { if (button.isConnected) button.disabled = false; } });
    $('input,select,textarea', backdrop)?.focus();
    const escHandler = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); } }; document.addEventListener('keydown', escHandler);
    return {close};
  }

  function confirmAction(message) { return window.confirm(message); }

  function initGlobalUI() {
    const progress = document.createElement('div'); progress.className = 'school-scroll-progress'; document.body.appendChild(progress);
    const top = document.createElement('button'); top.className = 'school-back-top'; top.type = 'button'; top.textContent = '↑'; top.title = 'بازگشت به بالای صفحه'; top.setAttribute('aria-label','بازگشت به بالای صفحه'); document.body.appendChild(top);
    top.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
    const onScroll = () => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`; top.classList.toggle('visible', scrollY > 450); };
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
    const revealTargets = $$('.stat-card,.student-stat-card,.parent-stat-card,.dashboard-card,.student-card,.parent-panel,.feature-card,.panel-card,.section-heading');
    if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), {threshold:.08}); revealTargets.forEach(el => {el.classList.add('school-reveal');observer.observe(el);}); }
    else revealTargets.forEach(el=>el.classList.add('is-visible'));
    document.addEventListener('click', e => { const button = e.target.closest('button,.btn,.panel-link,.school-btn'); if (!button || button.disabled) return; const rect = button.getBoundingClientRect(); const size = Math.max(rect.width, rect.height); const ripple = document.createElement('span'); ripple.className='school-ripple'; ripple.style.width=ripple.style.height=`${size}px`; ripple.style.left=`${e.clientX-rect.left-size/2}px`; ripple.style.top=`${e.clientY-rect.top-size/2}px`; const oldPosition = getComputedStyle(button).position; if (oldPosition === 'static') button.style.position='relative'; button.style.overflow='hidden'; button.appendChild(ripple); setTimeout(()=>ripple.remove(),600); }, true);
  }

  function initCommandPalette() {
    const backdrop = document.createElement('div'); backdrop.className='school-command-backdrop';
    backdrop.innerHTML='<div class="school-command" role="dialog" aria-modal="true"><input type="search" placeholder="جست‌وجو یا اجرای دستور... (مثلاً دانش‌آموزان)" aria-label="جست‌وجو در دستورات"><div class="school-command-list"></div></div>';
    document.body.appendChild(backdrop);
    const input=$('input',backdrop), list=$('.school-command-list',backdrop);
    const commands=[
      {label:'رفتن به داشبورد',hint:'صفحه اصلی پنل',run:()=>window.scrollTo({top:0,behavior:'smooth'})},
      {label:'مدیریت دانش‌آموزان',hint:'بخش دانش‌آموزان',run:()=>goTo('#students')},
      {label:'مدیریت معلمان',hint:'بخش معلمان',run:()=>goTo('#teachers')},
      {label:'کلاس‌ها و پایه‌ها',hint:'مدیریت کلاس‌ها',run:()=>goTo('#classes')},
      {label:'اطلاعیه‌ها',hint:'اخبار مدرسه',run:()=>goTo('#announcements')},
      {label:'تکالیف',hint:'مدیریت تکالیف',run:()=>goTo('#homework')},
      {label:'نمرات',hint:'کارنامه',run:()=>goTo('#grade-table')},
      {label:'پروفایل',hint:'اطلاعات حساب',run:()=>goTo('#profile')},
      {label:'تغییر حالت روز و شب',hint:'میانبر Ctrl+Shift+T',run:()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')},
      {label:'چاپ صفحه',hint:'Ctrl+P',run:()=>window.print()}
    ];
    function goTo(selector){const target=$(selector);if(target){target.scrollIntoView({behavior:'smooth',block:'start'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}else toast('این بخش در این صفحه وجود ندارد.','warning');}
    function render(query=''){const filtered=commands.filter(c=>(c.label+' '+c.hint).includes(query.trim()));list.innerHTML=filtered.map((c,i)=>`<button class="school-command-item" type="button" data-command="${commands.indexOf(c)}"><span>${escapeHTML(c.label)}</span><small>${escapeHTML(c.hint)}</small></button>`).join('')||'<p class="school-empty">دستوری پیدا نشد.</p>';}
    function open(){backdrop.classList.add('open');input.value='';render();setTimeout(()=>input.focus(),30);}
    function close(){backdrop.classList.remove('open');}
    input.addEventListener('input',()=>render(input.value));
    list.addEventListener('click',e=>{const btn=e.target.closest('[data-command]');if(!btn)return;commands[Number(btn.dataset.command)].run();close();});
    backdrop.addEventListener('click',e=>{if(e.target===backdrop)close();});
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}if(e.key==='Escape')close();if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='t'){e.preventDefault();applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');}});
    window.SchoolApp.openCommandPalette=open;
  }

  function initSidebar() {
    const pairs=[['#sidebar-toggle','.admin-sidebar'],['#student-sidebar-toggle','.student-sidebar'],['#parent-sidebar-toggle','.parent-sidebar']];
    pairs.forEach(([inputSelector,sidebarSelector])=>{const input=$(inputSelector),sidebar=$(sidebarSelector);if(!input||!sidebar)return;$$('a[href^="#"]',sidebar).forEach(link=>link.addEventListener('click',()=>{input.checked=false;}));});
    const links=$$('.sidebar-link[href^="#"],.student-nav-link[href^="#"],.parent-nav-link[href^="#"]');
    const targets=links.map(link=>$(link.getAttribute('href'))).filter(Boolean);
    if('IntersectionObserver' in window&&targets.length){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;links.forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));});},{rootMargin:'-20% 0px -65% 0px'});targets.forEach(target=>observer.observe(target));}
  }

  function initDateLabels() {
    const formatter=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
    $$('.topbar-date span:last-child').forEach(el=>{if(el.dataset.staticDate!=='true')el.textContent=formatter.format(new Date());});
  }

  injectStyles();
  window.SchoolApp = { $, $$, uid, escapeHTML, get, add, update, remove, reset, persist, toast, modal, confirm:confirmAction, applyTheme, STORAGE, THEME_KEY };
  initTheme(); initGlobalUI(); initCommandPalette(); initSidebar(); initDateLabels();
  window.addEventListener('storage', event => { if (event.key === STORAGE) { db=loadDB(); window.dispatchEvent(new CustomEvent('school:datachange',{detail:{external:true}})); } });
})();
