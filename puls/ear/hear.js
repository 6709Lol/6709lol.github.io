// Worker: hears songs in 25 languages, Ukrainian first. Voice separation (Spleeter, MIT) -> NVIDIA Parakeet TDT 0.6B v3
// (CC-BY-4.0, ONNX export by k2-fsa/sherpa-onnx, here packed to 4 bits and cut into eight pieces that run one after another,
// so only one piece is in memory at a time); Russian songs go to GigaAM v3 (MIT, same packing) -> words with times, or known lyrics laid over what was heard.
import * as ort from './ort.js';
const say=(stage,p)=>postMessage({stage,p});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const G=[[25000000,25000000,4109434],[25000000,22558084],[25000000,22558088],[25000000,22559323],[25000000,22559943],[25000000,22559943],[25000000,22559943],[25000000,22560005]],ONE={d:[11845274],j:[6355277]},ABC='abc',nm=(n,i)=>'big/'+n+ABC[i]+'.onnx';
const RU=[[25000000,25000000,6804523],[25000000,18060785],[25000000,18189517]],list=(p,a)=>a.flatMap((z,g)=>z.map((n,i)=>[nm(p+g,i),n])),size=l=>l.reduce((a,f)=>a+f[1],0);
const BIG=[...list('g',G),['big/da.onnx',ONE.d[0]],['big/ja.onnx',ONE.j[0]]],RUS=list('r',RU);
async function get(url,done=()=>{},total=0){const r=await fetch(new URL(url,import.meta.url));if(!r.ok)throw Error('fetch '+url+' '+r.status);if(!r.body||!total){const b=new Uint8Array(await r.arrayBuffer());done(b.length);return b}const rd=r.body.getReader(),out=new Uint8Array(total);let n=0;for(;;){const{value,done:d}=await rd.read();if(d)break;if(n+value.length>total)throw Error('size '+url);out.set(value,n);n+=value.length;done(value.length)}if(n!==total)throw Error('size '+url);return out}
/* the big model stays on the device: every finished part is kept, so a broken download goes on from where it stopped */
let store=null,base='',quiet=false,full=false;
async function fill(remote,FILES,tag){const SIZE=size(FILES);
  base=remote||new URL('.',import.meta.url).href;
  if(base.startsWith('app:')){/* PC: the shell keeps the parts on disk */quiet=true;const have=new Set(await(await fetch(base+'big/have')).json()),miss=FILES.filter(([f])=>!have.has(f.slice(4)));let n=SIZE-miss.reduce((a,f)=>a+f[1],0);for(const[f,z]of miss){say(tag,n/SIZE);for(let k=0;;k++)try{await get(base+f,()=>{},z);break}catch(e){if(k>2)throw e}n+=z}return}
  try{store=await caches.open('puls-ear-big1');caches.delete('puls-ear-uk1')}catch{store=null}
  let n=0;const todo=[];if(store)for(const[f,z]of FILES)if(await store.match(base+f))n+=z;else todo.push([f,z]);if(!store)return;if(!todo.length)return;
  say(tag,n/SIZE);for(const[f,z]of todo){const n0=n;for(let k=0;;k++)try{n=n0;const b=await get(base+f,q=>{n+=q;say(tag,n/SIZE)},z);try{await store.put(base+f,new Response(b))}catch{/* no room left: the rest is fetched as it is needed */full=true;return}break}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,1500*(k+1)))}}}
async function part(f,z,done){const r=store&&await store.match(base+f);if(r){const b=new Uint8Array(await r.arrayBuffer());if(b.length===z)return b;await store.delete(base+f)}return get(base+f,done,z)}
async function whole(n,sizes,done){const o=new Uint8Array(sizes.reduce((a,b)=>a+b,0));let at=0;for(let i=0;i<sizes.length;i++){o.set(await part(nm(n,i),sizes[i],done),at);at+=sizes[i]}return o}
/* ---- FFT ---- */
function FFT(N){
  const c=new Float32Array(N/2),s=new Float32Array(N/2),rv=new Uint32Array(N);let L=Math.log2(N);
  for(let i=0;i<N/2;i++){c[i]=Math.cos(2*Math.PI*i/N);s[i]=Math.sin(2*Math.PI*i/N)}
  for(let i=0;i<N;i++)rv[i]=(rv[i>>1]>>1)|((i&1)<<(L-1));
  return(re,im)=>{
    for(let i=0;i<N;i++){const j=rv[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let h=1;h<N;h<<=1){const st=N/(2*h);for(let i=0;i<N;i+=2*h)for(let k=0,m=0;k<h;k++,m+=st){const a=i+k,b=a+h,wr=c[m],wi=-s[m],xr=re[b]*wr-im[b]*wi,xi=re[b]*wi+im[b]*wr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi}}
  };
}
/* ---- voice separation, returns 16 kHz mono: boosted mix, voice, original ---- */
async function separate(L,R,ses){
  const N=4096,H=1024,F=1024,B=512,fft=FFT(N),win=new Float32Array(N),len=L.length,frames=Math.ceil(len/H)+1,cut=Math.floor(7700/44100*N);
  for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
  const G=new Float32Array(len+N),V=new Float32Array(len+N),X=new Float32Array(len+N),re=new Float32Array(N),im=new Float32Array(N);
  const blocks=Math.ceil(frames/B);
  for(let b=0;b<blocks;b++){
    const x=new Float32Array(2*B*F),S=new Float32Array(B*F*4),n=Math.min(B,frames-b*B);
    for(let i=0;i<n;i++){const o=(b*B+i)*H-N/2;
      for(let k=0;k<N;k++){const q=o+k,ok=q>=0&&q<len;re[k]=ok?L[q]*win[k]:0;im[k]=ok?R[q]*win[k]:0}
      fft(re,im);
      for(let k=0;k<F;k++){const m=(N-k)%N,a=(re[k]+re[m])/2,bb=(im[k]-im[m])/2,c=(im[k]+im[m])/2,d=(re[m]-re[k])/2,p=(i*F+k)*4;S[p]=a;S[p+1]=bb;S[p+2]=c;S[p+3]=d;x[i*F+k]=Math.hypot(a,bb);x[(B+i)*F+k]=Math.hypot(c,d)}}
    const y=(await ses.run({[ses.inputNames[0]]:new ort.Tensor('float32',x,[2,1,B,F])}))[ses.outputNames[0]].data;
    for(let i=0;i<n;i++){
      re.fill(0);im.fill(0);const o=(b*B+i)*H-N/2,xr=new Float32Array(cut),xi=new Float32Array(cut);
      for(let k=1;k<cut;k++){const e=i*F+k,p=e*4,ml=clamp(y[e]/(x[e]+1e-6),0,1),mr=clamp(y[B*F+e]/(x[B*F+e]+1e-6),0,1),vr=(S[p]*ml+S[p+2]*mr)/2,vi=(S[p+1]*ml+S[p+3]*mr)/2;xr[k]=(S[p]+S[p+2])/2;xi[k]=(S[p+1]+S[p+3])/2;const gr=.7*vr+.3*xr[k],gi=.7*vi+.3*xi[k];
        // inverse FFT of g + i*v, done as a conjugated forward FFT
        re[k]=gr-vi;im[k]=-(gi+vr);re[N-k]=gr+vi;im[N-k]=-(-gi+vr)}
      fft(re,im);for(let k=0;k<N;k++){const q=o+k;if(q>=0&&q<len){const w=win[k]/(1.5*N);G[q]+=re[k]*w;V[q]-=im[k]*w}}
    }
    say('voice',(b+1)/blocks);
  }
  for(let i=0;i<len;i++)X[i]=(L[i]+R[i])/2;
  const n16=Math.floor(len*16000/44100),rs=a=>{const o=new Float32Array(n16);for(let i=0;i<n16;i++){const p=i*2.75625,j=Math.floor(p),u=p-j,a0=a[j-1]||0,a1=a[j],a2=a[j+1]||0,a3=a[j+2]||0;o[i]=a1+.5*u*(a2-a0+u*(2*a0-5*a1+4*a2-a3+u*(3*(a1-a2)+a3-a0)))}return o};
  return[rs(G),rs(V),rs(X)];
}
/* ---- NeMo log-mel: slaney filters, per-feature normalisation ---- */
const MEL=(()=>{const f=h=>h<1000?h*3/200:15+Math.log(h/1000)/(Math.log(6.4)/27),g=x=>x<15?x*200/3:1000*Math.exp(Math.log(6.4)/27*(x-15)),hi=f(8000),e=Array.from({length:130},(_,i)=>g(hi*i/129)),o=[];for(let i=0;i<128;i++){const w=[];for(let k=0;k<=256;k++){const h=k*31.25,v=Math.min((h-e[i])/(e[i+1]-e[i]),(e[i+2]-h)/(e[i+2]-e[i+1]))*2/(e[i+2]-e[i]);if(v>0)w.push(k,v)}o.push(w)}return o})();
function mel(x){const T=Math.floor(x.length/160)+1,fft=FFT(512),win=new Float32Array(512),re=new Float32Array(512),im=new Float32Array(512),o=new Float32Array(128*T);for(let i=0;i<400;i++)win[56+i]=.5-.5*Math.cos(2*Math.PI*i/399);
  for(let t=0;t<T;t++){const s=t*160-256;im.fill(0);for(let i=0;i<512;i++){const q=s+i;re[i]=q>=0&&q<x.length?(x[q]-(q?.97*x[q-1]:0))*win[i]:0}fft(re,im);for(let m=0;m<128;m++){let e=0;const w=MEL[m];for(let j=0;j<w.length;j+=2){const k=w[j];e+=w[j+1]*(re[k]*re[k]+im[k]*im[k])}o[m*T+t]=Math.log(e+5.9604645e-8)}}
  for(let m=0;m<128;m++){let a=0,b=0;const r=o.subarray(m*T,m*T+T);for(const v of r)a+=v;a/=T;for(const v of r)b+=(v-a)**2;b=Math.sqrt(b/Math.max(1,T-1))+1e-5;for(let t=0;t<T;t++)r[t]=(r[t]-a)/b}return[o,T]}

/* ---- the same for GigaAM: 64 bands, plain log energy ---- */
const MEL64=(()=>{const m=h=>1127*Math.log(1+h/700),top=m(8000)/65,o=[];for(let i=0;i<64;i++){const w=[];for(let k=0;k<200;k++){const h=m(k*40)/top-i,v=Math.min(h,2-h);if(v>0)w.push(k,v)}o.push(w)}return o})();
function mel64(x){const T=Math.floor((x.length-400)/160)+1,o=new Float32Array(64*T),c=new Float32Array(200*201),q=new Float32Array(200*201),w=new Float32Array(400),P=new Float32Array(200),a=new Float32Array(201),b=new Float32Array(201);for(let k=0;k<200;k++)for(let n=0;n<=200;n++){c[k*201+n]=Math.cos(2*Math.PI*(k*n%400)/400);q[k*201+n]=Math.sin(2*Math.PI*(k*n%400)/400)}for(let i=0;i<400;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/400);
  for(let t=0;t<T;t++){const s=t*160;for(let n=1;n<200;n++){const u=x[s+n]*w[n],v=x[s+400-n]*w[400-n];a[n]=u+v;b[n]=u-v}a[200]=x[s+200]*w[200];for(let k=0;k<200;k++){let e=0,f=0;const r=k*201;for(let n=1;n<=200;n++){e+=a[n]*c[r+n];f+=b[n]*q[r+n]}P[k]=e*e+f*f}for(let m=0;m<64;m++){let e=0;const z=MEL64[m];for(let j=0;j<z.length;j+=2)e+=z[j+1]*P[z[j]];o[m*T+t]=Math.log(Math.max(e,1.1920929e-7))}}return[o,T]}
/* ---- languages ---- */
const AB={uk:'абвгґдеєжзиіїйклмнопрстуфхцчшщьюя',ru:'абвгдеёжзийклмнопрстуфхцчшщъыьэюя',de:'abcdefghijklmnopqrstuvwxyzäöüß',en:'abcdefghijklmnopqrstuvwxyz',pl:'abcdefghijklmnopqrstuvwxyząćęłńóśźż'};
const guess=t=>{t=t.toLowerCase();const n=re=>(t.match(re)||[]).length;const u=n(/[іїєґ]/g),r=n(/[ыэъё]/g);if(u||r)return u>r?'uk':'ru';if(n(/[а-я]/g)>20)return'ru';if(n(/[ąęłżźśćń]/g)>2)return'pl';if(n(/ß/g)||n(/[äöü]/g)>2||n(/\b(ich|und|nicht|der|die|das|ist)\b/g)>2)return'de';if(n(/\b(the|you|and|my|me|is|it)\b/g)>3)return'en';return''};
const BL=8192,flat=w=>w.toLowerCase().replace(/ё/g,'е').replace(/ґ/g,'г').replace(/[^\p{L}\p{N}]/gu,''),syl=w=>(w.match(/[аеёиоуыэюяіїєaeiouyäöüąęó]/gi)||[]).length||1;
onmessage=async({data:{L,R,lines,lang,remote,soft}})=>{try{
  const F={'ort.wasm':11815498,'voice.onnx':26238864},sum=11815498+26238864;let got=0;const load=n=>get(n,k=>{got+=k;say('load',Math.min(1,got/sum))},F[n]);
  ort.env.wasm.numThreads=self.crossOriginIsolated&&!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?Math.min(6,Math.max(1,Math.ceil((navigator.hardwareConcurrency||2)*.6))):1;ort.env.wasm.wasmBinary=await load('ort.wasm');const vb=await load('voice.onnx')
  const O={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,},open=b=>ort.InferenceSession.create(b,O);
  let s=await open(vb);const[g,v]=await separate(L,R,s);await s.release();
  /* pieces of up to 26 s, cut where the voice is quietest */
  const n16=g.length,cut=[0],Q=1600,en=new Float32Array(Math.ceil(n16/Q)+1);for(let i=0;i<n16;i++)en[i/Q|0]+=v[i]*v[i];
  while(n16-cut.at(-1)>26*16000){const a=cut.at(-1);let b=1/0,at=a+26*16000;for(let k=Math.ceil((a+15*16000)/Q);k<(a+25.5*16000)/Q;k++){const e=en[k-1]+en[k]*2+en[k+1];if(e<b){b=e;at=k*Q+Q/2}}cut.push(at)}cut.push(n16);
  const pk=[...en].sort((a,b)=>b-a)[Math.floor(en.length*.05)]||1e-9,S=[];for(let i=0;i+1<cut.length;i++)if(cut[i+1]-cut[i]>=4800)S.push([cut[i],cut[i+1]]);
  const table=async f=>JSON.parse(new TextDecoder().decode(await get('big/'+f))),stream=(L,tag)=>{let d=0;const z=size(L);return store&&!full||quiet?()=>{}:q=>{d+=q;say(tag,Math.min(1,d/z))}};
  /* the encoder, piece by piece, over all parts of the song */
  const encode=async(X,pre,sizes,net,p0,p1)=>{for(let k=0;k<sizes.length;k++){let b=await whole(pre+k,sizes[k],net);const m=await open(b);b=null;for(let i=0;i<X.length;i++){const q=X[i],inp={};for(const n of m.inputNames)inp[n]=q[n];const r=await m.run(inp);for(const n of m.outputNames)q[n]=r[n];say('listen',p0+(p1-p0)*(k+(i+1)/X.length)/sizes.length)}await m.release()}};
  const len=T=>new ort.Tensor('int64',BigInt64Array.of(BigInt(T)),[1]);
  const russian=async p0=>{await fill(remote,RUS,'rus');const TK=await table('ru.json'),X=S.map(([a,b])=>{const[f,T]=mel64(g.subarray(a,b));return{t:a/16000,features:new ort.Tensor('float32',f,[1,64,T]),feature_lengths:len(T)}}),out=[];await encode(X,'r',RU,stream(RUS,'rus'),p0,1);
    for(const q of X){const[,T,K]=q.log_probs.dims,d=q.log_probs.data;let last=-1;for(let t=0;t<T;t++){let y=0;for(let k=1;k<K;k++)if(d[t*K+k]>d[t*K+y])y=k;if(y!==last&&y!==K-1&&TK[y][0]!=='<')out.push({t:q.t+t*.04,s:TK[y]});last=y}}return out};
  const many=async(l0,probe)=>{await fill(remote,BIG,'model');const TK=await table('tokens.json'),net=stream(BIG,'model'),X=S.map(([a,b])=>{const[f,T]=mel(g.subarray(a,b));return{t:a/16000,audio_signal:new ort.Tensor('float32',f,[1,128,T]),length:len(T)}});
  const mask=l=>{const a=AB[l];if(!a)return null;const ok=new Set(a+a.toUpperCase()+"▁'’-.,?! ");return Uint8Array.from(TK,(t,i)=>i===BL||[...t].every(c=>ok.has(c))||l==='ru'&&t==='<unk>'?1:0)},i32=(a,d)=>new ort.Tensor('int32',Int32Array.from(a),d);
  let D,J;const heads=async()=>{D=await open(await whole('d',ONE.d,net));J=await open(await whole('j',ONE.j,net))},off=async()=>{await D.release();await J.release()};
  const pred=async(y,st)=>{const r=await D.run({targets:i32([y],[1,1]),target_length:i32([1],[1]),'states.1':st[0],'onnx::Slice_3':st[1]});return[r.outputs,[r.states,r['162']]]},z0=()=>new ort.Tensor('float32',new Float32Array(1280),[2,1,640]);
  const hear=async(X,l,p0)=>{const mk=mask(l),out=[];for(let i=0;i<X.length;i++){const H=X[i].outputs,T=H.dims[2],h=H.data;let[d,st]=await pred(BL,[z0(),z0()]),t=0,n=0;
      while(t<T){const f=new Float32Array(1024);for(let c=0;c<1024;c++)f[c]=h[c*T+t];const o=(await J.run({encoder_outputs:new ort.Tensor('float32',f,[1,1024,1]),decoder_outputs:d})).outputs.data;let y=BL,m=o[BL]-.7;for(let c=0;c<BL;c++)if(o[c]>m&&(!mk||mk[c])){m=o[c];y=c}let k=0;for(let c=1;c<5;c++)if(o[8193+c]>o[8193+k])k=c;
        if(y!==BL){const w=l==='ru'&&TK[y]==='<unk>'?'ё':TK[y];if(w[0]!=='<')out.push({t:X[i].t+t*.08,s:w});[d,st]=await pred(y,st);n++}else if(!k)k=1;if(n>8&&!k)k=1;if(k)n=0;t+=k}
      say('listen',p0+(1-p0)*(i+1)/X.length)}return out},read=k=>guess(k.map(z=>z.s).join('').replace(/▁/g,' '));
    /* which language? the part with most voice tells: Russian then goes to its own model */
    let first=-1;if(probe){const e=S.map(([a,b])=>{let z=0;for(let k=a/Q|0;k<b/Q;k++)z+=en[k]>pk*.05?1:0;return z});first=e.indexOf(Math.max(...e));await encode([X[first]],'g',G,net,0,S.length>1?.2:.88);await heads();const l=read(await hear([X[first]],'',S.length>1?.2:.88));await off();if(l==='ru'&&!soft)return'ru';l0=l}
    const rest=X.filter((_,i)=>i!==first);if(rest.length)await encode(rest,'g',G,net,first<0?0:.22,.88);await heads();let out=await hear(X,l0,.88);if(!l0&&(l0=read(out)))out=await hear(X,l0,.94);await off();lang0=l0;return out};
  let lang0=lang||(lines.length?guess(lines.join('\n')):''),tk;if(!S.length)throw Error('no voice');
  if(lang0==='ru')tk=await russian(0);else{tk=await many(lang0,!lang0);if(tk==='ru'){lang0='ru';tk=await russian(.1)}}const l0=lang0;
  const words=[];for(const{t,s}of tk){const p=/^[.,?!…:;]+$/.test(s);if(!p&&(s[0]==='▁'||!words.length)){if(s==='▁'){words.push({t,e:t,s:''});continue}words.push({t,e:t,s:s.replace(/▁/g,'')})}else if(words.length){const w=words.at(-1);if(!w.s)w.t=t;/* the first letter of a song is often heard too early, sometimes twice */if(!p&&w.s.length<3&&t-w.e>1.2){if(w.s.toLowerCase()===s.toLowerCase())w.s='';w.t=t}w.s+=s;if(!p)w.e=t}}
  for(let i=0;i+1<words.length;i++){const w=words[i],n=words[i+1];if(w.s.length<3&&n.t-w.e>1.3&&!/[.,?!]$/.test(w.s)&&(!i||w.t-words[i-1].e>1.3))w.t=w.e=n.t-.3}
  if(!lines.length){
    const heard=[];let fr=true;for(const w of words){const end=/[.?!…]$/.test(w.s),com=/,$/.test(w.s);w.s=w.s.replace(/[.,…:;]+$/,'').replace(/^[.,?!\-…]+/,'');if(!w.s)continue;const l=heard.at(-1);if(l&&!fr&&w.t-l.e<1.1&&l.w.length<6)l.s+=' '+w.s,l.w.push(w.t),l.e=w.e+.1;else heard.push({s:w.s,w:[w.t],e:w.e+.1});const n=heard.at(-1).w.length;fr=end&&n>1||com&&n>2}
    postMessage({heard:heard.filter(l=>l.s.length>1),lang:l0});return}
  /* known lyrics: letter by letter against what was heard, the rest is placed between by syllables */
  say('match',.1);const a=[],b=[],W=[];lines.forEach((l,i)=>l.trim().split(/\s+/).forEach((w,k)=>{const f=flat(w),q=W.push({i,k,n:f.length,y:syl(w),h:0,t:null})-1;for(let z=0;z<f.length;z++)a.push([f[z],q,z])}));
  for(const w of words){const f=flat(w.s);for(let z=0;z<f.length;z++)b.push([f[z],w.t+(w.e-w.t)*z/f.length,z])}
  const N=a.length,M=b.length;if(!N||!M)throw Error('no text');const bk=new Uint8Array((N+1)*(M+1)),near='аоуеиіїєяюыэaeiouy',sim=(p,q)=>p===q?2:near.includes(p)&&near.includes(q)?.2:-1.2;let A=new Float32Array(M+1),B=new Float32Array(M+1);
  for(let i=1;i<=N;i++){B[0]=0;for(let j=1;j<=M;j++){const d=A[j-1]+sim(a[i-1][0],b[j-1][0])+(a[i-1][2]===0&&b[j-1][2]===0?.6:0),u=A[j]-.35,l=B[j-1]-.35;let m=d,p=0;if(u>m){m=u;p=1}if(l>m){m=l;p=2}B[j]=m;bk[i*(M+1)+j]=p}[A,B]=[B,A]}
  for(let i=N,j=M;i>0&&j>0;){const p=bk[i*(M+1)+j];if(p===0){const[c,q,z]=a[i-1];if(c===b[j-1][0]){const w=W[q];w.h++;w.t=Math.max(0,b[j-1][1]-z*.05);w.z=z}i--;j--}else if(p===1)i--;else j--}
  let hit=0;for(const w of W){if(w.h<Math.max(1,w.n*.5)||w.n<2&&!w.h)w.t=null;else{if(w.z>0)w.t=Math.max(0,w.t);hit++}}
  /* a lone word far from its neighbours is a false friend */
  for(let i=1;i+1<W.length;i++)if(W[i].t!=null){const p=W.slice(0,i).findLast(x=>x.t!=null),n=W.slice(i+1).find(x=>x.t!=null);if(p&&n&&W[i].i===p.i&&W[i].i===n.i&&n.t-p.t<4&&(W[i].t<=p.t||W[i].t>=n.t))W[i].t=null}
  if(hit<W.length*.2)throw Error('match '+hit+'/'+W.length);
  const cum=new Float32Array(en.length+1);for(let i=0;i<en.length;i++)cum[i+1]=cum[i]+(en[i]>pk*.03?.1:.002);const cv=t=>cum[clamp(Math.round(t*10),0,en.length)],inv=c=>{let p=0,q=en.length;while(p<q){const m=(p+q)>>1;cum[m+1]<=c?p=m+1:q=m}return p*.1};
  for(let i=0;i<W.length;){if(W[i].t!=null){i++;continue}let j=i;while(j<W.length&&W[j].t==null)j++;const P=W[i-1],X=W[j];let lo=P?P.t+.16*P.y+.05:0,hi=X?X.t:n16/16000;if(hi<lo+.05*(j-i))lo=Math.max(P?P.t+.03:0,hi-.1*(j-i));let p=i,q=j;
    while(P&&p<q&&W[p].i===P.i){W[p].t=Math.min(lo,hi);lo=Math.min(hi,lo+.2*W[p].y);p++}let e=hi;while(X&&q>p&&W[q-1].i===X.i){q--;e=Math.max(lo,e-.2*W[q].y);W[q].t=e}
    if(q>p){const c0=cv(lo),c1=cv(e),tot=W.slice(p,q).reduce((z,w)=>z+w.y+(w.k?0:1),0);let c=0;for(let m=p;m<q;m++){if(!W[m].k)c+=.5;W[m].t=clamp(inv(c0+(c1-c0)*c/tot),lo,Math.max(lo,e));c+=W[m].y+(W[m].k?0:.5)}}i=j}
  for(let i=1;i<W.length;i++)W[i].t=Math.max(W[i].t,W[i-1].t+.04);
  const res=lines.map(()=>({w:[],e:0}));for(const w of W){const r=res[w.i];r.w[w.k]=w.t;r.e=w.t+.2*w.y}
  postMessage({res,hit:hit/W.length,lang:l0});
}catch(e){postMessage({err:String(e?.message||e)})}};
