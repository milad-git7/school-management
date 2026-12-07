/* MADRESEH SABZ | DEMO LOGIN UX */
document.addEventListener('DOMContentLoaded',()=>{
  'use strict';const A=window.SchoolApp;if(!A)return;const {$,$$}=A;
  const form=$('.login-form'),username=$('#username'),password=$('#password');if(!form||!username||!password)return;
  const roles={admin:{aliases:['admin','مدیر'],page:'admin.html',label:'مدیریت'},student:{aliases:['student','دانش‌آموز','دانش آموز'],page:'student.html',label:'دانش‌آموز'},parent:{aliases:['parent','والدین','اولیا'],page:'parent.html',label:'والدین'}};
  const remember=$('input[name="remember"]');try{const saved=localStorage.getItem('school_login_name');if(saved){username.value=saved;if(remember)remember.checked=true;}}catch(_){}
  // Selecting a role card fills the matching demo username instead of navigating away immediately.
  $$('.login-role-card').forEach(card=>card.addEventListener('click',event=>{const href=card.getAttribute('href')||'';const key=Object.keys(roles).find(k=>roles[k].page===href.split('/').pop());if(!key)return;event.preventDefault();username.value=key;password.focus();$$('.login-role-card').forEach(x=>x.classList.remove('is-selected'));card.classList.add('is-selected');A.toast(`نوع حساب «${roles[key].label}» انتخاب شد.`);}));
  const wrapper=password.closest('.login-input-wrapper');if(wrapper&&!$('#login-password-toggle')){const toggle=document.createElement('button');toggle.id='login-password-toggle';toggle.type='button';toggle.textContent='نمایش';toggle.style.cssText='position:absolute;left:9px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--app-muted);font-size:11px;cursor:pointer';wrapper.style.position='relative';wrapper.appendChild(toggle);toggle.addEventListener('click',()=>{const visible=password.type==='password';password.type=visible?'text':'password';toggle.textContent=visible?'مخفی‌کردن':'نمایش';});}
  let message=$('#login-js-message');if(!message){message=document.createElement('div');message.id='login-js-message';message.setAttribute('role','status');message.style.cssText='display:none;padding:11px 13px;border-radius:10px;margin:12px 0;font-size:12px';form.prepend(message);}
  function show(text,ok=false){message.textContent=text;message.style.display='block';message.style.background=ok?'#dcfce7':'#fee2e2';message.style.color=ok?'#166534':'#991b1b';}
  form.addEventListener('submit',event=>{event.preventDefault();const roleKey=Object.keys(roles).find(key=>roles[key].aliases.includes(username.value.trim().toLowerCase()));if(!roleKey){show('نام کاربری را به‌صورت admin، student یا parent وارد کنید.');username.focus();return;}if(!password.value.trim()){show('رمز عبور را وارد کنید.');password.focus();return;}if(remember?.checked){try{localStorage.setItem('school_login_name',username.value.trim());}catch(_){}}else{try{localStorage.removeItem('school_login_name');}catch(_){}}
    // This project is frontend-only: this is a route demo, NOT secure authentication.
    try{sessionStorage.setItem('school_demo_session',JSON.stringify({role:roleKey,displayName:roles[roleKey].label,createdAt:Date.now()}));}catch(_){}
    const button=$('.login-submit-button',form);if(button){button.disabled=true;button.textContent='در حال ورود...';}show(`ورود نمایشی ${roles[roleKey].label}؛ در حال انتقال...`,true);setTimeout(()=>{location.href=roles[roleKey].page;},550);
  });
  const help=$('.login-help-link');if(help)help.addEventListener('click',event=>{event.preventDefault();show('برای آزمایش، یکی از نام‌های admin، student یا parent را وارد کنید و یک رمز آزمایشی غیرخالی بنویسید.',true);});
});
