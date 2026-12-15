'use strict';
/* Email links from Supabase (password reset, confirm email, Google sign-in) bring the sign-in tokens back in the
   address after the "#". If Supabase sends the visitor to a page that cannot use them (for example the home page,
   when the redirect address is not on its allow-list), pass them on to the right page instead of dropping them. */
(function(){
 try{
  var h=location.hash||'', p=location.pathname.replace(/\/+$/,'')||'/';
  if(p==='/reset-password')return;
  if(h.indexOf('access_token=')>-1){
   var t=(new URLSearchParams(h.slice(1))).get('type')||'';
   if(t==='recovery')location.replace('/reset-password'+h);
   else if(!/^\/(login|account)$/.test(p))location.replace('/login'+h);
  }else if(h.indexOf('error_code=')>-1&&h.indexOf('error_description=')>-1&&!/^\/(login|forgot|account)$/.test(p)){
   location.replace('/forgot?expired=1');
  }
 }catch(e){}
})();
const menu=document.getElementById('menu'), links=document.getElementById('links');
if(menu&&links){menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false')}));}
document.querySelectorAll('.dd').forEach(dd=>{const b=dd.querySelector('.dd-btn');
 const set=o=>{dd.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o));};
 b.addEventListener('click',e=>{e.stopPropagation();set(!dd.classList.contains('open'));});
 document.addEventListener('click',e=>{if(!dd.contains(e.target))set(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false);});
 dd.addEventListener('mouseenter',()=>b.setAttribute('aria-expanded','true'));dd.addEventListener('mouseleave',()=>{if(!dd.classList.contains('open'))b.setAttribute('aria-expanded','false');});});
const yr=document.getElementById('year');if(yr)yr.textContent=new Date().getFullYear();
const demoData={"identity": {"title": "Profile identity", "desc": "Give each profile a name and group, then choose the engine (Chrome or Firefox), device, platform and Windows version. Each profile keeps its own isolated folder, separate from every other profile and from the browsers already installed on the machine. A Randomize fingerprint button varies hardware, WebGL and screen values within the platform you picked.", "imgs": [{"src": "/app-profile-identity.webp", "w": 1599, "h": 855, "alt": "VertexStealth profile identity page with engine, device, platform and Windows version settings"}]}, "proxy": {"title": "Proxy configuration", "desc": "Add an HTTP, HTTPS or SOCKS5 proxy with optional credentials for the selected profile. The Test connection button checks the route and reports the exit IP, country, region, city, latency, timezone, ISP, network and connection type, so you can confirm the proxy works before you launch.", "imgs": [{"src": "/app-proxy.webp", "w": 1599, "h": 851, "alt": "VertexStealth proxy settings with a connection test showing exit IP, country, city and ISP"}]}, "timezone": {"title": "Timezone", "desc": "Choose whether the profile timezone is filled from the proxy exit IP or set manually. In automatic mode it is resolved fresh on every launch, from the proxy if one is set or from your current connection otherwise.", "imgs": [{"src": "/app-timezone.webp", "w": 1599, "h": 850, "alt": "VertexStealth timezone page with Fill from proxy IP and Manual options"}]}, "webrtc": {"title": "WebRTC", "desc": "Pick how WebRTC behaves for the profile: Altered, Real, Disabled or Proxy only. Altered rewrites local and public IP fields to match the profile proxy exit point, which helps stop WebRTC from exposing your real address.", "imgs": [{"src": "/app-webrtc.webp", "w": 1599, "h": 851, "alt": "VertexStealth WebRTC page with Altered, Real, Disabled and Proxy only modes"}]}, "geolocation": {"title": "Geolocation", "desc": "Set the browser permission to Prompt, Allow or Block, and take the coordinates from the proxy IP or enter latitude and longitude yourself. With automatic mode the coordinates are re-resolved each time the profile launches.", "imgs": [{"src": "/app-geolocation.webp", "w": 1599, "h": 851, "alt": "VertexStealth geolocation page with permission behavior and coordinate source settings"}]}, "fingerprint": {"title": "Navigator and screen", "desc": "Review the platform, hardware concurrency, device memory and languages the profile reports. Language can follow the proxy IP or be set manually, the user agent is generated automatically unless you set one, and the screen size and pixel ratio can come from a preset or custom values.", "imgs": [{"src": "/app-navigator.webp", "w": 1599, "h": 854, "alt": "VertexStealth navigator and screen settings including platform, hardware concurrency, language and screen size"}]}, "hardware": {"title": "Hardware", "desc": "Control canvas output with Noise, Off or Block, set the WebGL vendor and renderer, and add noise to the AudioContext fingerprint. These are the hardware-level values that sites commonly read when they build a fingerprint.", "imgs": [{"src": "/app-hardware.webp", "w": 1599, "h": 851, "alt": "VertexStealth hardware page with canvas, WebGL and AudioContext settings"}]}, "media": {"title": "Media devices", "desc": "Choose whether the profile reports real devices, generic masked devices or none at all. In Mask mode you set how many microphones, speakers and cameras the profile reports, so the device count stays consistent.", "imgs": [{"src": "/app-media-devices.webp", "w": 1599, "h": 848, "alt": "VertexStealth media devices page with Mask, Real and Block modes and device counts"}]}, "check": {"title": "Fingerprint check", "desc": "After you launch a profile, the check flags values that contradict each other, the kind of mismatch anti-fraud systems look for. It compares things like platform and user agent, screen size, timezone, language and WebRTC against the profile settings.", "imgs": [{"src": "/app-fingerprint-check.webp", "w": 1598, "h": 851, "alt": "VertexStealth fingerprint check listing consistency checks for platform, canvas, fonts, screen, WebRTC and timezone"}]}, "reports": {"title": "What the browser reports", "desc": "See the actual values the launched browser exposes: user agent, platform, languages, hardware concurrency, WebGL vendor and renderer, canvas hash, timezone, screen and viewport size, plugins count, media devices, WebGPU support, Intl locale and WebRTC candidates.", "imgs": [{"src": "/app-reports.webp", "w": 1599, "h": 852, "alt": "VertexStealth fingerprint check showing what the browser reports, such as user agent, platform, WebGL and canvas values"}, {"src": "/app-reports-more.webp", "w": 1599, "h": 851, "alt": "More values the browser reports, including viewport, timezone, WebGPU, Intl locale and WebRTC candidate IPs"}]}};
document.querySelectorAll('.demo-tab').forEach(tab=>tab.addEventListener('click',()=>{
 document.querySelectorAll('.demo-tab').forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false')});
 tab.classList.add('active');tab.setAttribute('aria-selected','true');
 const d=demoData[tab.dataset.demo];document.getElementById('demoTitle').textContent=d.title;
 document.getElementById('demoDesc').textContent=d.desc;const box=document.getElementById('demoImgs');box.innerHTML='';d.imgs.forEach(function(x){const im=document.createElement('img');im.src=x.src;im.width=x.w;im.height=x.h;im.alt=x.alt;im.decoding='async';im.setAttribute('data-zoom','');im.tabIndex=0;im.setAttribute('role','button');box.appendChild(im);});
}));

(function(){
 try{if(localStorage.getItem('vs.session')){document.querySelectorAll('[data-auth-link]').forEach(function(l){l.textContent='Account';l.setAttribute('href','/account');
 var o=document.createElement('a');o.className=l.className;o.href='/';o.textContent='Sign out';o.setAttribute('data-signout','');l.parentNode.insertBefore(o,l.nextSibling);
 o.addEventListener('click',async function(e){e.preventDefault();var raw=null;try{raw=JSON.parse(localStorage.getItem('vs.session')||'null');}catch(x){}
  try{localStorage.removeItem('vs.session');localStorage.removeItem('vs.adm');}catch(x){}
  try{var c=window.VS_CONFIG;if(raw&&c&&c.supabaseUrl&&c.anonKey){await fetch(c.supabaseUrl+'/auth/v1/logout',{method:'POST',headers:{apikey:c.anonKey,Authorization:'Bearer '+raw.access_token}});}}catch(x){}
  location.href='/';});});}}catch(e){}
 var dl=document.querySelector('[data-dl]');
 if(dl){dl.addEventListener('click',function(){var n=document.getElementById('dlStarted');if(n)n.hidden=false;var s=dl.querySelector('span');dl.firstChild.textContent='Starting download… ';if(s)s.textContent='✓';});}
 var p=location.pathname;
 if(navigator.doNotTrack==='1'||/^\/(admin|api)/.test(p))return;
 try{var d=JSON.stringify({path:p.slice(0,200),ref:document.referrer?new URL(document.referrer).hostname:'',w:window.innerWidth});
  if(navigator.sendBeacon){navigator.sendBeacon('/api/track',new Blob([d],{type:'application/json'}));}else{fetch('/api/track',{method:'POST',body:d,keepalive:true,headers:{'Content-Type':'application/json'}});}}catch(e){}
})();

(function(){
 var dl=document.querySelector('[data-dl]'); if(!dl)return;
 fetch('/api/download',{headers:{Accept:'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(d){
  if(!d||!d.url||d.url.indexOf('https://github.com/')!==0)return;
  dl.setAttribute('href',d.url);
  var v=document.querySelector('[data-dl-version]'); if(v&&d.version){v.textContent='Version '+d.version;v.hidden=false;}
 }).catch(function(){});
})();

(function(){
 var n=document.getElementById('refNote'); if(!n)return;
 try{var v=JSON.parse(localStorage.getItem('vs_ref')||'null');
  if(v&&/^[A-Z0-9]{8}$/.test(String(v.code||''))&&Date.now()-(v.ts||0)<14*864e5){var c=n.querySelector('[data-ref-code]');if(c)c.textContent=v.code;n.hidden=false;}
 }catch(e){}
})();

(function(){
 var box=null,img=null,cap=null,closeBtn=null,last=null;
 function build(){
  box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Enlarged screenshot');box.hidden=true;
  box.innerHTML='<button type="button" class="lb-close" aria-label="Close enlarged image">&times;</button><div class="lb-scroll"><img class="lb-img" alt=""></div><p class="lb-cap"></p><p class="lb-hint">Click the image to switch between fit and full size. Press Esc to close.</p>';
  document.body.appendChild(box);
  img=box.querySelector('.lb-img');cap=box.querySelector('.lb-cap');closeBtn=box.querySelector('.lb-close');
  closeBtn.addEventListener('click',close);
  box.addEventListener('click',function(e){if(e.target===box||e.target.classList.contains('lb-scroll'))close();});
  img.addEventListener('click',function(){box.classList.toggle('actual');});
  document.addEventListener('keydown',function(e){
   if(box.hidden)return;
   if(e.key==='Escape'){close();}
   else if(e.key==='Tab'){e.preventDefault();closeBtn.focus();}
  });
 }
 function open(src,alt,from){
  if(!box)build();
  last=from||null;img.src=src;img.alt=alt||'';cap.textContent=alt||'';
  box.classList.remove('actual');box.hidden=false;document.documentElement.classList.add('lb-open');closeBtn.focus();
 }
 function close(){
  if(!box||box.hidden)return;
  box.hidden=true;img.removeAttribute('src');document.documentElement.classList.remove('lb-open');
  if(last&&last.focus)last.focus();
 }
 function trigger(t){
  var el=t.closest&&t.closest('img[data-zoom]');
  if(el){open(el.currentSrc||el.src,el.alt,el);return true;}
  return false;
 }
 document.addEventListener('click',function(e){trigger(e.target);});
 document.addEventListener('keydown',function(e){
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('img[data-zoom]')){e.preventDefault();trigger(e.target);}
 });
})();
