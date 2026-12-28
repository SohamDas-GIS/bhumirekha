// Lets the portal's page talk to the Python code in worker.js instead of to a server.
'use strict';
window.BROWSER=true;
(()=>{const real=window.fetch.bind(window),open=new Map();let id=0,job=null,ready=false;
const show=t=>{const m=document.querySelector('#main');if(!ready&&m)m.innerHTML='<div class="wrap"><h1>Preparing the portal</h1><p id="step" role="status"></p><p class="soft">The first visit downloads about 60 MB and can take a minute or two. Later visits are faster. Everything runs in this browser; nothing is installed.</p></div>';const s=document.querySelector('#step');if(!ready&&s)s.textContent=t};
const w=new Worker('worker.js',{type:'module'});
const ask=(method,url,headers={},body=null)=>new Promise(ok=>{open.set(++id,ok);w.postMessage({id,method,url,headers,body})});
const answer=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json'}});
w.onmessage=({data:m})=>{
 if(m.kind==='loading')show(m.text);
 else if(m.kind==='ready')ready=true;
 else if(m.kind==='broken')failed(m.text);
 else if(m.kind==='unsaved')toast('Your work could not be saved in this browser. Free some disk space, or download the files you need before you close this tab');
 else if(m.kind==='job'){if(job){if(m.change.stage)job.stage=m.change.stage;job.log=m.change.log?job.log+m.change.log+'\n':job.log}}
 else if(m.kind==='finished')job=null;
 else{open.get(m.id)?.(m);open.delete(m.id)}};
const failed=t=>{ready=true;document.querySelector('#main').innerHTML='<div class="wrap"><h1>The portal could not start</h1><p id="why"></p><p>Check the internet connection and load the page again. Use a current version of Chrome, Edge or Firefox on a computer.</p></div>';document.querySelector('#why').textContent=t};
w.onerror=e=>failed(e.message||'The portal files could not be downloaded.');
window.fetch=async(u,o={})=>{
 if(typeof u!=='string'||!u.startsWith('/api/'))return real(u,o);
 const method=o.method||'GET',path=u.split('?')[0];
 if(path==='/api/job'&&job)return answer(job);
 if(job&&method!=='GET')return answer({detail:'Wait for the current run to finish'},409);
 if(job&&path!=='/api/projects')return answer({detail:'This is available when the run has finished'},409);
 const body=o.body==null?null:typeof o.body==='string'?new TextEncoder().encode(o.body):new Uint8Array(await new Response(o.body).arrayBuffer());
 const m=await ask(method,u,{...o.headers},body);
 if(m.status===202)job=JSON.parse(new TextDecoder().decode(m.bytes));
 if(m.status===200&&/^\/api\/layers\/[^/]+$/.test(path)){const j=JSON.parse(new TextDecoder().decode(m.bytes)),p=await ask('GET',j.url);return answer({...j,url:URL.createObjectURL(new Blob([p.bytes],{type:p.type}))})}
 return new Response(m.bytes,{status:m.status,headers:{'content-type':m.type}})};
document.addEventListener('click',async e=>{const a=e.target.closest?.('a[href^="/api/"]');if(!a)return;e.preventDefault();
 const r=await window.fetch(a.getAttribute('href'));if(!r.ok)return toast((await r.json()).detail);
 const d=document.createElement('a');d.href=URL.createObjectURL(await r.blob());d.download=a.textContent;d.click();setTimeout(()=>URL.revokeObjectURL(d.href),60000)});
addEventListener('beforeunload',e=>{if(job)e.preventDefault()});
navigator.storage?.persist?.();show('Starting…')})();
