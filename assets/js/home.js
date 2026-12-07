/* MADRESEH SABZ | HOME PAGE */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const App=window.SchoolApp;if(!App)return;
  const {$,$$,escapeHTML:esc}=App;

  // Scroll-aware navigation and smooth anchors
  const navLinks=$$('.main-nav .nav-link');
  const sections=$$('#home,#features,#panels,#about');
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(link=>link.classList.toggle('active',link.hash==='#'+entry.target.id));}}),{rootMargin:'-25% 0px -60% 0px'});
    sections.forEach(section=>observer.observe(section));
  }
  $$('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const target=$(link.getAttribute('href'));if(target){event.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}}));

  // Animated statistics, preserving Persian digits and suffixes
  const digitMap={'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٬':'',',':''};
  const toLatin=s=>String(s).replace(/[۰-۹٬,]/g,c=>digitMap[c]??c);
  const toFa=n=>new Intl.NumberFormat('fa-IR').format(n);
  function animateCounter(el){
    if(el.dataset.animated==='true')return;el.dataset.animated='true';
    const raw=el.textContent.trim();const match=raw.match(/[۰-۹0-9][۰-۹0-9٬,]*/);if(!match)return;
    const value=Number(toLatin(match[0]));if(!Number.isFinite(value))return;
    const before=raw.slice(0,match.index),after=raw.slice(match.index+match[0].length);const start=performance.now(),duration=1250;
    function tick(now){const p=Math.min((now-start)/duration,1),ease=1-Math.pow(1-p,3);el.textContent=before+toFa(Math.round(value*ease))+after;if(p<1)requestAnimationFrame(tick);}
    requestAnimationFrame(tick);
  }
  const counters=$$('.stat-item strong');
  if('IntersectionObserver' in window){const counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){animateCounter(entry.target);counterObserver.unobserve(entry.target);}}),{threshold:.7});counters.forEach(el=>counterObserver.observe(el));}else counters.forEach(animateCounter);

  // Card tilt: subtle, disabled on touch and reduced-motion devices
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    $$('.panel-card,.feature-card').forEach(card=>{
      card.addEventListener('pointermove',event=>{const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;card.style.transform=`perspective(900px) rotateY(${x*3}deg) rotateX(${-y*3}deg) translateY(-3px)`;});
      card.addEventListener('pointerleave',()=>card.style.transform='');
    });
  }

  // Add small live system status to hero without changing the source HTML
  const heroLabel=$('.hero-label');
  if(heroLabel&&!$('.home-live-clock')){const clock=document.createElement('span');clock.className='home-live-clock';clock.style.cssText='display:inline-flex;margin-inline-start:8px;font-size:11px;opacity:.8';heroLabel.appendChild(clock);const update=()=>clock.textContent=new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit'}).format(new Date());update();setInterval(update,60000);}

  // Add keyboard-accessible shortcut hint
  const footer=$('.site-footer');if(footer&&!$('#home-shortcut-hint')){const hint=document.createElement('small');hint.id='home-shortcut-hint';hint.textContent='میانبر امکانات: Ctrl + K';hint.style.cssText='display:block;text-align:center;padding:8px;color:var(--app-muted,#64748b);font-size:11px';footer.appendChild(hint);}
});
