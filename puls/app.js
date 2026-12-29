{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),NAT=window.Android,PC=!!NAT?.pc;
const DEF={shape:'mask',bg:'beast',pal:'ghost',own:'#ff5500',center:'text',text:'VL',icon:'skull',font:0,crown:true,anim:'shards',fx:['smoke','sparks','plus','frames','spec','timer','glint','shake','zoom','vig'],title:'',artist:'',tpos:'top',power:1,size:1,speed:1,smooth:.45,glow:1,dim:.45,fmt:'9:16',mat:'facet',det:0,v:4,lyr:'off',deco:'winter',lf:-1,lsize:1,ly:.5,hit:'off',hitC:'many',hitN:2,hitP:1,hitT:''};
const PRE=[['Звір',{}],
['Кров',{pal:'blood',fx:['smoke','sparks','plus','spec','glint','shake','zoom','vig','rgb']}],
['Неон-ніч',{shape:'rays',bg:'grid',pal:'neon',crown:false,fx:['sparks','glint','zoom','scan','rgb'],anim:'pulse'}],
['Північ',{shape:'string',bg:'aurora',pal:'mint',crown:false,fx:['snow','glint','zoom','vig'],anim:'pulse'}],
['Галактика',{shape:'sphere',bg:'space',pal:'violet',crown:false,fx:['sparks','plus','zoom','shock'],anim:'spin'}],
['Лава',{shape:'mask',bg:'fire',pal:'lava',fx:['sparks','shake','zoom','glint','flash'],anim:'jelly'}],
['Сакура',{shape:'flower',bg:'moon',pal:'sakura',crown:false,fx:['petals','glint','zoom','vig'],anim:'still'}],
['Місто',{shape:'bars',bg:'city',pal:'sunset',crown:false,fx:['rain','glint','zoom','vig'],anim:'pulse'}],
['Платівка',{shape:'vinyl',bg:'aura',pal:'gold',crown:false,fx:['notes','grain','zoom','vig'],anim:'spin'}],
['Код',{shape:'hexa',bg:'code',pal:'toxic',crown:false,fx:['glitch','scan','zoom','vig'],anim:'shards'}],
['Глибина',{shape:'plasma',bg:'deep',pal:'sea',crown:false,fx:['sparks','glint','zoom'],anim:'jelly'}],
['Ангел',{shape:'wings',bg:'nebula',pal:'ice',fx:['sparks','plus','glint','beams','zoom'],anim:'pulse'}],
['Стрибок',{shape:'orbit',bg:'warp',pal:'candy',crown:false,fx:['shock','zoom','shake','rgb'],anim:'flip'}],
['Серце',{shape:'heart',bg:'prism',pal:'candy',center:'none',fx:['petals','sparks','zoom','flash'],anim:'pulse'}],
['Гроза',{shape:'star',bg:'forest',pal:'violet',crown:false,fx:['bolts','rain','flash','shake','vig'],anim:'shards'}],
['Тунель',{shape:'pearls',bg:'tunnel',pal:'rainbow',crown:false,fx:['zoom','shock','glint'],anim:'pulse'}],
['Рельєф',{shape:'wave',bg:'topo',pal:'ghost',crown:false,fx:['grain','zoom','cine'],anim:'still'}],
['Синьо-жовте',{shape:'twin',bg:'nebula',pal:'ua',crown:false,fx:['beams','sparks','glint','zoom','frames'],anim:'pulse'}],
['Клуб',{shape:'threads',bg:'black',pal:'neon',crown:false,center:'none',fx:['beams','smoke','flash','zoom','mirror'],anim:'pulse'}],
['Вихор',{shape:'spiral',bg:'warp',pal:'sunset',crown:false,fx:['smoke','sparks','zoom','glint'],anim:'spin'}]];
const add=(n,g,shape,bg,pal,fx,anim,mat,o)=>PRE.push([n,{shape,bg,pal,fx:fx.split(' '),anim,mat,crown:false,...o},g]);
add('Вовк','dark','mask','wolf','ice','smoke sparks plus glint shake zoom vig embers','shards','facet');
add('Череп','dark','corona','skullbg','lava','embers smoke shake zoom vig lens','shiver','chrome');
add('Очі','dark','tentacles','eyes','plum','smoke zoom shake vig','breathe','facet');
add('Замок','dark','string','castle','violet','smoke fly glint zoom vig','swing','engrave');
add('Шторм','nature','arc','storm','steel','rain shake zoom vig','shiver','chrome');
add('Чорна діра','space','corona','hole','sunset','sparks lens zoom comets','breathe','fire');
add('Храм','calm','leds','temple','gold','lens embers zoom vig','flip','chrome',{crown:true});
add('Печера','nature','crystal','cave','cyber','glint lens zoom sparks','shards','facet');
add('Фудзі','calm','flower','fuji','blood','petals zoom grain','still','flat');
add('Пустеля','nature','rays','desert','copper','sparks leak zoom vig','pulse','engrave');
add('Мікросхема','neon','hud','circuit','cyber','glitch scan glint zoom rgb','shards','outline');
add('Тріщини','dark','mask','marble','gold','embers glint zoom vig lens shake','shards','chrome',{crown:true});
add('Комікс','club','star','comic','candy','zoom shake confetti','jelly','flat');
add('Боке','calm','butterfly','bokeh','dawn','fly hearts zoom leak','breathe','fire',{center:'none'});
add('ДНК','neon','dna','bokeh','mint','sparks glint zoom lens','spin','outline');
add('Куб','neon','cube','warp','neon','scan rgb zoom sparks lens','swing','chrome');
add('Рамка','club','frame','aura','rainbow','zoom prog shock','pulse','flat');
add('Калейдоскоп','club','tentacles','prism','candy','kaleido zoom glint','spin','fire');
add('Зорепад','space','butterfly','aurora','frost','comets snow glint zoom','breathe','facet',{center:'none'});
add('Сонце','nature','corona','desert','sunset','embers lens leak zoom','pulse','fire');
add('Кіберпанк','neon','leds','city','cyber','rain glitch rgb scan zoom prog','shiver','outline');
add('Шлейф','club','arc','black','toxic','echo zoom flash','jelly','outline');
add('Піксель','club','bars','grid','sunset','pixel zoom','pulse','flat',{font:8});
add('Ніжність','calm','wings','bokeh','sakura','hearts petals fly zoom','breathe','flat',{center:'icon',icon:'heart'});
['dark','dark','neon','nature','space','dark','calm','nature','calm','neon','nature','space','space','calm','dark','neon','calm','space','club','space'].forEach((g,i)=>PRE[i][2]=g);
const W=(n,lyr,bg,alt,pal,fx,o)=>PRE.push([n,{shape:'none',center:'none',crown:false,lyr,bg,alt,pal,fx:fx.split(' '),...o},'words']);
W('Переписка','chat','photo','winter','chat','snow drift vig',{deco:'winter'});
W('Закоханий чат','chat','photo','bokeh','sakura','hearts drift vig fly',{deco:'hearts'});
W('Нічний чат','chat','photo','moon','violet','sparks drift vig comets',{deco:'night'});
W('Весняний чат','chat','photo','fuji','candy','petals drift',{deco:'flowers'});
W('Солодкий чат','chat','photo','bokeh','plum','drift confetti',{deco:'sweet'});
W('Страшний чат','chat','photo','castle','toxic','smoke drift vig',{deco:'spooky'});
W('Запітніле скло','fog','photo','winter','xmas','drift');
W('Вивіска','neon','photo','city','neon','rain drift vig grain');
W('Вирізки','notes','photo','comic','cyber','grain zoom vig');
W('Сузір’я слів','stars','space','space','ice','comets sparks drift');
W('Ліхтарики','lantern','photo','forest','lava','embers drift vig');
W('Сповіщення','notif','photo','aura','violet','drift');
W('Табло','flap','photo','city','gold','grain vig drift');
W('Бульбашки','soap','photo','deep','sea','fly drift');
W('Слова по колу','ring','photo','nebula','dawn','sparks zoom shake glint',{shape:'mask',center:'icon',icon:'heart'});
W('Велике слово','big','photo','prism','xmas','zoom shake grain');
W('Караоке','sub','photo','grid','cyber','zoom sparks',{shape:'bars'});
W('Зимова казка','lantern','winter','winter','xmas','snow garland fly drift');
const X=(n,g,shape,bg,pal,fx,anim,mat,o)=>PRE.push([n,{shape,bg,pal,fx:fx.split(' '),anim,mat,crown:false,...o},g]);
X('Токіо','neon','towers','tokyo','neon','rain rgb glint zoom','shards','outline');
X('Лофі','calm','wave','lofi','dawn','dust zoom vig','breathe','flat',{center:'icon',icon:'phones'});
X('Над хмарами','calm','ribbon','clouds','dawn','dust leaves zoom','swing','fire');
X('Острів','nature','flower','island','sakura','petals dust zoom','still','flat',{size:.8});
X('Вулкан','nature','corona','volcano','lava','embers shake zoom vig','shiver','chrome',{size:.75});
X('Маяк','nature','string','lighthouse','ice','sparks zoom vig','breathe','facet',{size:.85});
X('Соняшники','calm','pearls','field','gold','leaves dust zoom','swing','fire',{size:.85});
X('Чужа планета','space','orbit','giant','sunset','comets dust zoom lens','spin','chrome',{size:.85});
X('Самоцвіт','dark','gem','cave','violet','glint dust lens zoom','still','facet',{center:'none'});
X('Гори звуку','neon','terrain','giant','neon','zoom dust glint','shards','outline',{size:.8});
X('Колонка','club','speaker','tokyo','xmas','beams zoom shake smoke','pulse','chrome');
X('Піаніно','calm','piano','moon','ice','notes dust zoom vig','breathe','chrome',{size:.8});
X('Троянда','calm','rose','bokeh','wine','petals dust zoom vig','still','flat',{center:'none'});
X('Феєрверк','club','leds','city','gold','firework zoom glint','pulse','chrome',{size:.8});
X('Бенгальські','dark','mask','winter','xmas','sparkler snow garland zoom glint','shards','chrome');
X('Стара плівка','dark','vinyl','lofi','copper','film grain vig zoom','spin','engrave');
W('Полароїди','polaroid','photo','field','dawn','dust drift');
W('Кінотеатр','marquee','photo','tokyo','blood','drift dust vig');
W('Машинка','typer','photo','lofi','copper','dust drift vig');
W('Графіті','spray','photo','tokyo','lime','drift grain vig');
W('Комікс зі словами','comix','photo','comic','candy','drift');
W('Феєрверк слів','stars','city','city','gold','firework drift');
const Q=(n,hit,hitC,font,fx,o)=>PRE.push([n,{shape:'none',center:'none',crown:false,bg:'black',hit,hitC,font,fx:fx?fx.split(' '):[],...o},'hit']);
Q('Пазурі','claw','many',4,'');Q('Кривавий слід','claw','red',4,'grain');Q('Гроза','bolt','pal',1,'rgb',{pal:'neon'});Q('Розлом','crack','pal',0,'grain',{pal:'lava'});Q('Фарба','splash','many',2,'');Q('Погляд','eyes','red',5,'grain vig');Q('Вибух','burst','many',0,'shock');Q('Леза','slash','mono',0,'grain');Q('Кільця','ring','pal',1,'',{pal:'cyber'});Q('Хаос','mix','many',3,'grain');Q('Чорно-біле','claw','mono',4,'film');Q('Лише слова','none','many',2,'');
const GRP={all:'Усі',hit:'Мигання',words:'Зі словами',dark:'Темні',neon:'Неон',space:'Космос',nature:'Природа',calm:'Ніжні',club:'Клуб',mine:'Мої'};let grp='all';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let S=get('pulse',{});if(S.v!==4)S.det=0;S={...DEF,...S,v:4},mine=get('pulse-mine',[]);S.fx=S.fx.filter(k=>FX[k]);S.pid=S.cid=0;
let sv;const keep=()=>{clearTimeout(sv);sv=setTimeout(()=>{const{photo,cphoto,pid,cid,...o}=S;put('pulse',o)},300)};
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)};

/* ---------- звук ---------- */
let cut={a:0,b:1,fi:true,fo:true};const ft=s=>{const x=Math.round(s*10)/10;return Math.floor(x/60)+':'+(x%60).toFixed(1).padStart(4,'0').replace('.',',')};
let AC,ear,node,on=false,pos=0,t0=0,demo=true,name='',job=0,idle=true;
const now=()=>on?Math.max(pos,Math.min(cut.b,pos+AC.currentTime-t0)):pos,keepIn=()=>{const t=now(),w=on;stop();pos=t<cut.a||t>=cut.b-.05?cut.a:t;if(w)play()},heard=()=>Math.max(0,now()-(on?(AC.outputLatency||0):0));
const I=['<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>','<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'];
const icon=()=>{$('play').innerHTML=I[+on];$('play').setAttribute('aria-label',on?'Пауза':'Грати')};
let lock;
function play(){if(!ear||on)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}AC||=new(window.AudioContext||webkitAudioContext)();AC.resume();idle=false;if(pos>=cut.b-.1||pos<cut.a)pos=cut.a;node=AC.createBufferSource();node.buffer=ear.buf;const G=AC.createGain();node.connect(G);G.connect(AC.destination);const n=node;n.onended=()=>{if(node===n&&on){on=false;pos=cut.a;node=null;icon();if(tab==='cut')play()}};t0=AC.currentTime+.03;{const T=u=>t0+Math.max(0,u-pos);if(cut.fi&&cut.a>.05&&pos<cut.a+.6){G.gain.setValueAtTime(Math.max(0,(pos-cut.a)/.6),t0);G.gain.linearRampToValueAtTime(1,T(cut.a+.6))}if(cut.fo&&cut.b<ear.dur-.05&&pos<cut.b-1.2){G.gain.setValueAtTime(1,T(cut.b-1.2));G.gain.linearRampToValueAtTime(0,T(cut.b))}}node.start(t0,pos,cut.b-pos);on=true;icon();navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{})}
function stop(){if(!on)return;pos=now();on=false;const n=node;node=null;try{n.stop()}catch{}icon();lock?.release().catch(()=>{});lock=null}
const seek=t=>{const w=on;stop();pos=Math.max(cut.a,Math.min(cut.b-.05,t));if(w)play()};
function synth(){const sr=44100,bt=60/124,n=Math.floor(sr*bt*64),b=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:sr}),x=b.getChannelData(0);let s=1;const rn=()=>(s=(s*16807)%2147483647)/1073741823-1;const add=(t,d,f)=>{const o=Math.floor(t*sr),m=Math.min(n-o,Math.floor(d*sr));for(let i=0;i<m;i++)x[o+i]+=f(i/sr)};const root=[55,43.65,65.4,49],sc=[4,4.76,6,7.13,8,6,4.76,6];
  for(let k=0;k<64;k++){const r=root[Math.floor(k/8)%4],full=k>=8;add(k*bt,.34,t=>.75*Math.exp(-t*9)*Math.sin(TAU*(48*t+4.2*(1-Math.exp(-t*30)))));if(full)add((k+.5)*bt,.2,t=>.34*Math.min(1,t*80)*Math.exp(-t*7)*(Math.sin(TAU*r*t)+.5*Math.sin(TAU*r*2*t)+.25*Math.sin(TAU*r*3*t)));if(k%2&&full)add(k*bt,.18,t=>.3*Math.exp(-t*22)*rn());for(let j=0;j<4;j++){add((k+j/4)*bt,.05,t=>.07*Math.exp(-t*90)*rn());const f=r*sc[(k*4+j*3)%8];add((k+j/4)*bt,.3,t=>.11*Math.min(1,t*300)*Math.exp(-t*11)*(Math.sin(TAU*f*t)+.4*Math.sin(TAU*f*2*t)))}}
  return b}
// Safari не читає звук із відеофайла напряму: виймаємо доріжку і пробуємо ще раз
const dec=ab=>new Promise((ok,no)=>{const p=new(window.OfflineAudioContext||webkitOfflineAudioContext)(2,1,44100).decodeAudioData(ab,ok,no);p?.then(ok,no)});
async function decode(f){try{return await dec(await f.arrayBuffer())}catch(e){const M=await import('./mediabunny.mjs'),input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(f)}),output=new M.Output({format:new M.Mp4OutputFormat(),target:new M.BufferTarget()}),c=await M.Conversion.init({input,output,video:{discard:true},showWarnings:false});if(!c.isValid)throw e;await c.execute();return dec(output.target.buffer)}}
async function open(f){
  endLive();const me=++job;stop();$('busy').hidden=false;$('song').textContent=f.name;await new Promise(r=>setTimeout(r,60));
  try{const b=await decode(f);if(me!==job)return;const e=new Ear(b);ear=e;LY=null;cut={a:0,b:e.dur,fi:true,fo:true};demo=false;name=f.name.replace(/\.[^.]+$/,'').replace(/_/g,' ');pos=0;viz.hist=[];LY=kept();reLy();song++;wk?.halt();song1={T:'',A:''};if(!LY)auto(f,song);$('td').textContent=fmt(ear.dur);$('song').textContent=name;if(['cut','words','lyr'].includes(tab))draw();play()}
  catch(e){console.warn(e);if(me!==job)return;$('song').textContent=name||'Обрати пісню';toast('Цей файл не відкрився. Спробуй mp3, m4a або wav.')}
  finally{if(me===job)$('busy').hidden=true}}
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)open(f)};

/* ---------- слова ---------- */
let LY=null,lyT=[];const NET=NAT||!window.claude&&/^https?:$/.test(location.protocol);
const reLy=()=>{lyT=LY?timeLy(LY.lines,LY.shift||0,live?live.md?.dur||900:ear.dur):demo&&!live?timeLy(DEMOLY.map((s,i)=>({s,t:.5+i*3.75})),0,ear.dur):[]};
/* старе, записане слабким слухом, не показуємо */const kept=()=>{const l=get('pulse-ly',{})[name];return l&&!(l.ear&&!l.ev)?l:null};
const saveLy=()=>{reLy();if(demo&&!live)return;const m=get('pulse-ly',{});delete m[name];if(LY)m[name]=LY;const k=Object.keys(m);while(k.length>25)delete m[k.shift()];put('pulse-ly',m)};
const setLy=(text,quiet)=>{const p=parseLy(text);if(!p.lines.some(l=>l.s))return false;LY={text,shift:0,rough:!p.timed,lines:p.timed?p.lines:guess(p.lines,ear)};saveLy();if(quiet){if(tab==='lyr')draw();return true}if(S.lyr==='off')set({lyr:'chat'},false);tab='lyr';syncTabs();draw();return true};
const flat=t=>(t||'').toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim(),like=(a,b)=>{a=flat(a);b=flat(b);if(!a||!b)return 0;if(a===b)return 1;if(a.includes(b)||b.includes(a))return .8;const A=new Set(a.split(' ')),B=b.split(' ');return B.filter(x=>A.has(x)).length/Math.max(A.size,B.length)};
async function lib(q){const c=new AbortController(),z=setTimeout(()=>c.abort(),12000);try{const r=await fetch('https://lrclib.net/api/search?'+new URLSearchParams(q),{signal:c.signal});if(!r.ok)throw Error(r.status);const j=await r.json();return Array.isArray(j)?j:[]}finally{clearTimeout(z)}}
let look1=0;async function find(){const T=$('lT').value.trim(),A=$('lA').value.trim(),me=++look1;$('hits').replaceChildren();if(!T){$('lm').textContent='Напиши назву пісні.';$('lT').focus();return}$('lm').textContent='Шукаю слова…';let all=[],bad=0,n=0;for(const q of[...(A?[{track_name:T,artist_name:A}]:[]),{q:(A+' '+T).trim()}]){n++;try{all.push(...await lib(q))}catch{bad++}if(me!==look1)return;if(all.length>3)break}
  const seen=new Set(),L=all.filter(h=>h&&(h.syncedLyrics||h.plainLyrics)&&!seen.has(h.id)&&seen.add(h.id)).map(h=>({h,z:like(h.trackName,T)*3+(A?like(h.artistName,A)*2:0)-(live?0:Math.min(60,Math.abs(h.duration-ear.dur))/20)+(h.syncedLyrics?.6:0)})).sort((a,b)=>b.z-a.z).slice(0,5);if(!L.length){$('lm').textContent=bad===n?'Немає зв’язку з базою слів. Перевір інтернет.':'У базі цієї пісні немає. Встав текст сам.';return}$('lm').textContent='Обери свою пісню:';for(const{h}of L){const b=btn('',()=>{const near=live||Math.abs(h.duration-ear.dur)<4;$('lx').value=near&&h.syncedLyrics?h.syncedLyrics:h.plainLyrics||(h.syncedLyrics||'').replace(/\[[\d:.]+\]\s*/g,'');[...$('hits').children].forEach(x=>x.setAttribute('aria-pressed',x===b));$('lm').textContent=near&&h.syncedLyrics?'Знайдено, слова вже стоять у такт. Натисни «Готово».':'Текст знайдено, але час в іншої версії не збігається. Після «Готово» натисни «Відмітити в такт».'});b.append(el('span','',(h.artistName||'')+' — '+(h.trackName||'')),el('small','',fmt(h.duration)+(h.syncedLyrics?', з часом':', лише текст')));$('hits').append(b)}}
function openLy(){stop();const p=name.split(/\s+[-–—]\s+/);$('lT').value=S.title||song1.T||(demo?'':p.length>1?p.slice(1).join(' - '):name);$('lA').value=S.artist||song1.A||(p.length>1?p[0]:'');$('lx').value=LY?.text||'';$('lm').textContent='';$('hits').replaceChildren();$('lF').hidden=!NET;$('ld').showModal()}
$('lF').onclick=find;$('lX').onclick=()=>$('ld').close();$('lG').onclick=()=>{if(live){const p=parseLy($('lx').value);if(!p.timed){$('lm').textContent='Наживо потрібні слова з часом. Знайди пісню, біля якої написано «з часом».';return}name='наживо: '+$('lA').value.trim()+' - '+$('lT').value.trim();LY={text:$('lx').value,shift:0,rough:false,lines:p.lines};live.md={pos:0,at:performance.now(),play:true,dur:0,man:1};saveLy();if(S.lyr==='off')set({lyr:'chat'},false);$('song').textContent=$('lT').value.trim()||LSN();$('ld').close();draw();toast('На початку пісні натисни «Пісня почалася»');return}if(demo){$('lm').textContent='Спершу обери свою пісню.';return}if(!setLy($('lx').value)){$('lm').textContent='Встав слова пісні або знайди їх.';return}$('ld').close();if(LY.rough)listen(1);else toast('Готово, слова стоять у такт.')};
$('lf').onchange=async e=>{const f=e.target.files[0];if(!f)return;const b=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('windows-1251').decode(b)}$('lx').value=t;e.target.value=''};
/* автоматично: збережені, потім із самого файла, потім база, потім на слух */
let song=0,wk=null,song1={T:'',A:''};const chip=t=>{$('ear').hidden=!t;if(t)$('ear').firstChild.textContent=t};
const scene=()=>S.lyr!=='off'||tab==='lyr';
async function auto(f,me){
  let T='',A='',L='';try{const M=await import('./mediabunny.mjs'),g=await new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(f)}).getMetadataTags();T=g.title||'';A=g.artist||'';L=g.lyrics||''}catch(e){}if(me!==song)return;
  const p=name.replace(/[\[(][^\])]*(official|video|audio|lyric|кліп|клип|прем|hd|4k|prod|текст)[^\])]*[\])]/gi,'').split(/\s+[-–—]\s+/);if(!T){if(p.length>1){A=A||p[0];T=p.slice(1).join(' - ')}else T=/^(?=.*\d)[\w-]{12,}$|^(vid|img|audio|record|запис|ssstik|snaptik|voice)[\W_\d]/i.test(name)?'':p[0]}T=T.trim();A=A.trim();song1={T,A};
  if(L.trim().length>20&&setLy(L,1)){toast('Слова взято з файла пісні');if(LY.rough&&scene())listen();return}
  if(T&&NET){chip('Шукаю слова «'+T.slice(0,28)+'»…');let all=[];for(const q of[...(A?[{track_name:T,artist_name:A}]:[]),{q:(A+' '+T).trim()}]){try{all.push(...await lib(q))}catch{}if(me!==song)return;if(all.length>2)break}chip('');
    const b=all.filter(h=>h&&!h.instrumental&&(h.syncedLyrics||h.plainLyrics)).map(h=>({h,a:like(h.trackName,T),b:A?like(h.artistName,A):.5,d:Math.abs(h.duration-ear.dur)})).filter(x=>x.a>=.75&&(A?x.b>=.5:x.d<=4)).sort((x,y)=>(y.h.syncedLyrics&&y.d<3?1:0)-(x.h.syncedLyrics&&x.d<3?1:0)||x.d-y.d)[0];
    if(b){const ok=b.h.syncedLyrics&&b.d<3,t=ok?b.h.syncedLyrics:b.h.plainLyrics||b.h.syncedLyrics.replace(/\[[\d:.]+\]\s*/g,'');if(!LY&&setLy(t,1)){toast(S.lyr==='off'?'Слова знайдено. Вони у вкладці «Слова».':'Слова знайдено');if(!ok&&scene())listen()}return}}
  if(scene())listen()}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
/* мова пісні: слова з голосу пише велика модель (качається один раз); готовий російський текст ставить у такт маленька */
const LG={auto:'Авто',uk:'Українська',ru:'Російська',de:'Німецька',en:'Англійська',pl:'Польська'},REMOTE=NAT&&!PC?'https://6709lol.github.io/puls/ear/':'';let lang=LG[get('pulse-lang','auto')]?get('pulse-lang','auto'):'auto';
const onlyRu=t=>/[ыэъё]/i.test(t)&&!/[іїєґ]/i.test(t);
/* слух: відділяє голос і розставляє слова, або пише їх сам, якщо тексту немає */
async function listen(force){
  if(demo||wk||live)return;if(!force&&LY&&!LY.rough)return;const me=song,lines=LY?LY.lines.filter(l=>l.s):null,x0=lines?0:cut.a,x1=lines?ear.dur:cut.b;
  if(!force&&(get('pulse-ear',0)||IOS&&x1-x0>240)){toast('Слова на слух: вкладка «Слова», кнопка «На слух». Довгу пісню краще спершу обрізати.');put('pulse-ear',0);return}
  const known=lines?lines.map(l=>l.s).join(' '):song1.A+' '+song1.T,isRu=lang==='ru'||lang==='auto'&&onlyRu(known),has=get(isRu?'pulse-rus':'pulse-big',0);
  if(!force&&!PC&&!has&&!(lines&&isRu)){toast(lines?'Щоб слова стояли рівно по голосу: вкладка «Слова», «Поставити по голосу».':'Готових слів не знайшлось. Вкладка «Слова», кнопка «На слух»: програма послухає сама.');return}
  put('pulse-ear',1);const B=ear.buf,a=Math.floor(x0*B.sampleRate),b=Math.floor(x1*B.sampleRate),pcm=()=>[B.getChannelData(0).slice(a,b),(B.numberOfChannels>1?B.getChannelData(1):B.getChannelData(0)).slice(a,b)],ST={load:[0,.12,'Готую слух'],voice:[.12,.5,'Відділяю голос'],listen:[.5,.92,'Слухаю слова'],match:[.92,1,lines?'Ставлю слова в такт':'Записую слова'],model:[0,1,'Завантажую слух (390 МБ, один раз)'],rus:[0,1,'Завантажую російську (145 МБ, один раз)']},ltxt=lines?lines.map(l=>l.s).join(' '):song1.A+' '+song1.T,ru=lang==='ru'||lang==='auto'&&onlyRu(ltxt),hint=lang!=='auto'?lang:/[іїєґ]/i.test(ltxt)?'uk':'';
  let halt;const stopP=new Promise((_,no)=>halt=()=>no(Error('stop')));stopP.catch(()=>{});
  const run=(url,o)=>Promise.race([stopP,new Promise((ok,no)=>{const[L,R]=pcm();wk=new Worker(url,{type:'module'});wk.halt=halt;wk.onerror=e=>{const x=Error(e.message||'worker');x.start=true;no(x)};wk.onmessage=({data:m})=>{if(m.stage){const[p,q,t]=ST[m.stage];chip(t+' '+Math.round((p+(q-p)*m.p)*100)+'%')}else m.err?no(Error(m.err)):ok(m)};wk.postMessage({L,R,lines:lines?lines.map(l=>l.s):[],hear:lines?0:1.2,...o},[L.buffer,R.buffer])})]);
  chip('Готую слух…');try{let m;const go=async(file,o)=>{try{return await run('ear/'+file,o)}catch(e){if(!e.start&&e.name!=='SecurityError')throw e;wk?.terminate();const at=n=>new URL('ear/'+n,document.baseURI).href,txt=async n=>(await fetch(at(n))).text(),js=t=>URL.createObjectURL(new Blob([t],{type:'text/javascript'})),lib=js((await txt('ort.js')).replaceAll('import.meta.url',JSON.stringify(at('ort.js'))));return run(js((await txt(file)).replace('./ort.js',lib).replaceAll('import.meta.url',JSON.stringify(at(file)))),o)}};
    if(window.claude&&!ru){toast('Тут вміщається лише російська. Для неї вибери мову «Російська», інші пісні слухай на сайті або в програмі.');return}
    /* готовий російський текст без завантаженої моделі ставить у такт маленька, вона вже всередині */
    if(ru&&lines&&!has&&!PC)m=await go('align4.js');else try{if(!has&&!PC)toast('Один раз завантажую слух, '+(ru?145:390)+' МБ. Краще через Wi-Fi.');m=await go('hear.js',{lang:ru?'ru':hint,remote:REMOTE,soft:!force&&!PC&&!get('pulse-rus',0)});if(m.lang==='ru'&&(ru||force||PC||get('pulse-rus',0)))put('pulse-rus',1);if(!ru)put('pulse-big',1)}catch(e){if(e.message==='stop'||me!==song)throw e;console.warn('hear',e);wk?.terminate();if(/fetch|network|load failed/i.test(e.message)){toast('Завантаження обірвалося. Перевір інтернет і натисни ще раз, воно продовжиться з того ж місця.');return}if(!lines)throw e;m=await go('align4.js')}
    if(me!==song)return;let out;if(!lines)out=m.heard.map(l=>({s:l.s,t:Math.max(0,l.w[0]-.2)+x0,w:l.w.map(x=>Math.max(0,x-.14)+x0),e:l.e+x0}));else{out=lines.map((l,i)=>{const q=m.res[i],w=q.w,f=w.findIndex(x=>x!=null);if(f<0)return{s:l.s,t:null};for(let k=0;k<w.length;k++)if(w[k]==null)w[k]=k<f?w[f]:w[k-1]+.1;return{s:l.s,t:Math.max(0,w[f]-.2),w:w.map(x=>Math.max(0,x-.14)),e:q.e}});let last=0;out.forEach((l,i)=>{if(l.t==null){const n=out.slice(i+1).find(x=>x.t!=null);l.t=n?(last+n.t)/2:last+2}l.t=Math.max(l.t,i?last+.05:0);last=l.t})}
    if(!out.length){toast('Голосу майже не чути, слова розібрати не вийшло. Встав текст сам.');return}
    LY={text:LY?.text||out.map(l=>l.s).join('\n'),shift:0,rough:false,ear:!lines||!!LY?.ear,ev:5,lines:out};saveLy();if(S.lyr==='off')set({lyr:'chat'},false);if(['lyr','ready'].includes(tab))draw();toast(lines?'Готово, слова стоять по голосу':'Слова записано на слух, у них бувають помилки. Виправити: «Змінити слова».')}
  catch(e){if(e.message!=='stop'){console.warn('ear',e);if(me===song)toast(LY?'Голос розібрати не вийшло, слова стоять приблизно.':'На слух не вийшло. Встав текст сам.')}}finally{wk?.terminate();wk=null;chip('');put('pulse-ear',0)}}
$('earX').onclick=()=>{wk?.halt();chip('')};
let tp=null;const tapShow=()=>{const L=tp.L;$('tP').textContent=L[tp.i-1]?.s||'';$('tN').textContent=L[tp.i]?.s||'';$('tX').textContent=L[tp.i+1]?.s||''};
function tapStart(){const L=LY.lines.filter(l=>l.s).map(l=>({s:l.s,t:l.t+(LY.shift||0)}));tp={L,i:0,n:[]};$('tap').hidden=false;$('toast').hidden=true;tapShow();idle=false;tp.cut={...cut};cut.a=0;cut.b=ear.dur;stop();pos=0;play()}
function tapEnd(){const k=tp.n.length;if(k){const d=tp.n[k-1]-tp.L[k-1].t;LY.lines=tp.L.map((l,i)=>({s:l.s,t:i<k?tp.n[i]:Math.max(tp.n[k-1]+(i-k+1)*.6,l.t+d)}));LY.shift=0;LY.rough=k<tp.L.length;saveLy()}cut=tp.cut;stop();$('tap').hidden=true;seek(Math.max(cut.a,Math.min(cut.b-1,(tp.n[0]||0)-1)));play();draw()}
$('tB').addEventListener('pointerdown',e=>{e.preventDefault();if(!on){play();return}tp.n[tp.i]=Math.max(tp.i?tp.n[tp.i-1]+.1:0,now()-.12);tp.i++;tp.n.length=tp.i;if(tp.i>=tp.L.length)tapEnd();else tapShow()});
$('tU').onclick=()=>{if(tp.i){tp.i--;const t=tp.n[tp.i];tp.n.length=tp.i;seek(Math.max(0,t-3));tapShow()}else seek(0);if(!on)play()};$('tE').onclick=tapEnd;

/* ---------- наживо: звук комп'ютера, назва пісні з Windows ---------- */
let live=null;const lpos=()=>live?.md?Math.max(0,live.md.pos+(live.md.play?(performance.now()-live.md.at)/1000:0)):0;
const MIC=!NAT&&!window.claude&&!!navigator.mediaDevices?.getUserMedia,RAW={echoCancellation:false,noiseSuppression:false,autoGainControl:false};let lvBusy=0,lvAsk=null;
window.appLive=v=>{const f=lvAsk;lvAsk=null;f?.(v)};
const mic=async()=>({st:await navigator.mediaDevices.getUserMedia({audio:RAW}),kind:'mic'});
async function source(){
  if(PC)return{st:await navigator.mediaDevices.getDisplayMedia({video:{width:320,height:180,frameRate:1},audio:RAW}),kind:'pc'};
  if(NAT?.liveStart){const v=await new Promise(f=>{lvAsk=f;NAT.liveStart()});if(v==='denied')throw Error('denied');if(v==='ok')return{an:new PhoneWave(NAT),kind:'phone'}}
  return mic()}
function plug(x){if(x.an)return{...x,C:null,ear:new LiveEar(x.an,44100,.006)};const C=new(window.AudioContext||webkitAudioContext)(),an=C.createAnalyser();an.fftSize=N;an.smoothingTimeConstant=0;const q=C.createMediaStreamSource(new MediaStream(x.st.getAudioTracks()));q.connect(an);C.resume();x.st.getAudioTracks()[0].onended=()=>endLive();return{...x,C,q,ear:new LiveEar(an,C.sampleRate,x.kind==='mic'?.003:.0004)}}
const unplug=l=>{l.st?.getTracks().forEach(t=>{t.onended=null;t.stop()});l.C?.close();if(l.kind==='phone')NAT.liveStop()};
const canMedia=()=>PC||!!NAT?.mediaOk?.();let mt=0;
function mediaOn(f){clearInterval(mt);if(NAT?.media)NAT.media(f);else if(f&&NAT?.mediaNow){const go=()=>{if(!live||!NAT.mediaOk())return;let m={};try{m=JSON.parse(NAT.mediaNow()||'{}')}catch{}f(m)};go();mt=setInterval(go,1000)}}
async function goLive(){
  if(live||exporting||lvBusy)return;lvBusy=1;stop();let x;try{x=await source();if(x.st&&!x.st.getAudioTracks().length){x.st.getTracks().forEach(t=>t.stop());throw Error('none')}}catch(e){console.warn(e);toast(PC?'Не вдалося почути комп’ютер. Перезапусти програму і спробуй ще раз.':'Без дозволу на мікрофон живий режим не працює. Дозволь його в налаштуваннях.');return}finally{lvBusy=0}
  wk?.halt();song++;live={...plug(x),t0:performance.now(),md:null,key:'',old:{LY,name,song1},told:0};LY=null;lyT=[];idle=false;viz.hist=[];
  mediaOn(onMedia);$('app').classList.add('live');$('live').setAttribute('aria-pressed',true);if(!live.md)$('song').textContent=LSN();$('td').textContent=live.md?.dur?fmt(live.md.dur):'';$('play').innerHTML=I[1];$('play').setAttribute('aria-label','Вимкнути живий режим');navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{});if(['lyr','cut'].includes(tab))draw();toast(live.kind==='mic'?'Слухаю мікрофон. Увімкни музику вголос поруч.':'Увімкни пісню в Spotify, YouTube чи будь-де')}
const LSN=()=>PC?'Слухаю комп’ютер':live?.kind==='phone'?'Слухаю телефон':'Слухаю мікрофон';
/* Spotify може закрити свій звук від інших програм: тоді слухаємо мікрофоном */
async function toMic(){const l=live;try{const x=await mic();if(live!==l){x.st.getTracks().forEach(t=>t.stop());return}unplug(l);Object.assign(l,{an:null},plug(x));l.told=0;l.t0=performance.now();if(!l.md)$('song').textContent=LSN();toast('Програвач закрив свій звук, тож слухаю мікрофон. Увімкни музику вголос.')}catch(e){console.warn(e);toast('Звуку не чути. Перевір, що пісня грає.')}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&live)live.C?.resume()});
function endLive(){if(!live)return;const l=live;live=null;mediaOn(null);unplug(l);song++;LY=l.old.LY;name=l.old.name;song1=l.old.song1;reLy();viz.hist=[];ear.last=-1;lock?.release().catch(()=>{});lock=null;chip('');$('app').classList.remove('live');$('live').setAttribute('aria-pressed',false);$('song').textContent=name||'Обрати пісню';$('td').textContent=fmt(cut.b-cut.a);icon();if(['lyr','cut'].includes(tab))draw()}
function onMedia(m){
  if(!live)return;if(!m||!m.title){if(live.key||!live.md?.man)live.md=null;if(live.key){live.key='';LY=null;lyT=[];$('song').textContent=LSN();$('td').textContent='';if(tab==='lyr')draw()}return}
  const at=performance.now(),p=lpos(),old=live.md,key=m.artist+'|'+m.title;let pos=m.pos;if(old&&live.key===key&&m.play&&old.play&&Math.abs(p-pos)<.35)pos=p+(pos-p)*.15; /* дрібні стрибки годинника згладжуємо */
  live.md={pos,at,play:m.play,dur:m.dur||0,app:m.app};$('td').textContent=m.dur?fmt(m.dur):'';
  if(key!==live.key){live.key=key;$('song').textContent=(m.artist?m.artist+' — ':'')+m.title;liveWords(m)}}
async function liveWords(m){
  const me=++song;name='наживо: '+(m.artist?m.artist+' - ':'')+m.title;song1={T:m.title,A:m.artist};LY=kept();reLy();if(tab==='lyr')draw();if(LY)return;
  const T=m.title.replace(/\s*[\[(][^\])]*[\])]/g,'').replace(/\s+[-–—]\s+(\d{4}\s+)?(remaster|live|radio|single|bonus|from).*$/i,'').trim()||m.title,A=m.artist.replace(/\s+-\s+Topic$/,'').split(/,|&| feat/i)[0].trim(),pr=T.split(/\s+[-–—]\s+/),tries=[[T,A],...(pr.length>1?[[pr.slice(1).join(' - '),pr[0]]]:[])];let net=0;
  for(const[t,a]of tries){let all=[];for(const q of[...(a?[{track_name:t,artist_name:a}]:[]),{q:(a+' '+t).trim()}]){try{all.push(...await lib(q));net=1}catch{}if(me!==song||!live)return;if(all.some(h=>h?.syncedLyrics))break}
    const d0=live.md?.dur||0,b=all.filter(h=>h?.syncedLyrics&&like(h.trackName,t)>=.75&&(!a||like(h.artistName,a)>=.5)).map(h=>({h,d:d0?Math.abs(h.duration-d0):0})).filter(x=>x.d<=4).sort((x,y)=>x.d-y.d)[0];if(b){LY={text:b.h.syncedLyrics,shift:0,rough:false,lines:parseLy(b.h.syncedLyrics).lines};saveLy();if(tab==='lyr')draw();if(S.lyr==='off')toast('Слова знайдено. Обери сцену у вкладці «Слова».');return}}
  if(S.lyr!=='off')toast(net?'Слів у такт для цієї пісні в базі немає':'Немає зв’язку з базою слів')}
const tgl=()=>live?endLive():on?stop():play();if(PC||NAT?.liveStart||MIC){$('live').hidden=false;$('live').onclick=()=>live?endLive():goLive()}

/* ---------- перегляд ---------- */
const cv=$('cv'),viz=new Viz(cv);const LV=[[1,1],[.84,.8],[.7,.6],[.58,.45],[.48,.33],[.4,.25]];let lv=0,avg=16,cnt=0,calm=0,ups=0,pv=0,ld=0,exporting=false,bw=0;const lvl=n=>{lv=n;viz.lod=LV[lv][1];cnt=0;calm=0;size()};
function size(){const[w,h]=FMT[S.fmt]||FMT['9:16'],k0=[540,640,1080][S.det&&S.det<1?0:S.det>1?2:1]/Math.min(w,h),k=k0*LV[lv][0];bw=Math.round(w*k0);cv.width=Math.round(w*k);cv.height=Math.round(h*k);fit()}
function fit(){const b=$('stage'),k=Math.min(b.clientWidth/cv.width,b.clientHeight/cv.height);cv.style.width=Math.floor(cv.width*k)+'px';cv.style.height=Math.floor(cv.height*k)+'px'}
new ResizeObserver(fit).observe($('stage'));
let drag=false,acc='';
function frame(n){
  requestAnimationFrame(frame);if(exporting||!ear||document.hidden)return;if(n-pv<(on||idle||live?13:60))return;const d=n-pv;pv=n;
  /* якщо кадри запізнюються, спрощуємо лише перегляд, не відео */
  if(d<900&&(on||idle||live)&&S.det<=1){avg+=(d-avg)*Math.min(.5,d/500);cnt+=d;if(cnt>1100&&avg>25&&lv<LV.length-1)lvl(Math.min(LV.length-1,lv+(avg>70?3:avg>42?2:1)));else if(avg<18.5&&ld<6){calm+=d;if(calm>12000&&lv>0&&ups<2){ups++;lvl(lv-1)}}else calm=0}
  if(idle&&!live&&!matchMedia('(prefers-reduced-motion:reduce)').matches){pos+=Math.min(d,100)/1000;if(pos>=cut.b)pos=cut.a} // до першого натискання анімація йде без звуку
  const z0=performance.now(),abs=live?lpos():heard(),len=live?live.md?.dur||0:cut.b-cut.a,rt=live?abs:Math.max(0,abs-cut.a),t=live?(z0-live.t0)/1000:abs;viz.draw(S,(live?live.ear:ear).at(t,S),live?t:rt,{bw,time:live&&!live.md?t:rt,prog:len?cl(rt/len):null,abs:live&&S.hit!=='off'?t:abs,ly:live&&!live.md?[]:lyT,plan:live||S.hit==='off'?null:beatPlan(ear)});
  if(live&&!live.told&&live.ear.quiet>9){live.told=1;toast(live.kind==='mic'?'Музики поки не чути. Зроби гучніше або піднеси телефон ближче.':'Звуку поки не чути. Перевір, що пісня грає і гучність не на нулі.')}
  if(live?.kind==='phone'&&!live.told2&&live.ear.quiet>4&&live.md?.play!==false&&(live.md||live.ear.quiet>12)){live.told2=1;toMic()}ld+=(performance.now()-z0-ld)*.1;
  if(!drag){const v=len?cl(rt/len)*1000:0;$('seek').value=v;$('seek').style.setProperty('--v',v/10+'%');const s=fmt(rt);if($('tc').textContent!==s)$('tc').textContent=s}
  const a=palette(S,t)[0],k=rg(a);if(k!==acc){acc=k;const st=document.documentElement.style;st.setProperty('--a',k);st.setProperty('--on',.3*a[0]+.59*a[1]+.11*a[2]>105?'#0c0c10':'#fff')}
}
$('play').onclick=tgl;cv.onclick=()=>{if($('app').classList.contains('full')){unfull();return}if(!live)tgl()};
const DESK=matchMedia('(pointer:fine)').matches,unfull=()=>{$('app').classList.remove('full');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
$('full').onclick=()=>{$('app').classList.add('full');if(DESK)document.documentElement.requestFullscreen?.().catch(()=>{});if(!on&&!live)play();toast(DESK?'Esc або клік повертає кнопки':'Торкнись екрана, щоб повернути кнопки')};document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&DESK)$('app').classList.remove('full')});
$('seek').oninput=e=>{drag=true;$('seek').style.setProperty('--v',e.target.value/10+'%');$('tc').textContent=fmt(e.target.value/1000*(cut.b-cut.a))};$('seek').onchange=e=>{drag=false;idle=false;seek(cut.a+e.target.value/1000*(cut.b-cut.a))};
addEventListener('keydown',e=>{const T=e.target,typing=T.tagName==='TEXTAREA'||T.tagName==='INPUT'&&!['range','file','color'].includes(T.type);if(e.key==='Escape')$('app').classList.remove('full');if(typing||$('dlg').open||$('ld').open||e.ctrlKey||e.altKey||e.metaKey||!ear)return;
  if(!$('tap').hidden){if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('tB').dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}))}return}
  const jump=d=>{e.preventDefault();if(live)return;idle=false;seek(now()+d)};
  if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!live)tgl()}else if(T.type!=='range'&&e.code==='ArrowLeft')jump(-5);else if(T.type!=='range'&&e.code==='ArrowRight')jump(5);else if(e.code==='KeyF'&&!e.repeat)$('app').classList.contains('full')?unfull():$('full').click();else if(e.code==='KeyR'&&!e.repeat)$('dice').click()});
addEventListener('keyup',e=>{if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!$('dlg').open&&!$('ld').open)e.preventDefault()});
/* перетягнути пісню або фото мишкою */
let dz=0;const drop=v=>$('drop').hidden=!v;addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dz++;drop(1)}});addEventListener('dragleave',()=>{dz=Math.max(0,dz-1);if(!dz)drop(0)});addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dz=0;drop(0);if(exporting)return;const f=e.dataTransfer.files[0];if(!f)return;if(f.type.startsWith('image/'))loadPic(f,'photo','pid',{bg:'photo'});else if(/\.(lrc|txt)$/i.test(f.name))f.text().then(t=>live?toast('У живому режимі слова шукаються самі'):demo?toast('Спершу обери пісню'):setLy(t)||toast('У файлі немає слів'));else open(f)});
/* колесо миші гортає стрічки вбік */
addEventListener('wheel',e=>{const r=e.target.closest?.('.row,nav');if(r&&r.scrollWidth>r.clientWidth+2&&!e.deltaX){r.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
window.appPause=()=>stop();window.appBack=()=>{if(!$('tap').hidden){tapEnd();return true}if($('ld').open){$('ld').close();return true}if($('app').classList.contains('full')){$('app').classList.remove('full');return true}if($('dlg').open&&!exporting){closeDlg();return true}return exporting};

/* ---------- мініатюри ---------- */
const fakeLy=timeLy(DEMOLY.map((s,i)=>({s,t:i*1.9+.3})),0,30);const fakePlan=j=>{const k=j%7===3?j+5:j;return{b:[6],loud:[true],step:.5,by:{1:[{a:6,z:7,q:0,k}],2:[{a:6,z:7,q:0,k}],4:[{a:6,z:7,q:0,k}]}}};const tv=new Viz(mk(160,160));let tq=[];const fake=(()=>{const sp=Float32Array.from({length:64},(_,i)=>cl(.25+.6*Math.abs(Math.sin(i*.55+.8))*Math.exp(-i/50)+hs(i,2)*.18));return{sp,wv:Float32Array.from({length:256},(_,i)=>.32*Math.sin(i*.21)*Math.sin(i*.05+1)),b:.6,e:5}})();
const tc=new Map(),io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);tq.push(e.target)}},{rootMargin:'0px 160px'});
function thumb(c,s,w,h,o){c.width=w;c.height=h;const f={...S,hit:'off',title:'',artist:'',...s,det:.6},{photo,cphoto,fmt,power,speed,smooth,...k}=f,key=JSON.stringify([k,w,h,o,fontsAt]);c._t=()=>{let b=tc.get(key);if(!b){tv.cv.width=w;tv.cv.height=h;tv.hist=Array.from({length:28},(_,k)=>fake.sp.map((v,i)=>v*(1-.03*k)*(.75+hs(i,k)*.5)));tv.draw({...f,power:1,speed:1,title:'',artist:''},fake,6.2,{prog:.4,abs:f.hit!=='off'?6.36:7.45,ly:f.hit!=='off'?[]:fakeLy,plan:fakePlan(Object.keys(HIT).indexOf(f.hit)+(f.hitC==='red'?-1:0)),...o});b=mk(w,h);b.getContext('2d').drawImage(tv.cv,0,0);if(tc.size>170)tc.delete(tc.keys().next().value);tc.set(key,b)}c.getContext('2d').drawImage(b,0,0)};const b=tc.get(key);if(b)c.getContext('2d').drawImage(b,0,0);else io.observe(c)}
let tl=0;setInterval(()=>{if(!tq.length||exporting)return;const n=performance.now();if((on||live)&&n-tl<110)return;tl=n;let c;while((c=tq.shift())&&!c.isConnected);c?._t()},16);

/* ---------- вкладки ---------- */
const TABS={ready:'Готові',lyr:'Слова',hit:'Мигання',cut:'Обрізка',shape:'Форма',bg:'Фон',color:'Колір',center:'Центр',fx:'Ефекти',words:'Напис',move:'Рух',fmt:'Якість'};let tab='ready';
const P=$('panel'),btn=(x,f,p,c)=>{const b=el('button',c,x);b.type='button';b.onclick=f;if(p!=null)b.setAttribute('aria-pressed',!!p);return b};
const set=(o,re=true)=>{const w0=S.lyr;if(S.hit!=='off'&&!('hit'in o)&&['shape','bg','center'].some(k=>k in o)){o={...o,hit:'off'};if(S.shape==='none'&&!o.shape)o.shape='mask'}Object.assign(S,o);if(o.lyr&&w0==='off'&&o.lyr!=='off'&&!demo&&(!LY||LY.rough)&&!wk)setTimeout(()=>listen(),400);if('fmt'in o||'det'in o){lv=0;viz.lod=1;avg=16;cnt=0;size()}keep();if(re)mark()};
let mark=()=>{};
const group=(box,key,list,make)=>{const bs=list.map(([k,x])=>{const b=make(k,x);b.onclick=()=>set({[key]:k});box.append(b);return[k,b]});return()=>bs.forEach(([k,b])=>b.setAttribute('aria-pressed',S[key]===k))};
const th=(x,s,w,h,o,tall)=>{const b=el('button','th'+(tall?' tall':'')),c=el('canvas');b.type='button';b.append(c,x);thumb(c,s,w,h,o);return b};
const slider=(x,k,a,b)=>{const l=el('label','sl',x),r=el('input');r.type='range';r.min=a;r.max=b;r.step=.01;r.value=S[k];const v=()=>r.style.setProperty('--v',(S[k]-a)/(b-a)*100+'%');v();r.oninput=()=>{S[k]=+r.value;v();keep()};l.append(r);return l};
const loadPic=(f,k,id,extra)=>createImageBitmap(f).then(b=>{const z=Math.min(1,1280/Math.max(b.width,b.height)),c=mk(b.width*z,b.height*z);c.getContext('2d').drawImage(b,0,0,c.width,c.height);S[k]=c;S[id]++;put('pulse-'+k,c.toDataURL('image/jpeg',.8));set(extra);draw()}).catch(()=>toast('Це фото не відкрилося. Спробуй jpg або png.'));
const up=(x,f)=>{const l=el('label','up',x),i=el('input','file');i.type='file';i.accept='image/*';i.setAttribute('aria-label',x);i.onchange=()=>{if(i.files[0])f(i.files[0]);i.value=''};l.append(i);return l};
const row=(...a)=>{const r=el('div','row');r.append(...a);P.append(r);return r},chips=()=>{const r=el('div','chips');P.append(r);return r};
const look=s=>{const o={};for(const k of['shape','bg','pal','own','crown','anim','mat','fx'])o[k]=k==='fx'?[...(s.fx||DEF.fx)]:s[k]??DEF[k];o.lyr=s.lyr||'off';o.hit=s.hit||'off';if(s.hitC)o.hitC=s.hitC;if(s.deco)o.deco=s.deco;if(s.bg==='photo'&&!S.photo&&s.alt)o.bg=s.alt;if(s.center)o.center=s.center;if(s.icon)o.icon=s.icon;if(s.font!=null)o.font=s.font;else if(S.center==='none')o.center='text';if(!s.icon&&!s.center&&S.center==='icon'&&S.icon==='heart')o.center='text';return o};
const PANEL={
 ready(){const f=row();for(const[k,x]of Object.entries(GRP)){if(k==='mine'&&!mine.length)continue;f.append(btn(x,()=>{grp=k;P.dataset.t='';draw()},grp===k))}f.append(btn('Зберегти мій',()=>{const{photo,cphoto,pid,cid,title,artist,fmt:_,...s}=S;mine.unshift({n:'Мій '+(mine.length+1),s:{...s,fx:[...s.fx]}});mine=mine.slice(0,20);put('pulse-mine',mine);grp='mine';P.dataset.t='';draw();toast('Стиль збережено у «Мої»')}));
  const r=row();const L0=grp==='mine'?mine.map((m,i)=>[m.n,m.s,i]):[...(grp==='all'?mine.map((m,i)=>[m.n,m.s,i]):[]),...PRE.filter(p=>grp==='all'||p[2]===grp).map(p=>[p[0],p[1]])];
  const bs=L0.map(([n,s,i])=>{const L=i==null?look(s):{...DEF,fmt:S.fmt,title:S.title,artist:S.artist,...s,fx:[...s.fx]},b=th(n,L,150,203,{},1);b.onclick=()=>{set({...L,fx:[...L.fx]});if(i!=null)toast('Щоб видалити свій стиль, тримай його довго')};if(i!=null){let z;b.onpointerdown=()=>z=setTimeout(()=>{mine.splice(i,1);put('pulse-mine',mine);if(!mine.length)grp='all';draw();toast('Стиль видалено')},900);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(z);b.oncontextmenu=e=>e.preventDefault()}r.append(b);return[b,L]});
  mark=()=>bs.forEach(([b,L])=>b.setAttribute('aria-pressed',L.lyr===S.lyr&&L.hit===S.hit&&(L.hit==='off'||L.hitC===S.hitC)&&L.shape===S.shape&&L.bg===S.bg&&L.pal===S.pal&&L.fx.join()===S.fx.join()))},
 hit(){P.append(el('p','hint','Кадри рубаються під удари пісні: у тихій частині темрява і спалахи, на дропі кольори та слова.'));const m=group(row(),'hit',Object.entries(HIT),(k,x)=>th(x,k==='off'?{shape:S.shape==='none'?'mask':S.shape}:{hit:k,font:S.font,fx:[]},135,182,{},1)),of=P.lastChild.firstChild;of.onclick=()=>set({hit:'off',...(S.shape==='none'&&S.lyr==='off'?{shape:'mask',bg:S.bg==='black'?'beast':S.bg,center:'text'}:{})});
  const f=el('div','fld'),i=el('input','one');i.id='hitT';i.value=S.hitT;i.maxLength=200;i.placeholder='Твої слова через кому';i.setAttribute('aria-label','Слова для мигання');i.oninput=()=>set({hitT:i.value,hit:S.hit==='off'?'claw':S.hit},false),mark();f.append(i);P.append(f);if(!S.hitT)P.append(el('p','hint','Порожньо? Тоді візьму слова пісні, якщо вони є.'));
  const m2=group(chips(),'hitC',Object.entries(HCOL),(k,x)=>btn(x)),m3=group(chips(),'hitN',[[1,'Кожен удар'],[2,'Через удар'],[4,'Рідше']],(k,x)=>btn(x)),m4=group(row(),'font',FONTS.map((x,k)=>[k,x[1]]),(k,x)=>{const b=btn(x);b.style.font=fontOf(k,k===8?11:k===7?22:16);return b});P.append(slider('Сила спалахів','hitP',.2,1.4));mark=()=>{m();m2();m3();m4()}},
 cut(){if(live){P.append(el('p','hint','Обрізка працює з файлом пісні. Вимкни живий режим.'));mark=()=>{};return}const w=el('div','wave'),c=el('canvas');w.append(c);w.setAttribute('role','group');w.setAttribute('aria-label','Хвиля пісні');P.append(w);const info=el('p','hint');P.append(info);
  const pk=(()=>{const n=300,m=ear.m,z=m.length/n,o=[];for(let i=0;i<n;i++){let v=0;for(let j=Math.floor(i*z);j<(i+1)*z;j+=7)v=Math.max(v,Math.abs(m[j]));o.push(v)}const h=Math.max(...o,.01);return o.map(v=>v/h)})();
  const H=()=>cut.b-cut.a,show=()=>{info.textContent=`Від ${ft(cut.a)} до ${ft(cut.b)}, разом ${ft(H())}`;$('td').textContent=fmt(H())};
  const paint=()=>{if(!c.isConnected)return;const W=w.clientWidth,h=w.clientHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*d)){c.width=Math.round(W*d);c.height=Math.round(h*d)}const q=c.getContext('2d');q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,W,h);const x0=14,X=t=>x0+t/ear.dur*(W-28),A=X(cut.a),B=X(cut.b),st=getComputedStyle(document.documentElement).getPropertyValue('--a');q.fillStyle='#ffffff14';rr(q,A,0,B-A,h,6);q.fill();const n=Math.floor((W-28)/4);for(let i=0;i<n;i++){const v=pk[Math.floor(i/n*300)]**1.3*h*.42+1.5,x=x0+i*4;q.fillStyle=x>=A&&x<=B?st:'#565664';q.fillRect(x,h/2-v,2.6,v*2)}q.fillStyle=st;for(const[x,s]of[[A,-1],[B,1]]){rr(q,s<0?x-12:x,0,12,h,5);q.fill()}q.fillStyle='#101014';for(const x of[A-7,B+5]){q.fillRect(x,h/2-9,2,18)}q.fillStyle='#fff';q.fillRect(X(now())-1,0,2,h);requestAnimationFrame(paint)};
  let g=null;const at=e=>{const b=w.getBoundingClientRect();return cl((e.clientX-b.left-14)/(b.width-28))*ear.dur},ch=()=>{show();keepIn()};
  w.onpointerdown=e=>{e.preventDefault();w.setPointerCapture(e.pointerId);const t=at(e),z=26/w.clientWidth*ear.dur,da=Math.abs(t-cut.a),db=Math.abs(t-cut.b);g=Math.min(da,db)<z?(da<db?'a':'b'):'p';idle=false;if(g==='p')seek(Math.max(cut.a,Math.min(cut.b-.05,t)))};
  w.onpointermove=e=>{if(!g)return;const t=at(e);if(g==='a')cut.a=Math.max(0,Math.min(t,cut.b-1));else if(g==='b')cut.b=Math.min(ear.dur,Math.max(t,cut.a+1));if(g!=='p')ch()};
  w.onpointerup=w.onpointercancel=()=>{if(g==='a')seek(cut.a);if(g==='b')seek(Math.max(cut.a,cut.b-3));g=null};
  const step=(k,d)=>{idle=false;if(k==='a')cut.a=Math.max(0,Math.min(cut.a+d,cut.b-1));else cut.b=Math.min(ear.dur,Math.max(cut.b+d,cut.a+1));ch();seek(k==='a'?cut.a:Math.max(cut.a,cut.b-2))};
  const r1=chips();r1.append(btn('Почати звідси',()=>{idle=false;cut.a=Math.min(now(),cut.b-1);ch()}),btn('Закінчити тут',()=>{idle=false;cut.b=Math.max(now(),cut.a+1);ch()}));
  const fine=el('div','fine');for(const[k,x]of[['a','Початок'],['b','Кінець']]){const d=el('div'),t=el('span','',x),m=btn('−0,1',()=>step(k,-.1)),p=btn('+0,1',()=>step(k,.1));m.setAttribute('aria-label',x+' раніше');p.setAttribute('aria-label',x+' пізніше');d.append(t,m,p);fine.append(d)}P.append(fine);
  const r2=chips();for(const n of[15,30,60])if(ear.dur>n+1)r2.append(btn(`Найсильніші ${n} с`,()=>{const F=60,C=ear.B,k=n*F;let s=0,b=-1,x=0;const e=ear.E;for(let i=0;i<e.length;i++){s+=e[i];if(i>=k)s-=e[i-k];if(i>=k-1&&s>b){b=s;x=i-k+1}}idle=false;cut.a=x/F;cut.b=Math.min(ear.dur,x/F+n);ch();seek(cut.a);play()}));
  const fi=btn('Плавний початок',()=>{cut.fi=!cut.fi;fi.setAttribute('aria-pressed',cut.fi)},cut.fi),fo=btn('Плавний кінець',()=>{cut.fo=!cut.fo;fo.setAttribute('aria-pressed',cut.fo)},cut.fo);r2.append(fi,fo,btn('Уся пісня',()=>{cut.a=0;cut.b=ear.dur;ch()}),btn('Зберегти лише музику',()=>openDlg('audio')));mark=()=>{};show();paint()},
 lyr(){const c=chips();if(live)P.lastChild.before(el('p','hint',LY?(live.md?.man?'Натисни «Пісня почалася» рівно на старті, далі слова підуть самі.':'Слова йдуть за програвачем. Якщо поспішають або відстають, підправ кнопками.'):canMedia()?'Увімкни пісню, і програма сама пошукає її слова в такт.':NAT?.mediaAsk?'Щоб слова знаходились самі, дозволь бачити, яка пісня грає.':'Знайди слова пісні і натисни кнопку на її початку.'));else if(demo)P.lastChild.before(el('p','hint','Зараз тут пробні слова. Обери пісню, і програма сама знайде її слова.'));if(live&&!canMedia()){if(NAT?.mediaAsk)c.append(btn('Дозволити',()=>{NAT.mediaAsk();toast('Увімкни «Пульс» у списку і повернись')}));if(NET)c.append(btn('Знайти слова',openLy));if(LY)c.append(btn('Пісня почалася',()=>{live.md={pos:0,at:performance.now(),play:true,dur:0,man:1};toast('Є!')}))}
  if(!live)c.append(btn(LY?'Змінити слова':'Додати слова',openLy));if(!demo&&!live){c.append(btn(LY?'Поставити по голосу':'На слух',()=>listen(1)));if(LY?.ear)c.append(btn('Послухати заново',()=>{if(wk)return;LY=null;reLy();listen(1)}))}if(LY&&!live)c.append(btn('Відмітити в такт',tapStart));if(LY)c.append(btn('Раніше',()=>{LY.shift=(LY.shift||0)-.2;saveLy();toast('Зсув '+LY.shift.toFixed(1).replace('.',',')+' с')}),btn('Пізніше',()=>{LY.shift=(LY.shift||0)+.2;saveLy();toast('Зсув '+LY.shift.toFixed(1).replace('.',',')+' с')}));if(!LY&&c.firstChild)c.firstChild.className='hot';
  const m=group(row(),'lyr',Object.entries(LYR),(k,x)=>th(x,{lyr:k,shape:k==='ring'?'mask':'none',center:'none',fx:[],lsize:1},135,182,{},1)),R=[...P.lastChild.children];R.forEach(b=>{const f=b.onclick;b.onclick=()=>{const w=S.lyr==='chat';f();if(w!==(S.lyr==='chat'))draw()}});
  let m2=()=>{};if(S.lyr==='chat'){P.append(el('p','hint','Прикраси'));m2=group(chips(),'deco',Object.entries(DECO),(k,x)=>btn(x))}if(!live){P.append(el('p','hint','Мова пісні'));const cs=chips(),bs=Object.entries(LG).map(([k,x])=>{const b=btn(x,()=>{lang=k;put('pulse-lang',k);bs.forEach(([z,q])=>q.setAttribute('aria-pressed',z===k));if(LY?.ear)toast('Натисни «Послухати заново»')},k===lang);cs.append(b);return[k,b]})}P.append(slider('Розмір слів','lsize',.6,1.6),slider('Висота','ly',0,1));const r=row();r.append(up(S.photo?'Замінити фото':'Своє фото на фон',f=>loadPic(f,'photo','pid',{bg:'photo'})));if(S.photo)P.append(slider('Затемнення','dim',0,.85));
  const m3=group(row(),'lf',[[-1,'Свій для сцени'],...FONTS.map((x,k)=>[k,x[1]])],(k,x)=>{const b=btn(x);if(k>=0)b.style.font=fontOf(k,k===8?11:k===7?22:16);return b});mark=()=>{m();m2();m3()}},
 shape(){const m=group(row(),'shape',Object.entries(SHAPES),(k,x)=>th(x,{shape:k,bg:'black',fx:[],center:'none',size:['vinyl','hexa','flower','spiral','orbit','wings','pearls'].includes(k)?.85:1.15},160,160));P.append(slider('Розмір','size',.5,1.6),slider('Світіння','glow',0,1.6));mark=m},
 bg(){const m=group(row(),'bg',Object.entries(BGS),(k,x)=>th(x,{bg:k,fx:[]},120,162,{bgOnly:1},1));const r=el('div','row');r.append(up(S.photo?'Замінити фото':'Додати своє фото',f=>loadPic(f,'photo','pid',{bg:'photo'})));P.append(r);if(S.photo)P.append(slider('Затемнення','dim',0,.85));mark=m},
 color(){const r=row(),m=group(r,'pal',PALS,(k,x)=>{const b=el('button','sw'),i=el('i'),p=palette({pal:k,own:S.own},3);b.type='button';i.style.background=k==='rainbow'?'conic-gradient(#ff5757,#ffd257,#6bff70,#57d2ff,#a457ff,#ff5757)':`linear-gradient(135deg,${rg(p[0])} 45%,${rg(p[1])} 45% 75%,${rg(p[2])} 75%)`;b.append(i,x);return b});
  const own=r.lastChild,i=el('input','file');const l=el('label','up','Обрати свій колір');i.type='color';i.value=S.own;i.setAttribute('aria-label','Свій колір');i.oninput=()=>{set({own:i.value,pal:'own'});const p=palette(S,0);own.firstChild.style.background=`linear-gradient(135deg,${rg(p[0])} 45%,${rg(p[1])} 45% 75%,${rg(p[2])} 75%)`};l.append(i);const c=chips();c.append(l);mark=m},
 center(){const c=row(),m1=group(c,'center',[['text','Букви'],['icon','Значок'],['photo','Фото'],['none','Нічого']],(k,x)=>btn(x));const base=[...c.children];base.forEach(b=>{const f=b.onclick;b.onclick=()=>{f();draw()}});const cr=btn('Корона',()=>set({crown:!S.crown}),S.crown);if(S.center==='text'||S.center==='icon')c.append(cr);let m2=()=>{};
  if(S.center==='text'){const f=el('div','fld'),i=el('input','one');i.id='txt';i.maxLength=14;i.value=S.text;i.placeholder='Твої букви або нік';i.setAttribute('aria-label','Букви в центрі');i.oninput=()=>set({text:i.value},false);f.append(i);P.append(f);m2=group(row(),'font',FONTS.map((x,k)=>[k,x[1]]),(k,x)=>{const b=btn(x);b.style.font=fontOf(k,k===8?11:k===7?22:16);return b})}
  if(S.center==='icon'){const r=row();m2=group(r,'icon',Object.entries(ICONS),(k,x)=>{const b=btn('');b.setAttribute('aria-label',x[0]);b.innerHTML=`<svg viewBox="-56 -58 112 112" style="fill:currentColor;stroke:none;width:30px;height:30px"><path fill-rule="evenodd" d="${x[1]}"/></svg>`;return b})}
  if(S.center==='photo'){const r=row();r.append(up(S.cphoto?'Замінити фото':'Додати фото в центр',f=>loadPic(f,'cphoto','cid',{center:'photo'})))}
  let m4=()=>{};if(S.center==='text'||S.center==='icon')m4=group(row(),'mat',Object.entries(MATS),(k,x)=>btn(x));const m3=group(row(),'anim',Object.entries(ANIMS),(k,x)=>btn(x));mark=()=>{m1();m2();m3();m4();cr.setAttribute('aria-pressed',S.crown)}},
 fx(){const c=chips(),bs=Object.entries(FX).map(([k,x])=>{const b=btn(x,()=>set({fx:S.fx.includes(k)?S.fx.filter(z=>z!==k):[...S.fx,k]}));c.append(b);return[k,b]});c.append(btn('Прибрати все',()=>set({fx:[]})));mark=()=>bs.forEach(([k,b])=>b.setAttribute('aria-pressed',S.fx.includes(k)))},
 words(){const f=el('div','fld');for(const[k,x]of[['title','Назва пісні'],['artist','Виконавець']]){const i=el('input');i.id='i-'+k;i.value=S[k];i.placeholder=x;i.maxLength=60;i.setAttribute('aria-label',x);i.oninput=()=>set({[k]:i.value},false);f.append(i)}P.append(f);const r=row(),m=group(r,'tpos',[['top','Зверху'],['mid','Під кільцем'],['low','Знизу']],(k,x)=>btn(x));if(!demo)r.append(btn('Взяти з файлу',()=>{const p=name.split(/\s+[-–—]\s+/);set(p.length>1?{artist:p[0].slice(0,60),title:p.slice(1).join(' - ').slice(0,60)}:{title:name.slice(0,60)});draw()}));const m2=group(row(),'font',FONTS.map((x,k)=>[k,x[1]]),(k,x)=>{const b=btn(x);b.style.font=fontOf(k,k===8?11:k===7?22:16);return b});mark=()=>{m();m2()}},
 move(){P.append(slider('Сила удару','power',.2,2),slider('Швидкість','speed',.2,2.5),slider('Плавність','smooth',0,1));const c=chips();c.append(btn('Як було',()=>{set({power:1,speed:1,smooth:.45,size:1,glow:1});draw()}));mark=()=>{}},
 fmt(){P.append(el('p','hint','Деталізація на екрані. «Авто» сама підлаштовується, щоб не гальмувало, а відео завжди зберігається з усіма деталями.'));const m1=group(chips(),'det',[[0,'Авто'],[.6,'Легка'],[1,'Висока'],[1.7,'Ультра']],(k,x)=>btn(x));P.append(el('p','hint','Кадр'));const N={'9:16':'9:16 TikTok, Reels','1:1':'1:1 квадрат','4:5':'4:5 Instagram','16:9':'16:9 YouTube'},m2=group(chips(),'fmt',Object.keys(FMT).map(k=>[k,N[k]]),(k,x)=>btn(x));mark=()=>{m1();m2()}}
};
function draw(){tq=[];const x=P.querySelector('.row')?.scrollLeft||0,same=P.dataset.t===tab;P.dataset.t=tab;P.replaceChildren();PANEL[tab]();mark();if(same&&P.querySelector('.row'))P.querySelector('.row').scrollLeft=x;else P.scrollTop=0}
const syncTabs=()=>[...$('tabs').children].forEach((c,i)=>c.setAttribute('aria-selected',Object.keys(TABS)[i]===tab));
for(const[k,x]of Object.entries(TABS)){const b=btn(x,()=>{tab=k;[...$('tabs').children].forEach(c=>c.setAttribute('aria-selected',c===b));b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});draw()});b.setAttribute('role','tab');b.setAttribute('aria-selected',k===tab);$('tabs').append(b)}
const any=a=>a[Math.floor(Math.random()*a.length)];
$('dice').onclick=()=>{const k=Object.keys(FX).filter(x=>!['mirror','timer','cine','pixel','kaleido','echo','prog'].includes(x)).sort(()=>Math.random()-.5).slice(0,3+Math.floor(Math.random()*4));const ws=S.lyr!=='off';if(S.hit!=='off'){set({hit:any(Object.keys(HIT).filter(x=>x!=='off')),hitC:any(Object.keys(HCOL)),font:Math.floor(Math.random()*FONTS.length),pal:any(PALS.filter(p=>p[0]!=='own'))[0]});if(tab!=='ready')draw();return}set({...(ws?{lyr:any(Object.keys(LYR).filter(x=>x!=='off')),deco:any(Object.keys(DECO))}:{}),shape:ws&&Math.random()<.6?'none':any(Object.keys(SHAPES).filter(x=>x!=='none')),bg:any(Object.keys(BGS).filter(x=>x!=='photo'&&x!=='black')),mat:any(Object.keys(MATS)),pal:any(PALS.filter(p=>p[0]!=='own'))[0],font:Math.floor(Math.random()*FONTS.length),anim:any(Object.keys(ANIMS)),fx:[...k,'zoom','glint'].filter((x,i,a)=>a.indexOf(x)===i)});if(tab!=='ready')draw()};

/* ---------- відео ---------- */
let kind='video';const V={len:0,q:720,fps:30};let cancel=false,blob=null,url='',saver=null;
const seg=(id,k,L)=>{$(id).replaceChildren(...L.map(([v,x])=>btn(x,()=>{V[k]=v;opts()},V[k]===v)))};
const span=()=>{if(!V.len||kind==='audio')return[cut.a,cut.b];const a=Math.max(cut.a,Math.min(pos,cut.b-V.len));return[a,Math.min(cut.b,a+V.len)]};
function opts(){seg('oLen','len',[[0,cut.a>.05||cut.b<ear.dur-.05?'Обрізана':'Уся'],[15,'15 с'],[30,'30 с'],[60,'60 с']]);seg('oQ','q',[[720,'720p'],[1080,'1080p'],...(PC?[[1440,'1440p']]:[])]);seg('oF','fps',[[30,'30 кадрів'],[60,'60 кадрів']]);const[a,b]=span();const au=kind==='audio';$('dh').textContent=au?'Зберегти музику':'Зберегти відео';for(const i of['oLen','oQ','oF'])$(i).hidden=$(i).previousElementSibling.hidden=au;if(au){$('est').textContent=`Від ${ft(a)} до ${ft(b)}, файл m4a.`;return}$('est').textContent=`Від ${fmt(a)} до ${fmt(b)}, приблизно ${Math.max(1,Math.round((b-a)*(rate()+192e3)/8e6))} МБ.`+(V.len?' Початок береться з місця, де стоїть повзунок.':'')}
const rate=()=>(V.q===1440?16e6:V.q===1080?9e6:4.8e6)*(V.fps===60?1.35:1);
const view=k=>{for(const i of['opt','run','res'])$(i).hidden=i!==k};
const closeDlg=()=>{$('rv').pause();$('dlg').close()};
const openDlg=k=>{if(live){toast('Живий режим лише для перегляду. Щоб зберегти відео, обери файл пісні.');return}kind=k;if(!ear)return;stop();idle=false;view('opt');opts();$('dlg').showModal();if(!NAT&&window.claude)claude.use('downloads').then(d=>saver=d,()=>{})};
$('go').onclick=()=>openDlg('video');
$('oX').onclick=$('sX').onclick=closeDlg;$('rX').onclick=()=>cancel=true;$('dlg').oncancel=e=>{if(exporting)e.preventDefault()};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
async function record(){
  const au=kind==='audio',M=await import('./mediabunny.mjs');if(!au&&!('VideoEncoder'in window))throw Error('novideo');
  const[w,h]=FMT[S.fmt],k=V.q/Math.min(w,h),W=Math.round(w*k/2)*2,H=Math.round(h*k/2)*2,[a,b]=span(),fps=V.fps,n=Math.floor((b-a)*fps);
  const codec=au?1:await M.getFirstEncodableVideoCodec(['avc','hevc','vp9','av1'],{width:W,height:H,bitrate:rate()});if(!codec)throw Error('novideo');
  if(!await M.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:44100,bitrate:192000}))(await import('./aac.mjs')).registerAacEncoder();
  const c=mk(au?1:W,au?1:H),z=new Viz(c),e=new Ear2(ear);z.lod=1.7;$('rbox').replaceChildren(...(au?[]:[c]));c.style.cssText='display:block;margin:0 auto 12px;max-width:100%;max-height:42dvh;border-radius:14px';
  const target=NAT?new M.StreamTarget(new WritableStream({write(x){if(NAT.write(x.position,b64(x.data))!=='ok')throw Error('disk')}}),{chunked:true,chunkSize:1<<20}):new M.BufferTarget();
  if(NAT&&NAT.begin()!=='ok')throw Error('disk');
  const out=new M.Output({format:new M.Mp4OutputFormat({fastStart:NAT?false:'in-memory'}),target}),vs=au?null:new M.CanvasSource(c,{codec,bitrate:rate(),keyFrameInterval:2}),as=new M.AudioBufferSource({codec:'aac',bitrate:192000});
  if(vs)out.addVideoTrack(vs,{frameRate:fps});out.addAudioTrack(as);await out.start();
  const B=ear.buf,sr=B.sampleRate,nc=Math.min(2,B.numberOfChannels),end=Math.floor(b*sr),st=Math.floor(a*sr);let ap=st,ui=0;const len=b-a,fi=a>.05&&cut.fi?.6:.01,fo=b<ear.dur-.05&&cut.fo?1.2:.03;
  const sound=async to=>{while(ap<to){const m=Math.min(sr,end-ap);if(m<=0)return;const x=new AudioBuffer({length:m,numberOfChannels:nc,sampleRate:sr});for(let q=0;q<nc;q++){const s=B.getChannelData(q).slice(ap,ap+m);for(let i=0;i<m;i++){const t=(ap-st+i)/sr;if(t<fi)s[i]*=t/fi;if(t>len-fo)s[i]*=Math.max(0,(len-t)/fo)}x.copyToChannel(s,q)}ap+=m;await as.add(x)}};
  try{if(!au)for(let i=0;i<n;i++){if(cancel)throw Error('cancel');const t=i/fps;if(st+t*sr>=ap)await sound(ap+1);z.draw(S,e.at(a+t,S),a-cut.a+t,{time:a-cut.a+t,prog:t/len,abs:a+t,ly:lyT,plan:S.hit==='off'?null:beatPlan(ear),fade:Math.min(1,t/.5,(len-t)/.7)});await vs.add(t,1/fps);
      const p=performance.now();if(p-ui>150){ui=p;const v=Math.floor(i/n*100);$('pc').textContent=v+'%';$('bar').firstChild.style.width=v+'%';await new Promise(r=>setTimeout(r))}}
    await sound(end);await out.finalize()}catch(x){await out.cancel().catch(()=>{});NAT?.abort();throw x}
  if(NAT){const r=NAT[au?'endAudio':'end']((name||'puls').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,50)||'puls');if(!r.startsWith('ok'))throw Error('disk');return null}
  return new Blob([target.buffer],{type:au?'audio/mp4':'video/mp4'})}
class Ear2{constructor(e){Object.assign(this,e);this.sp=new Float32Array(BN);this.wv=new Float32Array(256);this.last=-1}}Ear2.prototype.at=Ear.prototype.at;Ear2.prototype.raw=Ear.prototype.raw;
$('oGo').onclick=async()=>{cancel=false;exporting=true;$('pc').textContent='0%';$('bar').firstChild.style.width=0;view('run');let L;navigator.wakeLock?.request('screen').then(l=>L=l,()=>{});
  try{blob=await record();if(url)URL.revokeObjectURL(url);url='';const v=$('rv'),au=kind==='audio';$('rh').textContent=au?'Музика готова':'Відео готове';v.style.height=au?'60px':'';if(NAT){v.hidden=true;$('rn').textContent=PC?(au?'Лежить у папці «Музика», підпапка «Пульс».':'Лежить у папці «Відео», підпапка «Пульс».'):au?'Лежить у папці Music/Пульс.':'Лежить у Галереї, папка Movies/Пульс.';$('sGo').textContent=PC?'Відкрити папку':'Надіслати'}else{url=URL.createObjectURL(blob);v.src=url;$('rn').textContent=`${(blob.size/1e6).toFixed(1)} МБ, ${au?'m4a':'mp4 зі звуком'}.`+(shareable('a.mp4')&&!saver?' Натисни «Зберегти», потім '+(au?'«Зберегти у Файли».':'«Зберегти відео», і воно буде у Фото.'):'');$('sGo').textContent='Зберегти'}view('res')}
  catch(e){console.warn(e);view('opt');toast({cancel:'Зупинено',novideo:'Цей браузер не вміє створювати відео. На iPhone онови iOS до 16.4 або новішої, на Android постав програму.',disk:'Не вдалося записати файл. Перевір, чи є вільне місце.'}[e.message]||'Відео не вийшло. Спробуй 720p і 30 кадрів.')}
  finally{exporting=false;L?.release().catch(()=>{})}};
const TOUCH=matchMedia('(pointer:coarse)').matches,asFile=n=>new File([blob],n,{type:blob.type}),shareable=n=>{try{return TOUCH&&!!navigator.canShare?.({files:[asFile(n)]})}catch{return false}};
$('sGo').onclick=async()=>{if(NAT){NAT.share();return}const n=(name||'puls').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,50)+(kind==='audio'?'.m4a':'.mp4');
  if(saver){try{await saver.save({filename:n,data:blob});toast('Збережено')}catch(e){console.warn(e);toast('Не збереглося. Спробуй коротше відео або 720p.')}}
  else if(shareable(n)){try{await navigator.share({files:[asFile(n)]})}catch(e){if(e.name!=='AbortError')toast('Не вийшло поділитися. Затисни відео пальцем і збережи.')}}
  else if(window.claude)toast('Тут зберегти не можна. Відкрий сторінку в Chrome або встанови програму для Android.');
  else{const a=el('a');a.href=url;a.download=n;a.click()}};

/* ---------- встановлення з сайту ---------- */
if(!NAT&&!window.claude&&/^https?:$/.test(location.protocol)&&document.querySelector('link[rel=manifest]')){navigator.serviceWorker?.register('sw.js').catch(()=>{});const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=navigator.standalone||matchMedia('(display-mode:standalone)').matches;if(ios&&!app&&!get('pulse-inst',0))setTimeout(()=>$('inst').hidden=false,2500)}
$('instX').onclick=()=>{$('inst').hidden=true;put('pulse-inst',1)};

/* ---------- старт ---------- */
const back=(k,id)=>{const d=get('pulse-'+k,null);if(!d)return;const i=new Image();i.onload=()=>{S[k]=i;S[id]++};i.src=d};back('photo','pid');back('cphoto','cid');
Promise.all(FONTS.map((f,i)=>document.fonts.load(fontOf(i,40),'ПриVL'))).then(()=>{fontsAt++;if(tab==='ready')draw()},()=>{});
icon();size();ear=new Ear(synth());cut.b=ear.dur;pos=5;reLy();$('td').textContent=fmt(ear.dur);draw();requestAnimationFrame(frame);
window.__p={goLive,endLive,onMedia,get live(){return live},S,set,open,get ear(){return ear},get cut(){return cut},get lyT(){return lyT},get LY(){return LY},get lv(){return lv},get ld(){return ld},listen,setLy,PRE,viz,V,record,look,PRE,setExp(v){exporting=v}};
}
