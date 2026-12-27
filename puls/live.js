/* Наживо: слухає звук комп'ютера. Той самий інтерфейс at(t,S), що й Ear, але гучність підлаштовується на ходу */
class LiveEar{
  constructor(an,sr,gate=.0004){this.gate=gate;this.an=an;this.sr=sr;this.m=new Float32Array(N);this.lo=Array.from({length:BN},(_,i)=>36*Math.pow(9500/36,i/BN)/sr*N);this.lo.push(9500/sr*N);this.ref=new Float32Array(BN);this.sp=new Float32Array(BN);this.wv=new Float32Array(256);this.last=-1;this.top=0;this.avg=0;this.g=0;this.e=0;this.quiet=0}
  at(t,S){const dt=this.last<0?.016:Math.min(.1,Math.max(.001,t-this.last));this.last=t;this.an.getFloatTimeDomainData(this.m);let q=0;for(let i=0;i<N;i+=4)q+=this.m[i]*this.m[i];const loud=Math.sqrt(q/(N/4)),up=1-Math.exp(-dt*38),dn=1-Math.exp(-dt*mix(22,4.5,S.smooth));
    if(loud<this.gate){this.quiet+=dt;for(let i=0;i<BN;i++)this.sp[i]*=1-dn;this.g*=Math.exp(-dt*8);this.wv.fill(0);this.e+=.4*dt;return{sp:this.sp,wv:this.wv,b:this.g,e:this.e}}
    this.quiet=0;const r=this.raw(N/2/this.sr),fall=Math.exp(-dt*.09);let mx=0,low=0;for(let i=0;i<BN;i++){const z=r[i];this.ref[i]=z>this.ref[i]?this.ref[i]+(z-this.ref[i])*(this.ref[i]?Math.min(1,dt*9):1):this.ref[i]*fall;mx=Math.max(mx,this.ref[i]);if(i<15)low+=z*z}
    const pk=loud*1.6+1e-6;for(let i=0;i<BN;i++){let s=0,w=0;for(let j=Math.max(0,i-3);j<=Math.min(BN-1,i+3);j++){s+=this.ref[j];w++}const v=Math.pow(Math.min(1.35,r[i]/Math.max(s/w*.82,mx*.02,1e-5)),1.7)*.8;this.sp[i]+=(v-this.sp[i])*(v>this.sp[i]?up:dn)}
    low=Math.sqrt(low);this.top=low>this.top?mix(this.top,low,this.top?Math.min(1,dt*9):1):this.top*Math.exp(-dt*.08);const v=Math.min(1.25,low/(this.top*.92||1));this.avg+=(v-this.avg)*Math.min(1,dt*1.5);const h=cl((v-this.avg*.55)*1.55);this.g=h>this.g?mix(this.g,h,1-Math.exp(-dt*80)):this.g*Math.exp(-dt*8.4);this.e+=(.4+this.g*1.5)*dt;
    for(let i=0;i<256;i++)this.wv[i]=this.m[N-1024+i*4]*Math.min(3,.28/pk);return{sp:this.sp,wv:this.wv,b:this.g,e:this.e}}
}
/* Android: остання хвиля, яку зараз грає телефон (1024 відліки по байту) */
class PhoneWave{constructor(n){this.n=n}getFloatTimeDomainData(o){o.fill(0);let s='';try{s=atob(this.n.wave())}catch{}const k=Math.min(1024,s.length);for(let i=0;i<k;i++)o[512+i]=(s.charCodeAt(i)-128)/128}}
LiveEar.prototype.raw=Ear.prototype.raw;
