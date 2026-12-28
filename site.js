'use strict';
(()=>{const ga=document.currentScript.dataset.ga,box=document.querySelector('#cookies');
const load=()=>{const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga);document.head.append(s);window.dataLayer=[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ga)};
if(ga){let choice;try{choice=localStorage.getItem('cookies')}catch{}
 if(choice==='yes')load();else if(choice!=='no')box.hidden=false;
 const save=v=>{try{localStorage.setItem('cookies',v)}catch{}};
 document.querySelector('#cookie-settings').onclick=()=>{box.hidden=false;box.querySelector('button').focus()};
 document.querySelector('#accept').onclick=()=>{save('yes');box.hidden=true;if(!window.gtag)load()};
 document.querySelector('#decline').onclick=()=>{save('no');box.hidden=true;if(!window.gtag)return;
  // GA sets its cookies on the widest domain it can, so try each parent domain
  const h=location.hostname.split('.');for(const c of document.cookie.split('; ').map(c=>c.split('=')[0]).filter(c=>c.startsWith('_ga')))for(let i=0;i<h.length;i++)document.cookie=`${c}=;max-age=0;path=/;domain=${h.slice(i).join('.')}`;
  location.reload()}}
const q=document.querySelector('#q');if(q){const all=[...document.querySelectorAll('[data-name]')],find=document.querySelector('#find');find.hidden=false;
 q.oninput=()=>{const w=q.value.trim().toLowerCase();for(const c of all)c.hidden=!c.dataset.name.includes(w);document.querySelector('#none').innerHTML=all.every(c=>c.hidden)?'This district has not been mapped yet. <a href="portal.html">Map it yourself</a>.':''};
 // one match opens; with several, the list already shows them
 find.onsubmit=e=>{e.preventDefault();const hit=[...document.querySelectorAll('.chips li:not([hidden]) a')];if(q.value.trim()&&hit.length===1)location.href=hit[0].href;else q.focus()}}
const f=document.querySelector('#contact');if(!f)return;
f.noValidate=true;const fields=[...f.querySelectorAll('[required]')],b=f.querySelector('button'),out=f.querySelector('#form-error');
const MISSING={name:'Enter your name.',email:'Enter your email address.',message:'Write a message.',consent:'Tick this box so that we may use your details to answer.'};
const check=e=>{if(e.type!=='checkbox')e.value=e.value.trim();const bad=!e.checkValidity();e.setAttribute('aria-invalid',bad);f.querySelector(`#${e.id}-error`).textContent=!bad?'':e.validity.valueMissing?MISSING[e.id]:'Enter an email address like name@example.com.';return !bad};
fields.forEach(e=>e.onchange=()=>check(e));
f.onsubmit=async e=>{e.preventDefault();out.textContent='';const bad=fields.filter(e=>!check(e));if(bad.length){bad[0].focus();return}
 b.disabled=true;b.textContent='Sending…';
 try{const r=await fetch(f.action,{method:'POST',headers:{accept:'application/json'},body:new FormData(f)});if(!r.ok)throw 0;location.href='thanks.html'}
 catch{out.innerHTML='<p class="note">Your message was not sent. It is still here: check your connection and try again, or use the email address above.</p>';b.disabled=false;b.textContent='Send message'}}})();
