/* Shared sign-in + cloud sync for Prep Duty pages. Needs firebase app, auth and database compat scripts loaded first. */
window.PEB=(function(){
  var FB={apiKey:"AIzaSyBGSSOSxSeFEngS64Gm4adlu9mwzdvINds",authDomain:"pe-board-12745.firebaseapp.com",databaseURL:"https://pe-board-12745-default-rtdb.firebaseio.com",projectId:"pe-board-12745",appId:"1:88383181416:web:c530c128074c7c7411e1dd"};
  if(!firebase.apps.length)firebase.initializeApp(FB);
  var set=Storage.prototype.setItem,del=Storage.prototype.removeItem,uref=null,timer=null,dirty={},started=false;
  function enc(k){return k.replace(/[.#$\[\]\/]/g,'_');}
  function track(k,v){if(!uref||!/^peb_/.test(k)||k==='peb_room'||k==='peb_uid')return;dirty[enc(k)]=v===null?null:{k:k,v:String(v).slice(0,200000)};clearTimeout(timer);timer=setTimeout(flush,1200);}
  Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===window.localStorage)track(k,v);};
  Storage.prototype.removeItem=function(k){del.call(this,k);if(this===window.localStorage)track(k,null);};
  function flush(){var up=dirty;dirty={};if(uref&&Object.keys(up).length)return uref.child('store').update(up).catch(function(){});return Promise.resolve();}
  window.addEventListener('pagehide',function(){flush();});
  function start(cb){firebase.auth().onAuthStateChanged(function(u){
    if(!u){location.replace('login.html');return;}
    if(started)return;started=true;
    if(localStorage.getItem('peb_uid')!==u.uid){Object.keys(localStorage).forEach(function(k){if(/^peb_/.test(k))del.call(localStorage,k);});set.call(localStorage,'peb_uid',u.uid);}
    uref=firebase.database().ref('users/'+u.uid);
    uref.child('store').once('value').then(function(sn){var d=sn.val()||{};Object.keys(d).forEach(function(e){var x=d[e];if(x&&typeof x.k==='string'&&/^peb_/.test(x.k))set.call(localStorage,x.k,x.v);});},function(){}).then(function(){try{window.PEBELLS&&PEBELLS.check();}catch(e){}cb(u);});
  });}
  function signOut(){return flush().then(function(){return firebase.auth().signOut();}).then(function(){Object.keys(localStorage).forEach(function(k){if(/^peb_/.test(k)&&k!=='peb_room')del.call(localStorage,k);});location.replace('index.html');});}
  return{start:start,signOut:signOut,flush:flush};
})();
