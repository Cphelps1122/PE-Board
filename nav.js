/* Collapsible side menu for Prep Duty pages away from Home. */
(function(){
  var css=document.createElement('style');
  css.textContent='#pebtab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:30;width:30px;height:72px;border:1px solid #0211D9;border-left:0;border-radius:0 10px 10px 0;background:#0211D9;color:#fff;font:700 20px Arial,sans-serif;cursor:pointer;padding:0;opacity:.75}'+
  '#pebtab:hover,#pebtab:focus-visible{opacity:1;outline:3px solid #E2081E}'+
  '#pebshade{position:fixed;inset:0;z-index:31;background:rgba(0,0,0,.55)}'+
  '#pebnav{position:fixed;left:0;top:0;bottom:0;z-index:32;width:min(280px,85vw);background:#ffffff;border-right:1px solid #D6DBE8;box-shadow:4px 0 24px rgba(11,16,32,.15);display:flex;flex-direction:column;gap:4px;padding:max(16px,env(safe-area-inset-top)) 12px 16px;overflow:auto;transform:translateX(-102%);transition:transform .2s ease}'+
  '#pebnav.open{transform:none}#pebshade[hidden]{display:none}'+
  '#pebnav .nb{font:700 22px "IBM Plex Sans",Arial,sans-serif;color:#0B1020;padding:4px 8px 12px;display:flex;justify-content:space-between;align-items:center}#pebnav .nb span{color:#E2081E}'+
  '#pebnav a,#pebnav button.it{display:flex;align-items:center;min-height:48px;padding:0 12px;border-radius:8px;color:#0B1020;text-decoration:none;font:600 17px Barlow,Arial,sans-serif;background:none;border:0;text-align:left;cursor:pointer;width:100%}'+
  '#pebnav a:hover,#pebnav button.it:hover{background:#F3F5FB}#pebnav a:focus-visible,#pebnav button:focus-visible{outline:3px solid #E2081E}'+
  '#pebnav a[aria-current]{background:#0211D9;color:#fff;font-weight:700}#pebnav hr{border:0;border-top:1px solid #D6DBE8;margin:8px 0;width:100%}'+
  '#pebnav .x{background:#F3F5FB;border:1px solid #D6DBE8;color:#0B1020;border-radius:8px;min-height:40px;min-width:40px;font:700 18px Arial;cursor:pointer}'+
  'body.sub #pebtab{display:none}@media (prefers-reduced-motion:reduce){#pebnav{transition:none}}';
  document.head.appendChild(css);
  var onApp=/app\.html$/.test(location.pathname)||/app\.html/.test(location.href.split('#')[0]);
  var items=[['home.html','Home'],['calendar.html','Lesson calendar'],['app.html#lesson','Lesson builder','lesson'],['app.html#bball','Basketball board','bball'],['app.html#circuit','Stations and circuits','circuit'],['roster.html','Roster and seating'],['tournament.html','Tournaments'],['app.html#sub','Sub mode','sub'],['app.html#remote','Phone remote','remote'],['fitness.html','Fitness tests'],['equipment.html','Equipment'],['home.html#edit','Profile and settings']];
  try{var _pf=JSON.parse(localStorage.getItem('peb_profile')||'{}');if(_pf.subjects&&_pf.subjects.indexOf('pe')<0)items=items.filter(function(x){return['app.html#bball','fitness.html','equipment.html','app.html#sub'].indexOf(x[0])<0;}).map(function(x){return x[0]==='app.html#circuit'?['app.html#circuit','Stations',x[2]]:x;});}catch(e){}
  var tab=document.createElement('button');tab.id='pebtab';tab.type='button';tab.textContent='☰';tab.setAttribute('aria-label','Open menu');tab.setAttribute('aria-expanded','false');tab.setAttribute('aria-controls','pebnav');
  var shade=document.createElement('div');shade.id='pebshade';shade.hidden=true;
  var nav=document.createElement('nav');nav.id='pebnav';nav.setAttribute('aria-label','Main menu');nav.inert=true;
  var head=document.createElement('div');head.className='nb';head.innerHTML='<div style="display:flex;align-items:center;gap:8px;text-transform:none;font-family:IBM Plex Sans,Arial,sans-serif;letter-spacing:-.01em"><svg width="26" height="26" viewBox="0 0 48 48" aria-hidden="true" style="flex:none"><path d="M15 6H8v36h7M33 6h7v36h-7" stroke="#0211D9" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M16 25l6 6 11-13" stroke="#E2081E" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="color:#0211D9">Prep</span><span style="color:#E2081E;margin-left:-8px">Duty</span></div>';var x=document.createElement('button');x.className='x';x.type='button';x.textContent='×';x.setAttribute('aria-label','Close menu');head.appendChild(x);nav.appendChild(head);
  function current(it){if(!it[2])return location.pathname.split('/').pop()===it[0];if(!onApp)return false;var h=location.hash.slice(1)||'bball';var d=document.body;if(it[2]==='lesson'){var lp=document.getElementById('lpage');return lp&&!lp.hidden&&!d.classList.contains('sub');}if(it[2]==='sub')return d.classList.contains('sub');if(it[2]==='circuit'){var c=document.getElementById('circuit');return c&&!c.hidden;}if(it[2]==='bball'){var a=document.getElementById('circuit'),b=document.getElementById('lpage');return a&&a.hidden&&b&&b.hidden;}return false;}
  var links=items.map(function(it,i){if(i===7||i===9){var hr=document.createElement('hr');nav.appendChild(hr);}var a=document.createElement('a');a.href=it[0];a.textContent=it[1];
    a.addEventListener('click',function(e){if(onApp&&it[2]&&window.PEBNAV){e.preventDefault();close();try{history.replaceState(null,'','#'+it[2]);}catch(err){}window.PEBNAV.go(it[2]);}else if(window.PEB)window.PEB.flush();});nav.appendChild(a);return{a:a,it:it};});
  var hr2=document.createElement('hr');nav.appendChild(hr2);var so=document.createElement('button');so.className='it';so.type='button';so.textContent='Sign out';so.addEventListener('click',function(){if(window.PEB)window.PEB.signOut();});nav.appendChild(so);
  function mark(){links.forEach(function(l){if(current(l.it))l.a.setAttribute('aria-current','page');else l.a.removeAttribute('aria-current');});}
  function open(){mark();nav.classList.add('open');nav.inert=false;shade.hidden=false;tab.setAttribute('aria-expanded','true');var f=nav.querySelector('[aria-current]')||links[0].a;f.focus();}
  function close(){nav.classList.remove('open');nav.inert=true;shade.hidden=true;tab.setAttribute('aria-expanded','false');tab.focus();}
  tab.addEventListener('click',open);x.addEventListener('click',close);shade.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){e.stopPropagation();close();}},true);
  document.body.appendChild(tab);document.body.appendChild(shade);document.body.appendChild(nav);
})();
