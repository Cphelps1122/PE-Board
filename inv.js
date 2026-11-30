/* Prep Duty equipment inventory: shared by Home and the Equipment page. Saved as peb_inventory; peb_equip (on/off by type) is kept in step for the board. */
window.INV=(function(){
  var TYPES={ball:'Playground balls',bb:'Basketballs',sb:'Soccer balls',vb:'Volleyballs or beach balls',cone:'Cones',spot:'Poly spots',hoop:'Hula hoops',rope:'Jump ropes',long:'Long ropes',beanbag:'Beanbags',scarf:'Scarves',pinnie:'Pinnies',noodle:'Pool noodles',net:'Nets',stick:'Hockey sticks',chute:'Parachutes',disc:'Frisbees or discs'};
  function get(){var d=null;try{d=JSON.parse(localStorage.getItem('peb_inventory')||'null');}catch(e){}
    if(!d||!Array.isArray(d.items)){var eq={},balls=null;try{eq=JSON.parse(localStorage.getItem('peb_equip')||'{}')||{};var pp=JSON.parse(localStorage.getItem('peb_practiceBoardPeriods')||'null');if(pp&&pp.b)balls=+pp.b;}catch(e){}
      d={counted:'',items:Object.keys(TYPES).map(function(k){var on=eq[k]===undefined?!/^(stick|chute|disc)$/.test(k):eq[k]!==false;return{id:k,name:TYPES[k],key:k,have:on?(k==='bb'&&balls?balls:null):0,worn:0,want:null,notes:''};})};}
    d.items=d.items.filter(function(it){return it&&typeof it.name==='string';}).slice(0,200).map(function(it){function n(v){v=v===''||v==null?null:parseInt(v,10);return v==null||isNaN(v)?null:Math.max(0,Math.min(9999,v));}
      return{id:String(it.id||('i'+Math.random().toString(36).slice(2,8))).slice(0,20),name:it.name.slice(0,60),key:TYPES[it.key]?it.key:null,have:n(it.have),worn:n(it.worn)||0,want:n(it.want),notes:String(it.notes||'').slice(0,200)};});
    return d;}
  function usable(it){return it.have==null?null:Math.max(0,it.have-(it.worn||0));}
  function counts(d){var c={},on={};Object.keys(TYPES).forEach(function(k){on[k]=false;});d.items.forEach(function(it){if(!it.key)return;var u=usable(it);if(u==null){on[it.key]=true;if(!(it.key in c))c[it.key]=null;}else{if(u>0)on[it.key]=true;if(c[it.key]!==null)c[it.key]=(c[it.key]||0)+u;}});on.none=true;return{count:c,on:on};}
  function save(d){try{localStorage.setItem('peb_inventory',JSON.stringify(d));localStorage.setItem('peb_equip',JSON.stringify(counts(d).on));}catch(e){}}
  function toOrder(it){if(it.want==null)return 0;return Math.max(0,it.want-(usable(it)||0));}
  return{TYPES:TYPES,get:get,save:save,usable:usable,counts:counts,toOrder:toOrder};
})();
