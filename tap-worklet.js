class TapProcessor extends AudioWorkletProcessor {
  constructor(options){ super(); this.sr=(options.processorOptions&&options.processorOptions.sr)||sampleRate;
    this.alpha=Math.exp(-2*Math.PI*250/this.sr); this.hpX=0; this.hpY=0;
    this.ring=new Float32Array(Math.round(this.sr*0.6)); this.w=0; this.cap=null; this.cool=0; this.noise=0.001; }
  process(inputs){ const x=inputs[0]&&inputs[0][0]; if(!x) return true; let s=0;
    for(let i=0;i<x.length;i++){ const hp=this.alpha*(this.hpY+x[i]-this.hpX); this.hpX=x[i]; this.hpY=hp; s+=hp*hp; this.ring[(this.w+i)%this.ring.length]=x[i]; }
    this.w=(this.w+x.length)%this.ring.length; this.port.postMessage({type:'rms',rms:Math.sqrt(s/x.length)});
    if(this.cap){ for(let i=0;i<x.length&&this.cap.n<this.cap.a.length;i++) this.cap.a[this.cap.n++]=x[i];
      if(this.cap.n>=this.cap.a.length){ const buf=this.cap.a.buffer.slice(0); this.port.postMessage({type:'tap',buf},[buf]); this.cap=null; this.cool=Math.round(this.sr*0.30/128)+1; } return true; }
    if(this.cool>0){ this.cool--; return true; }
    const rms=Math.sqrt(s/x.length); if(rms<Math.max(0.003,this.noise*2.5)) this.noise=0.92*this.noise+0.08*rms;
    if(rms>Math.max(0.003,this.noise*3.2)){ const pre=Math.round(this.sr*0.018), a=new Float32Array(Math.round(this.sr*0.6));
      for(let i=0;i<pre;i++) a[i]=this.ring[(this.w-x.length-pre+i+this.ring.length*2)%this.ring.length];
      let n=pre; for(let i=0;i<x.length&&n<a.length;i++) a[n++]=x[i]; this.cap={a,n}; }
    return true; }
}
registerProcessor('tap-processor', TapProcessor);
