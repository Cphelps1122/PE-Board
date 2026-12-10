/* Prep Duty bracket engine: single elimination, double elimination, round robin.
   A tournament is {fmt, teams:[names], res:{matchId:{w:name|'tie', s:[a,b]}}}. */
(function(){
var FMT={single:'Single elimination',double:'Double elimination',rr:'Round robin'};

function seedOrder(P){var o=[1];while(o.length<P){var L=o.length*2,n=[];o.forEach(function(x){n.push(x,L+1-x);});o=n;}return o;}
function wbTitle(r,k){var left=k-r;return left===0?'Final':left===1?'Semifinals':left===2?'Quarterfinals':'Round '+r;}

function build(t){
  var teams=t.teams||[],n=teams.length,res=t.res||{},all=[],byId={},sections=[],memo={};
  function add(m){m.num=all.length+1;m.label='Game '+m.num;all.push(m);byId[m.id]=m;return m;}
  function S(seed){return{seed:seed};}
  function W(id){return{m:id,take:'W'};}
  function L(id){return{m:id,take:'L'};}

  if(t.fmt==='rr'){
    var list=teams.slice();if(list.length%2)list.push(null);
    var N=list.length,rot=list.slice(),rounds=[];
    for(var r=0;r<N-1;r++){
      var ms=[],sit=null;
      for(var i=0;i<N/2;i++){
        var a=rot[i],b=rot[N-1-i];
        if(a===null||b===null){sit=a===null?b:a;continue;}
        ms.push(add({id:'R'+(r+1)+'-'+i,rr:true,src:[S(teams.indexOf(a)),S(teams.indexOf(b))]}));
      }
      rounds.push({title:'Round '+(r+1)+(sit?' · sits out: '+sit:''),matches:ms});
      rot=[rot[0]].concat([rot[N-1]],rot.slice(1,N-1));
    }
    sections.push({title:'Games',rounds:rounds});
  } else {
    var k=Math.max(1,Math.ceil(Math.log2(Math.max(2,n)))),P=Math.pow(2,k),ord=seedOrder(P),wb=[];
    for(var r1=1;r1<=k;r1++){
      var row=[],cnt=P/Math.pow(2,r1);
      for(var j=0;j<cnt;j++){
        var src=r1===1?[S(ord[2*j]-1),S(ord[2*j+1]-1)]:[W('W'+(r1-1)+'-'+(2*j)),W('W'+(r1-1)+'-'+(2*j+1))];
        var m=add({id:'W'+r1+'-'+j,src:src});
        if(r1===1)m.hideIf=(function(mm){return function(){var o=outcome(mm);return o.p[0]===null||o.p[1]===null;};})(m);
        row.push(m);
      }
      wb.push({title:wbTitle(r1,k),matches:row});
    }
    if(t.fmt!=='double'){
      sections.push({title:'',rounds:wb});
    } else {
      wb[wb.length-1].title='Winners final';
      sections.push({title:'Winners bracket',rounds:wb});
      var lb=[],lbFinal=null,prev=[];
      if(k>=2){
        var r0=[];for(var j1=0;j1<P/4;j1++)r0.push(add({id:'L1-'+j1,src:[L('W1-'+(2*j1)),L('W1-'+(2*j1+1))]}));
        lb.push({title:'Round 1',matches:r0});prev=r0;var lr=2;
        for(var r2=2;r2<=k;r2++){
          var c=P/Math.pow(2,r2),drop=[];
          for(var j2=0;j2<c;j2++)drop.push(add({id:'LD'+r2+'-'+j2,src:[W(prev[j2].id),L('W'+r2+'-'+(c-1-j2))]}));
          lb.push({title:'Round '+lr++,matches:drop});prev=drop;
          if(r2<k){var con=[];for(var j3=0;j3<c/2;j3++)con.push(add({id:'LC'+r2+'-'+j3,src:[W(drop[2*j3].id),W(drop[2*j3+1].id)]}));lb.push({title:'Round '+lr++,matches:con});prev=con;}
        }
        lb[lb.length-1].title='Losers final';
        lb.forEach(function(rd){rd.matches.forEach(function(mm){mm.hideIf=function(){var o=outcome(mm);return o.p[0]===null||o.p[1]===null;};});});
        sections.push({title:'Losers bracket (one more loss and you are out)',rounds:lb});
        lbFinal=W(prev[0].id);
      } else lbFinal=L('W1-0');
      var gf=add({id:'GF',src:[W('W'+k+'-0'),lbFinal]});
      var rs=add({id:'GF2',reset:true,src:[null,null]});
      rs.hideIf=function(){var o=outcome(gf);return !(o.w!==undefined&&o.w!==null&&o.w===o.p[1]);};
      sections.push({title:'Championship',rounds:[{title:'Grand final',matches:[gf]},{title:'If needed',matches:[rs]}]});
    }
  }

  function part(s){
    if(!s)return undefined;
    if(s.seed!=null)return s.seed>=0&&s.seed<n?teams[s.seed]:null;
    var o=outcome(byId[s.m]);return s.take==='W'?o.w:o.l;
  }
  function srcLabel(s){if(!s||s.seed!=null)return'TBD';var mm=byId[s.m];return(s.take==='W'?'Winner of ':'Loser of ')+mm.label;}
  function outcome(m){
    if(memo[m.id])return memo[m.id];
    var p;
    if(m.reset){var g=outcome(byId.GF);p=(g.w!==undefined&&g.w!==null&&g.w===g.p[1])?[g.p[0],g.p[1]]:[undefined,undefined];}
    else p=[part(m.src[0]),part(m.src[1])];
    var o={p:p,w:undefined,l:undefined,srcLabel:m.reset?['Winners champ','Losers champ']:[srcLabel(m.src[0]),srcLabel(m.src[1])]};
    if(p[0]===null&&p[1]===null){o.w=null;o.l=null;}
    else if(p[0]===null&&typeof p[1]==='string'){o.w=p[1];o.l=null;}
    else if(p[1]===null&&typeof p[0]==='string'){o.w=p[0];o.l=null;}
    else if(typeof p[0]==='string'&&typeof p[1]==='string'){
      var r=res[m.id];
      if(r&&(r.w===p[0]||r.w===p[1])){o.w=r.w;o.l=r.w===p[0]?p[1]:p[0];}
      else if(m.rr&&r&&r.w==='tie'){o.w='tie';o.l='tie';}
    }
    memo[m.id]=o;return o;
  }
  function champion(){
    if(t.fmt==='rr'){if(!all.length)return null;if(all.some(function(m){var o=outcome(m);return o.w===undefined;}))return null;var st=standings(t,api);var beat={};all.forEach(function(m){var o=outcome(m);if(o.w&&o.w!=='tie'&&o.l)beat[o.w+'|'+o.l]=1;});if(st.length>1&&st[0].pts===st[1].pts&&st[0].diff===st[1].diff&&!beat[st[0].n+'|'+st[1].n])return'Tie between '+st.filter(function(x){return x.pts===st[0].pts&&x.diff===st[0].diff;}).map(function(x){return x.n;}).join(' and ');return st[0]?st[0].n:null;}
    if(t.fmt==='double'){var g=outcome(byId.GF);if(g.w===undefined||g.w===null)return null;if(g.w===g.p[0])return g.w;var r2=outcome(byId.GF2);return r2.w||null;}
    var f=outcome(all[all.length-1]);return f.w||null;
  }
  var api={sections:sections,matches:all,outcome:outcome,champion:champion,clear:function(){memo={};}};
  return api;
}

/* drop any saved result that no longer matches who is actually in the game */
function prune(t){
  var g=build(t);
  g.matches.forEach(function(m){
    g.clear();var o=g.outcome(m),r=t.res[m.id];
    if(!r)return;
    if(r.w===undefined){if(!r.s)delete t.res[m.id];return;}
    var ok=(r.w==='tie'&&m.rr)||(typeof o.p[0]==='string'&&typeof o.p[1]==='string'&&(r.w===o.p[0]||r.w===o.p[1]));
    if(!ok)delete t.res[m.id];
  });
}

function standings(t,g){
  var rows={};(t.teams||[]).forEach(function(nm){rows[nm]={n:nm,w:0,l:0,t:0,pts:0,diff:0};});
  g.matches.forEach(function(m){
    var o=g.outcome(m),r=(t.res||{})[m.id];if(o.w===undefined||!o.p[0]||!o.p[1])return;
    var a=rows[o.p[0]],b=rows[o.p[1]];if(!a||!b)return;
    if(o.w==='tie'){a.t++;b.t++;a.pts++;b.pts++;}else{var win=rows[o.w],los=o.w===o.p[0]?b:a;win.w++;win.pts+=2;los.l++;}
    if(r&&r.s&&r.s[0]!=null&&r.s[1]!=null){a.diff+=r.s[0]-r.s[1];b.diff+=r.s[1]-r.s[0];}
  });
  var h2h={};g.matches.forEach(function(m){var o=g.outcome(m);if(o.w&&o.w!=='tie'&&o.l)h2h[o.w+'|'+o.l]=1;});
  return Object.keys(rows).map(function(k){return rows[k];}).sort(function(x,y){return y.pts-x.pts||y.diff-x.diff||(h2h[y.n+'|'+x.n]?1:h2h[x.n+'|'+y.n]?-1:0)||x.n.localeCompare(y.n);});
}

window.BR={FMT:FMT,build:build,prune:prune,standings:standings};
})();
