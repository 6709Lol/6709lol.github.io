// Worker: hears songs in ten languages, Ukrainian first. Voice separation (Spleeter, MIT) -> NVIDIA NeMo
// multilingual FastConformer CTC (CC-BY-4.0, int8 by k2-fsa/sherpa-onnx) -> words with times, or alignment of known lyrics.
import * as ort from './ort.js';
const say=(stage,p)=>postMessage({stage,p});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const PARTS=['p0','p1','p2','p3','p4'].map(n=>'uk/'+n+'.onnx'),SIZE=132445134;
async function get(url,done=()=>{},total=0){const r=await fetch(new URL(url,import.meta.url));if(!r.ok)throw Error(url+' '+r.status);if(!r.body||!total){const b=new Uint8Array(await r.arrayBuffer());done(b.length);return b}const rd=r.body.getReader(),out=new Uint8Array(total);let n=0;for(;;){const{value,done:d}=await rd.read();if(d)break;if(n+value.length>total)throw Error('size '+url);out.set(value,n);n+=value.length;done(value.length)}return out.subarray(0,n)}
/* the big model: beside the page, or from the site once and then kept on the device */
async function model(remote){
  const out=new Uint8Array(SIZE);let n=0;const got=k=>{n+=k;say('model',Math.min(1,n/SIZE))};let store=null;if(remote)try{store=await caches.open('puls-ear-uk1')}catch{}
  for(const p of PARTS){const url=remote?remote+p:new URL(p,import.meta.url).href;let r=store&&await store.match(url);const from=n;if(!r){r=await fetch(url);if(!r.ok)throw Error('model '+r.status);if(store){const b=await r.arrayBuffer();try{await store.put(url,new Response(b.slice(0)))}catch{}r=new Response(b)}}
    if(r.body){const rd=r.body.getReader();for(;;){const{value,done}=await rd.read();if(done)break;if(n+value.length>SIZE)throw Error('model size');out.set(value,n);got(value.length)}}else{const b=new Uint8Array(await r.arrayBuffer());out.set(b,n);got(b.length)}}
  if(n!==SIZE)throw Error('model size '+n);return out}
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
function clean(v,gap,isl){for(const[val,n]of[[0,gap],[1,isl]])for(let i=0;i<v.length;){let j=i;while(j<v.length&&v[j]===v[i])j++;if(v[i]===val&&j-i<n&&i>0)v.fill(1-val,i,j);i=j}return v}
function voiced(v,x,T,talk){
  // talk[t]: how surely the encoder hears words around t. Only trusted when it is strong somewhere in the song.
  const sure=talk.reduce((n,z)=>n+(z>.4),0)>200;
  const rms=a=>{const r=new Float32Array(T);for(let t=0;t<T;t++){let s=0;for(let i=0;i<640;i++){const q=a[t*640+i]||0;s+=q*q}r[t]=Math.sqrt(s/640)}return r.map((_,t)=>{let s=0;for(let k=-4;k<=4;k++)s+=r[t+k]||0;return s/9})};
  const a=rms(v),b=rms(x),p=[...a].sort((c,d)=>c-d)[Math.floor(T*.9)]||1;let lev,vo;
  // a dull recording leaves little clean voice: lower the bar until a plausible share of the song counts as singing
  for(const h of[.33,.24,.18]){lev=a.map((z,t)=>Math.min(z/(h*p),z/(.18*b[t]+1e-9)));vo=clean(Uint8Array.from(lev,(z,t)=>z>1||(sure&&talk[t]>.25&&z>.1)?1:0),12,20);if(vo.reduce((x,y)=>x+y,0)>.28*T)break}
  // loud synths leak into the voice track: long stretches with sound but no words count as a break, words may still go there at a price
  const mute=new Uint8Array(T);if(sure){for(let t=0;t<T;t++)mute[t]=vo[t]&&talk[t]<.09?1:0;clean(mute,25,1);for(let i=0;i<T;){let j=i;while(j<T&&mute[j]===mute[i])j++;if(mute[i]&&j-i<450)mute.fill(0,i,j);i=j}}
  return[vo.map((q,t)=>q&&!mute[t]?1:0),Float32Array.from(vo,(q,t)=>mute[t]?2:q?0:clamp(14*(1-lev[t]),3,10))]; // [singing, price of putting a word here]
}

/* ---- NeMo log-mel: slaney filters, per-feature normalisation ---- */
const MEL=(()=>{const f=h=>h<1000?h*3/200:15+Math.log(h/1000)/(Math.log(6.4)/27),g=x=>x<15?x*200/3:1000*Math.exp(Math.log(6.4)/27*(x-15)),hi=f(8000),e=Array.from({length:82},(_,i)=>g(hi*i/81)),o=[];for(let i=0;i<80;i++){const w=[];for(let k=0;k<=256;k++){const h=k*31.25,v=Math.min((h-e[i])/(e[i+1]-e[i]),(e[i+2]-h)/(e[i+2]-e[i+1]))*2/(e[i+2]-e[i]);if(v>0)w.push(k,v)}o.push(w)}return o})();
function mel(x){const T=Math.floor(x.length/160)+1,fft=FFT(512),win=new Float32Array(512),re=new Float32Array(512),im=new Float32Array(512),o=new Float32Array(80*T);for(let i=0;i<400;i++)win[56+i]=.5-.5*Math.cos(2*Math.PI*i/399);
  for(let t=0;t<T;t++){const s=t*160-256;im.fill(0);for(let i=0;i<512;i++){const q=s+i;re[i]=q>=0&&q<x.length?(x[q]-(q?.97*x[q-1]:0))*win[i]:0}fft(re,im);for(let m=0;m<80;m++){let e=0;const w=MEL[m];for(let j=0;j<w.length;j+=2){const k=w[j];e+=w[j+1]*(re[k]*re[k]+im[k]*im[k])}o[m*T+t]=Math.log(e+5.9604645e-8)}}
  for(let m=0;m<80;m++){let a=0,b=0;const r=o.subarray(m*T,m*T+T);for(const v of r)a+=v;a/=T;for(const v of r)b+=(v-a)**2;b=Math.sqrt(b/Math.max(1,T-1))+1e-5;for(let t=0;t<T;t++)r[t]=(r[t]-a)/b}return[o,T]}
const LANG=['be','de','en','es','it','ru','uk','fr','hr','pl'],BLANK=2560,CYR=[0,5,6];
const guess=t=>{t=t.toLowerCase();const n=re=>(t.match(re)||[]).length;if(n(/ў/g))return'be';if(n(/[іїєґ]/g)>n(/[ыэъё]/g))return'uk';if(n(/[ыэъё]/g))return'ru';if(n(/[ąęłżźśćń]/g)>2)return'pl';if(n(/ß/g)||n(/[äöü]/g)>2||n(/\b(ich|und|nicht|der|die|das|ist)\b/g)>2)return'de';if(n(/\b(the|you|and|my|me|is|it)\b/g)>3)return'en';return''};
onmessage=async({data:{L,R,lines,lang,remote}})=>{try{
  const F={'ort.wasm':11815498,'voice.onnx':26238864},sum=11815498+26238864;let got=0;const load=n=>get(n,k=>{got+=k;say('load',Math.min(1,got/sum))},F[n]);
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=await load('ort.wasm');const vb=await load('voice.onnx'),TK=new TextDecoder().decode(await get('uk/tokens.txt')).split('\n').filter(l=>l.trim()).map(l=>l.slice(0,l.lastIndexOf(' ')));
  const big=await model(remote);
  let s=await ort.InferenceSession.create(vb,{executionProviders:['wasm']});const[g,v,x]=await separate(L,R,s);await s.release();
  s=await ort.InferenceSession.create(big,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  /* 80 ms frames, windows of 26 s with 3 s of overlap on each side */
  const n16=g.length,T2=Math.ceil(n16/1280),K=2561,LP=new Float32Array(T2*K).fill(-20);for(let t=0;t<T2;t++)LP[t*K+BLANK]=0;
  const WN=26*16000,HP=20*16000;for(let o=0;;o+=HP){const seg=g.subarray(o,Math.min(n16,o+WN));if(seg.length>3200){const[f,T]=mel(seg),r=(await s.run({[s.inputNames[0]]:new ort.Tensor('float32',f,[1,80,T]),[s.inputNames[1]]:new ort.Tensor('int64',BigInt64Array.of(BigInt(T)),[1])}))[s.outputNames[0]],n=r.dims[1];for(let k=o?37:0;k<n&&o/1280+k<T2;k++)LP.set(r.data.subarray(k*K,k*K+K),(o/1280+k)*K)}say('listen',Math.min(1,(o+WN)/n16));if(o+WN>=n16)break}
  await s.release();
  /* which language: how much sounding probability each block of the vocabulary gets */
  const mass=new Float64Array(10),ev=new Float32Array(T2);for(let t=0;t<T2;t++){const b=Math.exp(LP[t*K+BLANK]);ev[t]=1-b;if(b<.6)for(let l=0;l<10;l++){let m=0;for(let k=l*256;k<l*256+256;k++)m+=Math.exp(LP[t*K+k]);mass[l]+=m}}
  let li=LANG.indexOf(lang);if(li<0&&lines.length)li=LANG.indexOf(guess(lines.join('\n')));if(li<0){const txt=lines.join(' '),only=txt&&/[а-я]/i.test(txt)?CYR:txt?[1,2,3,4,7,8,9]:LANG.map((_,i)=>i);li=only.reduce((a,b)=>mass[b]>mass[a]?b:a)}
  const B0=li*256,B1=B0+256,tok=TK.slice(B0,B1),punct=new Set(tok.map((z,i)=>/^[.,?!\-]$/.test(z)||z==='<unk>'?i:-1));
  if(!lines.length){
    const words=[];let last=-1;for(let t=0;t<T2;t++){let b=0,m=-1e9;for(let k=0;k<256;k++)if(LP[t*K+B0+k]>m&&tok[k]!=='<unk>'){m=LP[t*K+B0+k];b=k}
      if(ev[t]<.42||m<-5.5){last=-1;continue}if(b===last)continue;last=b;const p=tok[b],T0=t*.08;if(p[0]==='▁'||!words.length){if(p==='▁'){words.push({t:T0,e:T0,s:''});continue}words.push({t:T0,e:T0,s:p.replace('▁','')})}else{const w=words[words.length-1];if(!/[^.,?!\-]/.test(w.s)){w.s='';w.t=T0}else if(T0-w.e>1.5&&!punct.has(b)&&w.s.length<3)w.t=T0;else if(T0-w.e>1.5&&!punct.has(b)){words.push({t:T0,e:T0,s:p});continue}w.s+=p;if(!punct.has(b))w.e=T0}}
    const heard=[];let fresh=true;for(const w of words){const end=/[.?!]$/.test(w.s),com=/,$/.test(w.s);w.s=w.s.replace(/[.,]+$/,'').replace(/^[.,?!\-]+/,'');if(!w.s){fresh=fresh||end;continue}const l=heard[heard.length-1];if(l&&!fresh&&w.t-l.e<.9&&l.w.length<6)l.s+=' '+w.s,l.w.push(w.t),l.e=w.e;else heard.push({s:w.s,w:[w.t],e:w.e});const n=heard[heard.length-1].w.length;fresh=end&&n>1||com&&n>3}
    postMessage({heard:heard.filter(l=>l.s.length>1),lang:LANG[li]});return}
  /* known lyrics: CTC forced alignment inside the block of that language */
  const T=T2*2,talk=new Float32Array(T),e2=Float32Array.from({length:T},(_,t)=>ev[t>>1]);for(let t=0;t<T;t++)talk[t]=[...e2.subarray(Math.max(0,t-37),t+38)].sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b,0)/8;
  const[vo,pen]=voiced(v,x,T,talk),V=new Map(tok.map((z,i)=>[z,i])),up=z=>z[0]==='▁'?'▁'+(z[1]||'').toUpperCase()+z.slice(2):z[0].toUpperCase()+z.slice(1),alt=tok.map(z=>V.get(up(z))??-1);
  const apo=V.has("'")?"'":V.has('’')?'’':'',split=w=>{w=w.replace(/[’ʼ`´']/g,apo).replace(/ё/g,V.has('ё')?'ё':'е');let p=['▁',...Array.from(w).filter(c=>V.has(c)&&!/[.,?!\-]/.test(c))];if(p.length<2)return[];for(;;){let best=1e9,at=-1;for(let i=0;i+1<p.length;i++){const d=V.get(p[i]+p[i+1]);if(d!==undefined&&d<best){best=d;at=i}}if(at<0)break;p.splice(at,2,p[at]+p[at+1])}return p.map(z=>V.get(z)).filter(z=>z!==undefined)};
  const ids=[],where=[],edge=new Set();lines.forEach((l,i)=>{edge.add(ids.length);l.trim().toLowerCase().split(/\s+/).forEach((w,k)=>split(w).forEach((d,z)=>{ids.push(d);where.push([i,k,z])}))});const U=ids.length;edge.add(U);if(!U||U*1.2>=T2)throw Error('no text');
  const N=2*U+1;let A=new Float64Array(N).fill(-1e18),A2=new Float64Array(N);const bk=Array(T2);A[0]=0;A[1]=-1e18;
  for(let t=0;t<T2;t++){const q=t*K,bl=LP[q+BLANK],sing=vo[t*2]||vo[t*2+1],pn=Math.min(8,Math.min(pen[t*2],pen[t*2+1]??9)*.8),ptr=new Uint8Array(N),wall=sing?Math.max(bl,-3.2):Math.max(bl,-.6),lo=Math.max(0,N-2*(T2-t)-1),hi=Math.min(N-1,2*t+1);A2.fill(-1e18);
    for(let j=lo;j<=hi;j++){let b=A[j],p=0;if(j>0&&A[j-1]>b){b=A[j-1];p=1}if(j&1&&j>1&&ids[j>>1]!==ids[(j>>1)-1]&&A[j-2]>b){b=A[j-2];p=2}if(b<-1e17)continue;let e;if(j&1){const d=ids[j>>1],a=alt[d];e=Math.max(LP[q+B0+d],a>=0?LP[q+B0+a]:-99,-9)-pn}else e=wall-(sing&&!edge.has(j>>1)?.25:0);A2[j]=b+e;ptr[j]=p}
    if(!t){A2.fill(-1e18);A2[0]=wall;A2[1]=Math.max(LP[q+B0+ids[0]],-9)-pn}bk[t]=ptr;[A,A2]=[A2,A];if(t%60===0)say('match',t/T2)}
  let j=A[N-1]>A[N-2]?N-1:N-2;if(A[j]<-1e17)throw Error('path');const at=new Float64Array(U);for(let t=T2-1;t>=0;t--){if(j&1)at[j>>1]=t*.08;j-=bk[t][j]}
  const res=lines.map(l=>({w:l.trim().split(/\s+/).map(()=>null),e:0}));
  where.forEach(([i,k,z],j)=>{if(!z)res[i].w[k]=at[j];res[i].e=at[j]+.1});
  /* safety net: lines still squeezed into too little singing are spread, with their neighbours, over the voice around them */
  const cum=new Float32Array(T+1);for(let t=0;t<T;t++)cum[t+1]=cum[t]+vo[t]*.04;
  const cv=s=>cum[clamp(Math.round(s/.04),0,T)],inv=c=>{let a=0,b=T;while(a<b){const m=(a+b)>>1;cum[m+1]<=c?a=m+1:b=m}return a*.04};
  const live=res.map((r,i)=>i).filter(i=>res[i].w.some(x=>x!=null)),beg=i=>res[i].w.find(x=>x!=null),syl=l=>(l.match(/[аеёиоуыэюяіїєaeiouyäöü]/gi)||[]).length+1;
  const n=live.length,Sy=live.map(i=>syl(lines[i])),P=live.map(i=>cv(beg(i)));P.push(cum[T]);let fixed=0,weak=-1;
  const rate=j=>(P[j+1]-P[j])/Sy[j],med=[...Sy.keys()].map(rate).sort((a,b)=>a-b)[n>>1]||.2,norm1=Math.min(med,cum[T]/Sy.reduce((a,b)=>a+b,0));
  for(let j=0;j<n;j++)if(rate(j)<norm1*.42){
    let a=j,b=j+1;const good=()=>(P[b]-P[a])/Sy.slice(a,b).reduce((x,y)=>x+y,0)>=norm1*.8;
    while(!good()&&(a>0||b<n)){const l=a>0?rate(a-1):-1,r=b<n?rate(b):-1;if(r>=l)b++;else a--}
    const tot=Sy.slice(a,b).reduce((x,y)=>x+y,0),c0=P[a],c1=P[b];let c=c0;
    for(let m=a;m<b;m++){const i=live[m],w=res[i].w,wt=w.map((_,q)=>syl(lines[i].trim().split(/\s+/)[q]||'')),ws=wt.reduce((x,y)=>x+y,0),d=(c1-c0)*Sy[m]/tot*.94;let z=c;P[m]=c;w.forEach((_,q)=>{w[q]=inv(z+.01);z+=d*wt[q]/ws});res[i].e=inv(z);c+=(c1-c0)*Sy[m]/tot;fixed++}
    if(weak<0)weak=beg(live[a]);
    j=b-1}
  /* a word torn away from its line by a long instrumental part goes back to it */
  for(const q of res){const w=q.w;for(let k=1;k<w.length;k++)if(w[k]!=null&&w[k-1]!=null&&w[k]-w[k-1]>3.2&&cv(w[k])-cv(w[k-1])<(w[k]-w[k-1])*.5){
    if(k<=w.length/2)for(let j=k-1;j>=0;j--)w[j]=w[j+1]-.32;else{for(let j=k;j<w.length;j++)w[j]=w[j-1]+.32;q.e=w[w.length-1]+.3}}}
  postMessage({res,fixed,weak,lang:LANG[li]});
}catch(e){postMessage({err:String(e?.message||e)})}};
