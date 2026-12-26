// Worker: finds where each word is sung. Voice separation (Spleeter, MIT) -> speech encoder
// (Zipformer-ru by Alpha Cephei, Apache 2.0) -> forced alignment of the known lyrics.
import * as ort from './ort.js';
const say=(stage,p)=>postMessage({stage,p});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
async function get(url,done,total){
  const r=await fetch(new URL(url,import.meta.url));if(!r.ok)throw Error(url+' '+r.status);
  if(!r.body){const b=new Uint8Array(await r.arrayBuffer());done(b.length);return b}
  const rd=r.body.getReader(),out=new Uint8Array(total);let n=0,extra=[];
  for(;;){const{value,done:d}=await rd.read();if(d)break;if(n+value.length>total)throw Error('size '+url);out.set(value,n);n+=value.length;done(value.length)}
  return out.subarray(0,n);
}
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
/* ---- Kaldi log-mel features ---- */
function fbank(x){
  const NF=512,W=400,S=160,T=Math.floor((x.length+S/2)/S),M=80,fft=FFT(NF),win=new Float32Array(W),out=new Float32Array(T*M),mel=f=>1127*Math.log(1+f/700),lo=mel(20),d=(mel(7600)-lo)/(M+1),fl=[],re=new Float32Array(NF),im=new Float32Array(NF),b=new Float32Array(W);
  for(let i=0;i<W;i++)win[i]=(.5-.5*Math.cos(2*Math.PI*i/(W-1)))**.85;
  for(let m=0;m<M;m++){const l=lo+m*d,w=[];for(let k=0;k<NF/2;k++){const z=mel(k*16000/NF);if(z>l&&z<l+2*d)w.push(k,z<=l+d?(z-l)/d:(l+2*d-z)/d)}fl.push(w)}
  for(let t=0;t<T;t++){const o=t*S+S/2-W/2;let mean=0;
    for(let i=0;i<W;i++){let q=o+i;if(q<0)q=-q-1;if(q>=x.length)q=2*x.length-1-q;b[i]=x[q]||0;mean+=b[i]}mean/=W;for(let i=0;i<W;i++)b[i]-=mean;
    re.fill(0);im.fill(0);for(let i=W-1;i>0;i--)re[i]=(b[i]-.97*b[i-1])*win[i];re[0]=b[0]*.03*win[0];fft(re,im);
    for(let m=0;m<M;m++){let e=0;const w=fl[m];for(let j=0;j<w.length;j+=2){const k=w[j];e+=w[j+1]*(re[k]*re[k]+im[k]*im[k])}out[t*M+m]=Math.log(Math.max(e,1.1920929e-7))}}
  return[out,T];
}
/* ---- text to model units ---- */
const UA={'є':'е','і':'и','ї':'йи','ґ':'г','и':'ы','е':'э',"'":'ъ','’':'ъ'},MULTI=[['tsch','ч'],['shch','щ'],['sch','ш'],['ough','о'],['ch','ч'],['sh','ш'],['th','з'],['ph','ф'],['ck','к'],['ee','и'],['oo','у'],['ei','ай'],['ie','и'],['eu','ой'],['äu','ой'],['qu','кв'],['wh','в'],['zh','ж'],['kh','х'],['ya','я'],['yu','ю'],['ts','ц']],LAT=Object.fromEntries([...'abcdefghijklmnopqrstuvwxyzäöüßéèáíóúñłışçğ'].map((c,i)=>[c,[...'абкдэфгхиджклмнопкрстувв'].length&&['а','б','к','д','э','ф','г','х','и','дж','к','л','м','н','о','п','к','р','с','т','у','в','в','кс','и','з','э','ё','ю','с','э','э','а','и','о','у','нь','л','ы','ш','ч','г'][i]]));
function norm(line){
  let s=line.toLowerCase();const ua=/[іїєґ]/.test(s);
  return s.split(/\s+/).map(w=>{if(ua)w=Array.from(w,c=>UA[c]??c).join('');if(/[a-zäöüß]/.test(w)){for(const[a,b]of MULTI)w=w.replaceAll(a,b);w=Array.from(w,c=>LAT[c]??c).join('')}return w.replace(/ё/g,V.has('ё')?'ё':'е').replace(/[^а-яёъ]/g,'')});
}
let V=new Map();
function bpe(word){
  let p=['▁',...word];
  for(;;){let best=1e9,at=-1;for(let i=0;i+1<p.length;i++){const id=V.get(p[i]+p[i+1]);if(id!==undefined&&id<best){best=id;at=i}}if(at<0)break;p.splice(at,2,p[at]+p[at+1])}
  return p.map(x=>V.get(x)).filter(x=>x!==undefined);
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
onmessage=async({data:{L,R,lines,hear}})=>{try{
  const F={'ort.wasm':11815498,'voice.onnx':26238864,'enc.onnx':25090964,'dec.onnx':1307950,'join.onnx':259572},sum=Object.values(F).reduce((a,b)=>a+b);let got=0;
  const load=n=>get(n,k=>{got+=k;say('load',Math.min(1,got/sum))},F[n]);
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=await load('ort.wasm');
  const open=async n=>ort.InferenceSession.create(await load(n),{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  const [vb,eb,dc,jn,tk]=[await load('voice.onnx'),await load('enc.onnx'),await open('dec.onnx'),await open('join.onnx'),await(await fetch(new URL('tokens.txt',import.meta.url))).text()];
  for(const l of tk.split('\n')){const i=l.lastIndexOf(' ');if(i>0)V.set(l.slice(0,i),+l.slice(i+1))}
  let s=await ort.InferenceSession.create(vb,{executionProviders:['wasm']});
  const[g,v,x]=await separate(L,R,s);await s.release();
  /* encoder in overlapping windows, 25 frames a second */
  const[fb,TF]=fbank(g),W=1800,HOP=1400,T=Math.floor(TF/4),E=new Float32Array(T*512);
  s=await ort.InferenceSession.create(eb,{executionProviders:['wasm']});
  for(let t=0;;t+=HOP){
    const q=new Float32Array(W*80).fill(-15.9);q.set(fb.subarray(t*80,Math.min(TF,t+W)*80));
    const r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',q,[1,W,80]),[s.inputNames[1]]:new ort.Tensor('int64',BigInt64Array.of(BigInt(W)),[1])}),o=r[s.outputNames[0]],n=o.dims[1];
    for(let k=t?50:0;k<n&&t/4+k<T;k++)E.set(o.data.subarray(k*512,k*512+512),(t/4+k)*512);
    say('listen',Math.min(1,(t+W)/TF));if(t+W>=TF)break;
  }
  await s.release();
  if(hear){ // no lyrics given: write down what is heard, greedily, with a nudge against silence
    const got=[];let c1=0,c2=0,d=null;const inv=new Map([...V].map(([k,i])=>[i,k]));
    for(let t=0;t<T;t++){
      if(!d)d=(await dc.run({[dc.inputNames[0]]:new ort.Tensor('int64',BigInt64Array.of(BigInt(c1),BigInt(c2)),[1,2])}))[dc.outputNames[0]].data.slice();
      const q=(await jn.run({[jn.inputNames[0]]:new ort.Tensor('float32',E.slice(t*512,t*512+512),[1,512]),[jn.inputNames[1]]:new ort.Tensor('float32',d,[1,512])}))[jn.outputNames[0]].data;
      let b=0,m=q[0]-hear;for(let k=1;k<q.length;k++)if(q[k]>m){m=q[k];b=k}
      if(b&&!/^</.test(inv.get(b)||'<')){got.push([t*.04,inv.get(b)]);c1=c2;c2=b;d=null}
      if(t%50===0)say('match',t/T);
    }
    const words=[];for(const[t,p]of got){if(p[0]==='▁'||!words.length)words.push({t,e:t,s:p.replace('▁','')});else{const w=words[words.length-1];w.s+=p;w.e=t}}
    const heard=[];for(const w of words){if(!w.s)continue;const l=heard[heard.length-1];if(l&&w.t-l.e<.75&&l.w.length<6)l.s+=' '+w.s,l.w.push(w.t),l.e=w.e;else heard.push({s:w.s,w:[w.t],e:w.e})}
    postMessage({heard:heard.filter(l=>l.s.length>2)});return;
  }
  /* does it sound like words? chance of any token, no context */
  const d0=(await dc.run({[dc.inputNames[0]]:new ort.Tensor('int64',new BigInt64Array(2),[1,2])}))[dc.outputNames[0]].data,ev=new Float32Array(T),talk=new Float32Array(T);
  for(let a=0;a<T;a+=256){const n=Math.min(256,T-a),d=new Float32Array(n*512);for(let i=0;i<n;i++)d.set(d0,i*512);
    const o=(await jn.run({[jn.inputNames[0]]:new ort.Tensor('float32',E.slice(a*512,(a+n)*512),[n,512]),[jn.inputNames[1]]:new ort.Tensor('float32',d,[n,512])}))[jn.outputNames[0]],K=o.dims[1],q=o.data;
    for(let i=0;i<n;i++){let m=-1e9,z=0;for(let k=0;k<K;k++)m=Math.max(m,q[i*K+k]);for(let k=0;k<K;k++)z+=Math.exp(q[i*K+k]-m);ev[a+i]=1-Math.exp(q[i*K]-m)/z}}
  for(let t=0;t<T;t++)talk[t]=[...ev.subarray(Math.max(0,t-37),t+38)].sort((a,b)=>b-a).slice(0,4).reduce((a,b)=>a+b,0)/4;
  const[vo,pen]=voiced(v,x,T,talk),sure=talk.reduce((n,z)=>n+(z>.4),0)>200;
  /* tokens */
  const ids=[],where=[],start=new Set();lines.forEach((l,i)=>{start.add(ids.length);norm(l).forEach((w,k)=>{const b=w?bpe(w):[];b.forEach((id,z)=>{ids.push(id);where.push([i,k,z])})})});
  const U=ids.length;if(!U||U>=T)throw Error('no text');start.add(U);
  const ctx=[0,0,...ids],Y=new BigInt64Array((U+1)*2);for(let u=0;u<=U;u++){Y[u*2]=BigInt(ctx[u]);Y[u*2+1]=BigInt(ctx[u+1])}
  const D=(await dc.run({[dc.inputNames[0]]:new ort.Tensor('int64',Y,[U+1,2])}))[dc.outputNames[0]].data;
  /* Viterbi in a band around the share of singing heard so far. Each state also counts the frames since its
     last token (up to KM): a token that comes too soon costs extra, so words cannot pile up where the voice is unclear. */
  const VT=vo.reduce((a,b)=>a+b,0)||1,avg=VT/U,half=Math.max(120,U*.6),lam=.03,KM=clamp(Math.round(avg*.5),1,6),hard=Math.min(2,KM-1),N1=KM+1;
  const soon=Float64Array.from({length:N1},(_,k)=>k<hard?1e9:k>=KM?0:2.4*(1-k/KM));
  let A=new Float64Array((U+1)*N1).fill(-1e18),A2=new Float64Array((U+1)*N1);A[KM]=0;const bk=Array(T);let heard=0;
  for(let t=0;t<T;t++){
    heard+=vo[t];const mid=heard/VT*U,act=[],top=new Float64Array(U+1).fill(-1e18),arg=new Uint8Array(U+1);
    for(let u=Math.max(0,Math.ceil(mid-half));u<=Math.min(U,mid+half);u++){let any=false;for(let k=0;k<N1;k++){const z=A[u*N1+k];if(z>-1e17){any=true;if(z-soon[k]>top[u]&&soon[k]<1e8){top[u]=z-soon[k];arg[u]=k}}}if(any)act.push(u)}
    A2.fill(-1e18);const b0=act[0]||0,ptr=new Uint8Array((U+1-b0)*2);bk[t]=[b0,ptr];
    let q=null,K=0;
    if(pen[t]<10&&act.length){const n=act.length,e=new Float32Array(n*512),d=new Float32Array(n*512),fr=E.subarray(t*512,t*512+512);act.forEach((u,i)=>{e.set(fr,i*512);d.set(D.subarray(u*512,u*512+512),i*512)});
      const o=(await jn.run({[jn.inputNames[0]]:new ort.Tensor('float32',e,[n,512]),[jn.inputNames[1]]:new ort.Tensor('float32',d,[n,512])}))[jn.outputNames[0]];K=o.dims[1];q=o.data}
    act.forEach((u,i)=>{
      let bl=0,em=-1e18;const edge=start.has(u);
      if(q){let m=-1e9,z=0;for(let k=0;k<K;k++)if(q[i*K+k]>m)m=q[i*K+k];for(let k=0;k<K;k++)z+=Math.exp(q[i*K+k]-m);const lz=m+Math.log(z);bl=vo[t]?q[i*K]-lz-(edge?lam*(sure?Math.min(1,talk[t]/.25):1):0):edge?0:-lam*1.5;if(u<U)em=q[i*K+ids[u]]-lz-pen[t]}
      else if(!edge)bl=-lam*1.5;
      for(let k=0;k<KM;k++)A2[u*N1+k+1]=A[u*N1+k]+bl;                       // wait
      const st=A[u*N1+KM]+bl;if(st>A2[u*N1+KM]){A2[u*N1+KM]=st;ptr[(u-b0)*2]=1}  // stay in the last counter
      if(u<U&&em>-1e17&&top[u]>-1e17){A2[(u+1)*N1]=top[u]+em;ptr[(u+1-b0)*2+1]=arg[u]}
    });
    [A,A2]=[A2,A];if(t%40===0)say('match',t/T);
  }
  let u=U,k=0;for(let j=1;j<N1;j++)if(A[U*N1+j]>A[U*N1+k])k=j;if(A[U*N1+k]<-1e17)throw Error('path');const at=new Float64Array(U);
  for(let t=T-1;t>=0;t--){const[b0,ptr]=bk[t];if(k===0){const j=ptr[(u-b0)*2+1];at[--u]=t*.04;k=j}else if(k===KM&&ptr[(u-b0)*2]);else k--}
  const res=lines.map(l=>({w:l.trim().split(/\s+/).map(()=>null),e:0}));
  where.forEach(([i,k,z],j)=>{if(!z)res[i].w[k]=at[j];res[i].e=at[j]});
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
  let von=[];for(let t=0;t<T;t+=5)von.push(vo[t]);
  postMessage({res,von,fixed,weak});
}catch(e){postMessage({err:String(e?.message||e)})}};
