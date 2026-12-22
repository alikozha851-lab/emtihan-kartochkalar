const $=id=>document.getElementById(id),KEY='emtihan-v1';
let S={s:0,v:'cards',mix:false,known:[]};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const known=new Set(S.known);
const save=()=>{S.known=[...known];try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const cur=()=>DATA[S.s]||DATA[0],press=(b,on)=>b.setAttribute('aria-pressed',on);
const all=()=>cur().groups.flatMap(g=>g.c),nk=a=>a.filter(c=>known.has(c.id)).length;
let queue=[],hist=[],topic='all',replay=null,timer;

const deck=()=>topic==='all'?all():cur().groups[+topic].c;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function start(again){replay=again?new Set():null;hist=[];queue=deck().filter(c=>again||!known.has(c.id));if(S.mix)shuffle(queue);show()}
function progress(){const d=deck(),k=replay?replay.size:nk(d);
  $('count').textContent=replay?`Қайталау: ${k} / ${d.length}`:`Білемін: ${k} / ${d.length}`;$('fill').style.width=100*k/d.length+'%'}
function show(){
  const c=queue[0],el=$('card');progress();$('play').hidden=!c;$('done').hidden=!!c;$('undo').disabled=!hist.length;
  if(!c){const n=deck().length;$('dt').textContent='Бұл тақырыптағы карточкалар бітті';$('dp').textContent=`${n} карточканың бәрін «Білемін» деп белгіледің. Емтихан алдында тағы бір рет қайталап шық.`;return}
  el.classList.add('snap');el.classList.remove('flipped');
  $('no').textContent=c.n?c.n+'-сұрақ':'Негізгі мәлімет';$('q').textContent=c.q;$('q2').textContent=c.q;$('a').innerHTML=c.a;
  sides();void el.offsetWidth;el.classList.remove('snap')}
function sides(){const f=$('card').classList.contains('flipped');document.querySelector('.front').setAttribute('aria-hidden',f);document.querySelector('.back').setAttribute('aria-hidden',!f)}
function flip(){$('card').classList.toggle('flipped');sides()}
function answer(ok){
  if(!queue.length||!$('card').classList.contains('flipped'))return;
  const c=queue[0];hist.push({q:[...queue],id:c.id,was:known.has(c.id),rep:replay&&new Set(replay)});queue.shift();
  if(ok){known.add(c.id);replay?.add(c.id)}else{known.delete(c.id);queue.splice(Math.min(4,queue.length),0,c)}
  save();show()}
function undo(){const h=hist.pop();if(!h)return;queue=h.q;h.was?known.add(h.id):known.delete(h.id);replay=h.rep;save();show()}

function list(){
  const f=$('find').value.trim().toLowerCase(),left=$('left').ariaPressed==='true',hide=$('hide').ariaPressed==='true';let h='';
  for(const g of cur().groups){
    const cs=g.c.filter(c=>(!left||!known.has(c.id))&&(!f||(c.q+' '+c.a.replace(/<[^>]*>/g,'')).toLowerCase().includes(f)));
    if(cs.length)h+=`<h2>${g.t}</h2>`+cs.map(c=>`<div class="it${known.has(c.id)?' on':''}"><input type="checkbox" id="k${c.id}" data-id="${c.id}"${known.has(c.id)?' checked':''}><label for="k${c.id}">${c.n?c.n+'. ':''}${c.q}</label>${hide?'<button class="show">Жауабын көрсет</button>':''}<div class="ans"${hide?' hidden':''}>${c.a}</div></div>`).join('')}
  $('items').innerHTML=h||`<p class="none">${f?'Мұндай сөз табылмады. Қысқарақ жазып көр.':'Бәрі белгіленген. «Тек қалғаны» батырмасын өшірсең, толық тізім шығады.'}</p>`;lprog()}
function lprog(){const a=all(),k=nk(a);$('lcount').textContent=`Білемін: ${k} / ${a.length}`;$('lfill').style.width=100*k/a.length+'%'}

const mask=s=>s.replace(/<[^>]*>|&\w+;|[\p{L}]+/gu,m=>/^[<&]/.test(m)?m:m[0]+'\u2009'+'.'.repeat(Math.min(m.length-1,6)));
// Таңдалған нұсқалар: пән → [басталуы, анықтамасы, ортасы, мысалы, аяқталуы]
const picks=()=>{S.pick??={};return S.pick[cur().k]??=[0,0,0,0,0]};
const say=(x,b)=>b?`<button class="say" data-x="${encodeURIComponent(x)}">${mask(x)}</button>`:`<div class="say">${x}</div>`;
function uni(){
  const pk=picks(),same=[0,2,3,4].every(i=>pk[i]===pk[0])?pk[0]:-1;let vi=0;
  const b=$('blur').ariaPressed==='true';let h='',ul=false;$('text').classList.toggle('blur',b);
  for(const [t,x] of cur().uni){
    if(ul&&t!=='l'){h+='</ul>';ul=false}
    if(t==='h')h+=`<h2>${x}</h2>`;else if(t==='q')h+=`<p class="note">${x}</p>`;else if(t==='p')h+=`<p>${x}</p>`;
    else if(t==='s')h+=say(x,b);
    else if(t==='v'){
      if(!vi)h+=`<div class="sets"><p id="setl">Дайын жауап</p><div role="group" aria-labelledby="setl">${[0,1,2,3,4].map(i=>`<button data-set="${i}" aria-pressed="${i===same}">${i+1}</button>`).join('')}</div></div>`;
      const j=vi++,[ti,no,vs]=x;h+=`<h2>${ti}</h2><p class="note">${no}</p><div class="vars" role="group" aria-label="${ti}">${vs.map((v,i)=>`<button data-j="${j}" data-i="${i}" aria-pressed="${i===pk[j]}">${i+1}. ${v[0]}</button>`).join('')}</div>`+vs[pk[j]][1].map(p=>say(p,b)).join('')}
    else if(t==='l'){if(!ul){h+='<ul>';ul=true}h+=`<li>${x}</li>`}
    else h+='<div class="tw"><table>'+x.map((r,i)=>'<tr>'+r.map(c=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')+'</tr>').join('')+'</table></div>'}
  $('text').innerHTML=h+(ul?'</ul>':'')}

function view(){
  document.body.dataset.s=cur().k;
  document.querySelectorAll('#subj button').forEach((b,i)=>press(b,i===S.s));
  document.querySelectorAll('#tabs button').forEach(b=>press(b,b.dataset.v===S.v));
  for(const v of ['cards','list','uni'])$(v).hidden=v!==S.v;
  if(S.v==='cards')start();else if(S.v==='list')list();else uni();save()}
function topics(){topic='all';$('topic').innerHTML='<option value="all">Барлық тақырып</option>'+cur().groups.map((g,i)=>`<option value="${i}">${g.t} (${g.c.length})</option>`).join('')}

$('subj').innerHTML=DATA.map((d,i)=>`<button data-i="${i}">${d.name}</button>`).join('');
$('subj').onclick=e=>{const b=e.target.closest('button');if(b){S.s=+b.dataset.i;$('find').value='';topics();view()}};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){S.v=b.dataset.v;view()}};
$('topic').onchange=e=>{topic=e.target.value;start()};
$('mix').onclick=()=>{S.mix=!S.mix;press($('mix'),S.mix);save();start()};press($('mix'),S.mix);
$('card').onclick=()=>{if(!moved)flip()};$('flip').onclick=flip;$('good').onclick=()=>answer(true);$('bad').onclick=()=>answer(false);$('undo').onclick=undo;$('again').onclick=()=>start(true);
$('find').oninput=list;
for(const [id,fn] of [['hide',list],['left',list],['blur',uni]])$(id).onclick=()=>{press($(id),$(id).ariaPressed!=='true');fn()};
$('items').onclick=e=>{if(e.target.matches('.show')){e.target.nextElementSibling.hidden=false;e.target.remove()}};
$('items').onchange=e=>{const id=e.target.dataset.id;if(!id)return;e.target.checked?known.add(id):known.delete(id);e.target.closest('.it').classList.toggle('on',e.target.checked);save();lprog()};
$('reset').onclick=()=>{if(confirm(`«${cur().name}» пәнінің барлық белгісі өшеді. Өшіреміз бе?`)){all().forEach(c=>known.delete(c.id));save();list()}};
$('text').addEventListener('click',e=>{const b=e.target.closest('.vars button,.sets button');if(!b)return;
  const pk=picks(),set=b.dataset.set;if(set!==undefined)[0,2,3,4].forEach(i=>pk[i]=+set);else pk[b.dataset.j]=+b.dataset.i;
  save();uni();$('text').querySelector(set!==undefined?`[data-set="${set}"]`:`[data-j="${b.dataset.j}"][data-i="${b.dataset.i}"]`).focus({preventScroll:true})});
$('text').onclick=e=>{const b=e.target.closest('button.say');if(b){const x=decodeURIComponent(b.dataset.x);b.dataset.o=b.dataset.o?'':'1';b.innerHTML=b.dataset.o?x:mask(x)}};
addEventListener('keydown',e=>{
  if(S.v!=='cards'||!queue.length||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,input'))return;
  if(e.key===' '&&(e.target===document.body||e.target===$('card'))){e.preventDefault();if(!e.repeat)flip()}
  else if(e.key==='ArrowRight')answer(true);else if(e.key==='ArrowLeft')answer(false)});
// Телефонда: аударылған карточканы оңға сырғыту – білемін, солға – білмеймін
let x0=null,y0=0,moved=false;
$('card').addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;moved=false},{passive:true});
$('card').addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
  if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)&&$('card').classList.contains('flipped')){moved=true;clearTimeout(timer);timer=setTimeout(()=>moved=false,400);answer(dx>0)}});
topics();view();
