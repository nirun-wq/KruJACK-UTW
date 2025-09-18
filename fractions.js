
// src/fractions.js — fraction utilities + generators + number line drawing
export class Fraction {
  constructor(n, d) {
    if (d === 0) throw new Error("Denominator must be nonzero");
    this.n = n; this.d = d;
    if (this.d < 0) { this.n = -this.n; this.d = -this.d; } // normalize
    this.reduce();
  }
  static fromMixed(w, n, d) {
    const sign = w < 0 ? -1 : 1;
    const absw = Math.abs(w);
    const totalN = sign * (absw * d + n);
    return new Fraction(totalN, d);
  }
  clone(){ return new Fraction(this.n, this.d); }
  gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b]} return a||1; }
  lcm(a,b){ return Math.abs(a*b)/this.gcd(a,b); }
  reduce(){ const g=this.gcd(this.n,this.d); this.n/=g; this.d/=g; return this; }
  value(){ return this.n/this.d; }
  toString(){ return `${this.n}/${this.d}`; }
  toMixed(){
    const sign = this.n<0?-1:1;
    const an = Math.abs(this.n);
    const w = Math.trunc(an/this.d);
    const r = an%this.d;
    return {w: sign*w, n:r, d:this.d};
  }
  static compare(a,b){
    const left = a.n * b.d;
    const right = b.n * a.d;
    if (left > right) return 1;
    if (left < right) return -1;
    return 0;
  }
}

function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function randPick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

export function genSameDen(level='std'){
  const maxD = level==='easy'?9: (level==='hard'?18:12);
  const d = randInt(2, maxD);
  let a = randInt(level==='easy'?-3:-9, level==='hard'?20:12);
  let b = randInt(level==='easy'?-3:-9, level==='hard'?20:12);
  if (a===b) b += 1;
  const f1 = new Fraction(a, d);
  const f2 = new Fraction(b, d);
  return {type:'sameDen', f1, f2};
}

export function genSameNum(level='std'){
  const n = randInt(level==='easy'?-3:-9, level==='hard'?20:12);
  let d1 = randInt(2, level==='easy'?9: (level==='hard'?24:16));
  let d2 = randInt(2, level==='easy'?9: (level==='hard'?24:16));
  if (d1===d2) d2 += 1;
  const f1 = new Fraction(n, d1);
  const f2 = new Fraction(n, d2);
  return {type:'sameNum', f1, f2};
}

export function genGeneral(level='std'){
  // positives to emphasize cross-multiply
  let d1 = randInt(2, level==='hard'?30:16);
  let d2 = randInt(2, level==='hard'?30:16);
  let n1 = randInt(1, Math.max(3, d1 + (level==='hard'?10:4)));
  let n2 = randInt(1, Math.max(3, d2 + (level==='hard'?10:4)));
  const f1 = new Fraction(n1, d1);
  const f2 = new Fraction(n2, d2);
  return {type:'general', f1, f2};
}

export function genMixed(level='std'){
  const w1 = randInt(level==='easy'?0:-2, level==='hard'?6:3);
  const w2 = randInt(level==='easy'?0:-2, level==='hard'?6:3);
  const d1 = randInt(2, 12), d2 = randInt(2, 12);
  let n1 = randInt(1, d1-1), n2 = randInt(1, d2-1);
  const f1 = Fraction.fromMixed(w1, n1, d1);
  const f2 = Fraction.fromMixed(w2, n2, d2);
  return {type:'mixed', f1, f2, mixed:true, m1:{w:w1,n:n1,d:d1}, m2:{w:w2,n:n2,d:d2}};
}

export function genSigned(level='std'){
  const make = () => {
    const sign1 = randPick([1,-1]);
    const sign2 = randPick([1,-1]);
    const d1 = randInt(2, level==='hard'?18:12), d2 = randInt(2, level==='hard'?18:12);
    const n1 = sign1 * randInt(1, d1+ (level==='hard'?8:3));
    const n2 = sign2 * randInt(1, d2+ (level==='hard'?8:3));
    return {f1:new Fraction(n1,d1), f2:new Fraction(n2,d2)};
  };
  const {f1,f2} = make();
  if (Fraction.compare(f1,f2)===0) return genSigned(level);
  return {type:'signed', f1, f2};
}

export function genSort(level='std'){
  const k = randInt(4,6);
  const arr = [];
  for(let i=0;i<k;i++){
    const d = randInt(2, level==='hard'?24:14);
    const n = randInt(level==='easy'?1:-8, level==='hard'? d+12: d+4);
    arr.push(new Fraction(n,d));
  }
  return {type:'sort', items:arr};
}

export function drawNumberLine(canvas, frs){
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (!frs || frs.length===0) return;

  const vals = frs.map(f=>f.value());
  let minv = Math.min(...vals, 0), maxv = Math.max(...vals, 1);
  if (minv===maxv){ minv-=1; maxv+=1; }
  const pad = 0.1*(maxv-minv);
  minv -= pad; maxv += pad;

  const W = canvas.width, H = canvas.height;
  const y = H*0.6;
  const mapx = (v)=> 20 + (W-40)*( (v-minv)/(maxv-minv) );

  ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(20,y); ctx.lineTo(W-20,y); ctx.stroke();

  [0,1].forEach(t=>{
    if (t>=minv && t<=maxv){
      const x = mapx(t);
      ctx.beginPath(); ctx.moveTo(x, y-10); ctx.lineTo(x, y+10); ctx.stroke();
      ctx.fillStyle = "#333"; ctx.textAlign = "center"; ctx.fillText(t.toString(), x, y+24);
    }
  });

  frs.forEach((f,i)=>{
    const x = mapx(f.value());
    ctx.fillStyle = "#0b57d0";
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#0b57d0";
    ctx.textAlign = "center";
    ctx.fillText(f.toString(), x, y-12 - (i%2)*16);
  });
}
