// Runs the portal's own Python code in the visitor's browser, beside the page so that the page stays usable.
const FROM='https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const say=m=>postMessage({kind:'loading',text:m});
let py,call,app,run,turn;
const disk=load=>new Promise((ok,no)=>py.FS.syncfs(load,e=>e?no(e):ok()));
const keep=()=>disk(false).catch(()=>postMessage({kind:'unsaved'}));
async function start(){
 say('Downloading Python (1 of 4)…');const {loadPyodide}=await import(FROM+'pyodide.mjs');py=await loadPyodide({indexURL:FROM});
 say('Downloading the map tools (2 of 4)…');
 await py.loadPackage(['rasterio','geopandas','fiona','shapely','pyproj','numpy','scipy','pandas','scikit-learn','pydantic','pyyaml','pillow','fastapi','requests','python-dateutil','pytz','click','packaging','micropip'],{messageCallback(){}});
 say('Downloading the satellite catalogue tools (3 of 4)…');
 await py.runPythonAsync("import micropip\nawait micropip.install(['pystac-client==0.9.1','planetary-computer==1.0.0'])");
 say('Starting the portal (4 of 4)…');
 const r=await fetch('engine.zip',{cache:'no-cache'});if(!r.ok)throw Error('The portal files could not be downloaded');
 py.unpackArchive(await r.arrayBuffer(),'zip',{extractDir:'/app'});
 py.FS.mkdirTree('/portal');py.FS.mount(py.FS.filesystems.IDBFS,{},'/portal');await disk(true);
 globalThis.portalTell=t=>postMessage({kind:'job',change:JSON.parse(t)});globalThis.portalKeep=keep;
 await py.runPythonAsync("import sys\nsys.path.insert(0,'/app')\nfrom web import browser\nfrom js import portalTell,portalKeep\nfrom pyodide.ffi import can_run_sync,run_sync\nbrowser.tell=portalTell\n# save after every stage where the browser can wait for it\nbrowser.save=lambda: run_sync(portalKeep()) if can_run_sync() else None\napp=browser.start()");
 app=py.globals.get('app');call=py.runPython('from web import browser\nasync def _call(app,m,u,h,b):\n    return await browser.call(app,m,u,h.to_py(),b.to_bytes() if b else b"")\n_call');run=py.runPython('async def _run():\n    browser.run_waiting()\n_run');
 postMessage({kind:'ready'})}
const ready=start().catch(e=>{postMessage({kind:'broken',text:String(e.message||e).trim().split('\n').at(-1)});throw e});
turn=ready;turn.catch(()=>{});
onmessage=({data:q})=>{turn=turn.then(async()=>{
 try{const r=await call(app,q.method,q.url,q.headers,q.body),[status,type,bytes]=r.toJs();r.destroy();postMessage({kind:'answer',id:q.id,status,type,bytes});
  if(q.method!=='GET'){if(py.runPython('len(browser.waiting)')){await run();await keep();postMessage({kind:'finished'})}else await keep()}}
 catch(e){postMessage({kind:'answer',id:q.id,status:500,type:'application/json',bytes:new TextEncoder().encode(JSON.stringify({detail:String(e.message||e).trim().split('\n').at(-1)}))});postMessage({kind:'finished'})}})};
