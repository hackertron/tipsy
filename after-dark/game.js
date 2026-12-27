const $=i=>document.getElementById(i),C=window.CARDS,D=window.DICE;
const S={p:[],m:'party',l:'both',scr:'setup',ph:'ready',at:-1,q:0,n:0,card:null,used:{},sec:0};
let V=null,timer=0;
const read=k=>{try{return JSON.parse(localStorage[k]||'{}')}catch(e){return{}}};
{const o=read('tipsy-after-dark'),old=read('tipsy'),p=Array.isArray(o.p)?o.p:Array.isArray(old.p)?old.p:[];
 S.p=p.slice(0,10).map(n=>({n:String(n).slice(0,12),s:0,d:0}));S.l=o.l||old.l||'both';S.m=o.m==='couple'?'couple':'party'}
const save=()=>{try{localStorage['tipsy-after-dark']=JSON.stringify({p:S.p.map(x=>x.n),l:S.l,m:S.m})}catch(e){}};
const bi=(el,a)=>el.replaceChildren(...['en','zh'].map((c,i)=>{const s=document.createElement('span');s.className=c;s.textContent=a[i];return s}));
const btn=(a,f,cls)=>{const b=document.createElement('button');bi(b,a);b.className=cls||'';b.onclick=f;$('acts').append(b);return b};
const rnd=n=>Math.floor(Math.random()*n),fill=s=>s.split('{q}').join(S.p[S.q].n);
const seat=()=>V?.setPlayers(S.p.map(x=>x.n));
function draw(k){
  const deck=C[S.m][k],id=S.m+k;let u=S.used[id]||[];if(u.length>=deck.length)u=u.slice(-1);
  const pool=deck.map((_,i)=>i).filter(i=>!u.includes(i)),i=pool[rnd(pool.length)];S.used[id]=[...u,i];
  do S.q=rnd(S.p.length);while(S.q===S.at);
  S.card=[k,...deck[i]];S.ph='card';show();
}
async function spin(){
  if(S.ph!=='ready')return;S.ph='spin';show();V?.clear();
  const i=rnd(S.p.length);if(V)await V.spin(i);if(S.scr!=='play')return;
  S.at=i;S.ph='choose';show();
}
async function roll(){
  S.ph='roll';show();const a=rnd(6),b=rnd(6),sec=[10,20,30][rnd(3)];
  if(V)await V.roll(a,b);if(S.scr!=='play')return;
  const A=D.a[a],B=D.b[b],ch=b===5;S.q=S.p.length===2?1-S.at:-1;const who=S.q<0?['someone who says yes','一位愿意的人']:[S.p[S.q].n,S.p[S.q].n];
  S.card=['x',2,`${A[0]} ${ch?'wherever '+(S.q<0?'they choose':who[0]+' chooses')+(S.q<0?', with someone who says yes':''):S.q<0?'the '+B[0]+' of '+who[0]:who[0]+"'s "+B[0]}. ${sec} seconds.`,`${ch?'部位由'+(S.q<0?'愿意的人':who[1])+'选，':'对'+who[1]+'的'+B[1]+'：'}${A[1]}${sec}秒。`];
  S.sec=sec;S.ph='card';show();
}
function next(){
  clearInterval(timer);V?.clear();S.n++;S.card=null;S.ph='ready';
  if(S.n%12===0){S.card=['w',0,"Water round. Everyone finishes a glass.","喝水时间，每人喝完一杯水。"];S.ph='card'}
  else if(S.n%6===0){draw('e');return}
  show();
}
function show(){
  document.body.dataset.l=S.l;
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===S.l));
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.m));
  for(const s of['setup','play','over'])$(s).hidden=S.scr!==s;$('end').hidden=S.scr!=='play';
  if(S.scr==='setup')$('names').replaceChildren(...S.p.map((x,i)=>{const b=document.createElement('button');b.textContent=x.n+'  ×';b.setAttribute('aria-label','Remove 移除 '+x.n);b.onclick=()=>{S.p.splice(i,1);save();seat();show()};return b}));
  if(S.scr==='play'){
    const c=S.card,k=c&&c[0],me=S.p[S.at],ph=S.ph;$('acts').replaceChildren();$('acts').className='two';$('swap').hidden=ph!=='card'||k==='w';$('cost').replaceChildren();
    const say=a=>{$('ten').textContent=a[0];$('tzh').textContent=a[1]};
    if(ph==='ready'||ph==='spin'){bi($('who'),['Who is it going to be?','会是谁呢？']);say(ph==='spin'?['Round and round…','转啊转……']:['Spin the bottle.','转动酒瓶。']);$('acts').className='';const b=btn(['Spin','转'],spin,'main');b.style.width='100%';b.disabled=ph==='spin'}
    else{
      if(k==='e'||k==='w')bi($('who'),['Everyone','全员']);else $('who').textContent=me.n;
      if(ph==='choose'){say(['Pick your poison.','选一个吧。']);$('acts').className='three';btn(['Truth','真心话'],()=>draw('t'),'main');btn(['Dare','大冒险'],()=>draw('d'),'main');btn(['Dice','骰子'],roll,'main')}
      if(ph==='roll')say(['Rolling…','掷骰子……']);
      if(ph==='card'){say([fill2(c[2]),fill2(c[3])]);const s=c[1];
        if(k==='e'||k==='w'){if(k==='e')bi($('cost'),['Drinkers take '+s+' sips','要喝的人喝'+s+'口']);$('acts').className='';btn(['Next','下一轮'],next,'main').style.width='100%'}
        else{bi($('cost'),['A no from anyone else means a free swap','对方拒绝就免费换一个']);if(k==='t')$('cost').replaceChildren();
          btn(['Pass, sip '+s,'认怂，喝'+s+'口'],()=>{me.s+=s;next()});btn(['Done','完成'],()=>{me.d++;next()},'main');
          if(k==='x'){const b=btn(['Start '+S.sec+'s','开始'+S.sec+'秒'],()=>{let n=S.sec;clearInterval(timer);const f=()=>{b.textContent=n>0?n:'♥';if(n--<=0)clearInterval(timer)};f();timer=setInterval(f,1000)});b.style.gridColumn='1/-1'}}}
    }}
  if(S.scr==='over')$('tally').replaceChildren(...[...S.p].sort((a,b)=>b.d-a.d).map(x=>{const d=document.createElement('div'),n=document.createElement('span'),t=document.createElement('span');n.textContent=x.n;bi(t,[x.d+' done, '+x.s+' sipped','完成'+x.d+'次，喝'+x.s+'口']);d.append(n,t);return d}));
}
const fill2=s=>S.q>=0?fill(s):s;
const msg=a=>bi($('msg'),a);
const addName=()=>{const n=$('nm').value.trim();if(!n)return;if(S.p.length>=10)return msg(['10 players is the limit.','最多10人。']);S.p.push({n,s:0,d:0});$('nm').value='';msg(['','']);save();seat();show()};
$('add').onsubmit=e=>{e.preventDefault();addName();$('nm').focus()};
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{S.l=b.dataset.lang;save();document.body.dataset.l=S.l;document.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.m=b.dataset.m;save();show()});
$('go').onclick=()=>{addName();
  if(S.p.length<2)return msg(['Add at least two players.','至少添加两名玩家。']);
  if(S.m==='couple'&&S.p.length!==2)return msg(['The couple deck is for exactly two players.','情侣牌组只限两人。']);
  if(!$('age').checked)return msg(['Tick the box first.','请先勾选确认。']);
  msg(['','']);S.p.forEach(x=>{x.s=0;x.d=0});Object.assign(S,{scr:'play',ph:'ready',at:-1,n:0,card:null,used:{}});seat();V?.clear();show();scrollTo(0,0)};
$('swap').onclick=()=>{clearInterval(timer);if(S.card[0]==='x')roll();else draw(S.card[0])};
$('end').onclick=()=>{clearInterval(timer);S.scr='over';V?.clear();show()};
$('again').onclick=()=>{S.scr='setup';show()};
show();
// The game still works as plain cards if 3D is unavailable.
try{const m=await import('./scene.js');try{await document.fonts.load('600 40px Outfit')}catch(e){}V=m.makeScene($('view'),D);seat()}catch(e){console.warn('3D unavailable',e);V=null;document.body.classList.add('flat')}
