/* Prep Duty bell schedule variants: regular, early release, pep rally, testing, custom */
(function(){
var NAMES={regular:'Regular day',early:'Early release',pep:'Pep rally',testing:'Testing day',custom:'Custom'};
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function hm(t){var p=String(t).split(':');return(+p[0])*60+(+p[1]);}
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function parse(text){var out=[];String(text||'').split(/\r?\n/).forEach(function(line){var re=/(\d{1,2}):(\d{2})\s*([ap]\.?m\.?)?/ig,m,times=[],first=-1;
  while((m=re.exec(line))&&times.length<2){if(first<0)first=m.index;var h=+m[1],mi=+m[2],ap=(m[3]||'').toLowerCase();if(h>23||mi>59)continue;if(ap[0]==='p'&&h<12)h+=12;else if(ap[0]==='a'&&h===12)h=0;else if(!ap&&h>=1&&h<=6)h+=12;times.push((h<10?'0':'')+h+':'+(mi<10?'0':'')+mi);}
  if(times.length<2||hm(times[1])<=hm(times[0]))return;var name=line.slice(0,first).replace(/[,;|\t"]+/g,' ').replace(/[-–:]+\s*$/,'').replace(/\s+/g,' ').trim().slice(0,24);out.push({name:name||('Period '+(out.length+1)),start:times[0],end:times[1]});});
  return out;}
function data(){var b=get('peb_bells',null);if(!b||typeof b!=='object')b={};b.sets=b.sets&&typeof b.sets==='object'?b.sets:{};b.active=NAMES[b.active]?b.active:'regular';return b;}
function curText(){var sv=get('peb_practiceBoardPeriods',{p:[]});return((sv&&sv.p)||[]).filter(function(p){return p.start&&p.end;}).map(function(p){return p.name+' '+p.start+' - '+p.end;}).join('\n');}
/* switch today's schedule; returns number of periods updated */
function apply(v){var b=data(),sv=get('peb_practiceBoardPeriods',null);if(!sv||!sv.p)return 0;
  if(b.active==='regular')b.sets.regular=curText();
  var src=v==='regular'?b.sets.regular:b.sets[v];if(!src){return -1;}
  var times=parse(src),n=0;sv.p.forEach(function(p){var t=times.filter(function(x){return x.name.toLowerCase()===String(p.name).toLowerCase();})[0];if(t){p.start=t.start;p.end=t.end;n++;}});
  put('peb_practiceBoardPeriods',sv);b.active=v;b.date=today();put('peb_bells',b);return n;}
/* a variant only lasts for the day it was picked */
function check(){var b=data();if(b.active!=='regular'&&b.date!==today()){apply('regular');}}
window.PEBELLS={NAMES:NAMES,data:data,apply:apply,check:check,parse:parse,save:function(v,text){var b=data();b.sets[v]=String(text||'').slice(0,2000);put('peb_bells',b);}};
})();
