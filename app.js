
import {Fraction, genSameDen, genSameNum, genGeneral, genMixed, genSigned, genSort, drawNumberLine} from './fractions.js';

const el = (id)=>document.getElementById(id);
const $module=el('module'), $level=el('level'), $numItems=el('numItems');
const $start=el('start'), $practice=el('practice'), $report=el('report'), $config=el('config');
const $qnum=el('qnum'), $qtotal=el('qtotal'), $score=el('score');
const $question=el('question'), $choices=el('choices'), $feedback=el('feedback');
const $next=el('nextBtn'), $skip=el('skipBtn'), $explain=el('explainBtn');
const $again=el('again'), $toConfig=el('toConfig');
const $correctCount=el('correctCount'), $totalCount=el('totalCount'), $percent=el('percent'), $weak=el('weaknesses');
const $sortArea=el('sortArea'), $canvas=document.getElementById('numberLine');
const $reset=el('resetBtn');
const $langSel=document.getElementById('langSel');

let i18n = {
  th: {
    module: "เลือกโมดูล:", level:"ระดับ:", count:"จำนวนข้อ:",
    q:"ข้อที่", score:"คะแนน", summary:"สรุปผล", correct:"ถูก", of:"จาก",
    explain_sameDen:"ส่วนเท่ากัน เปรียบเทียบที่เศษ",
    explain_sameNum:"เศษเท่ากัน เปรียบเทียบที่ส่วน (ส่วนน้อยค่ามาก)",
    explain_general:"กรณีบวก ใช้คูณไขว้: เปรียบเทียบ ad กับ bc",
    explain_mixed:"จำนวนคละ: แปลงเป็นเศษเกิน หรือเทียบจำนวนเต็มก่อน",
    explain_signed:"ลบอยู่ซ้ายของ 0 บวกอยู่ขวา ใช้เส้นจำนวนช่วย",
    explain_sort:"เรียงซ้าย→ขวาบนเส้นจำนวน",
    correctMark:"ถูกต้อง ✔️", wrongMark:"ยังไม่ถูก ❌",
    tryTip:"ลองสังเกตค่าใกล้ 0, 1/2, 1 และตำแหน่งบนเส้นจำนวน"
  },
  en: {
    module: "Module:", level:"Level:", count:"Items:",
    q:"Q", score:"Score", summary:"Summary", correct:"Correct", of:"of",
    explain_sameDen:"Same denominator: compare numerators.",
    explain_sameNum:"Same numerator: smaller denominator → larger value.",
    explain_general:"Positives: use cross-multiply, compare ad vs bc.",
    explain_mixed:"Mixed numbers: convert to improper or compare wholes first.",
    explain_signed:"Negatives are left of 0; positives to the right. Use number line.",
    explain_sort:"Order left→right on the number line.",
    correctMark:"Correct ✔️", wrongMark:"Not yet ❌",
    tryTip:"Check distances to 0, 1/2, 1 and positions on the number line."
  }
};

function applyI18n(lang){
  document.querySelectorAll('[data-i18n]').forEach(n=>{
    const key = n.getAttribute('data-i18n');
    if (i18n[lang][key]) n.textContent = i18n[lang][key];
  });
  if (lang==='en'){
    document.getElementById('tip').textContent = i18n.en.tryTip;
  }else{
    document.getElementById('tip').textContent = i18n.th.tryTip;
  }
}

$langSel.addEventListener('change', ()=> applyI18n($langSel.value));
applyI18n('th');

let state = {
  items: [],
  idx: 0,
  score: 0,
  total: 10,
  module: 'general',
  level: 'std',
  log: [],
};

function saveProgress(){
  localStorage.setItem('frac-compare-progress', JSON.stringify({
    module: state.module, level: state.level, score: state.score, idx: state.idx, total: state.total
  }));
}
function loadProgress(){
  try{
    const s = JSON.parse(localStorage.getItem('frac-compare-progress')||'null');
    if (s) return s;
  }catch(e){}
  return null;
}

function fracHTML(f){
  return `<span class="frac"><span>${f.n}</span>/<span>${f.d}</span></span>`;
}
function renderQuestion(q){
  $choices.innerHTML=''; $feedback.textContent=''; $next.classList.add('hidden');
  $sortArea.classList.add('hidden'); $choices.classList.remove('hidden');
  if (q.type==='sort'){
    $question.innerHTML = $langSel.value==='en' ? `Order from least to greatest` : `เรียงลำดับจากน้อยไปมาก`;
    $choices.classList.add('hidden');
    $sortArea.classList.remove('hidden'); $sortArea.innerHTML='';
    q.items.forEach((f,i)=>{
      const div = document.createElement('div');
      div.className='draggable'; div.draggable=true; div.textContent = f.toString();
      $sortArea.appendChild(div);
    });
    enableDragSort($sortArea);
    drawNumberLine($canvas, q.items);
  } else {
    const A = q.f1, B = q.f2;
    const left = fracHTML(A), right = fracHTML(B);
    $question.innerHTML = `${left} ? ${right}`;
    ['>','<','='].forEach(sym=>{
      const btn = document.createElement('button');
      btn.textContent = sym;
      btn.addEventListener('click', ()=>checkCompare(q, sym));
      $choices.appendChild(btn);
    });
    drawNumberLine($canvas, [A,B]);
  }
}

function checkCompare(q, sym){
  let ans = null;
  const cmp = Fraction.compare(q.f1, q.f2);
  if (cmp>0) ans = '>';
  else if (cmp<0) ans = '<';
  else ans = '=';

  const ok = (sym===ans);
  const lang = $langSel.value;
  if (ok){
    state.score += 1;
    $feedback.innerHTML = (lang==='en'? i18n.en.correctMark : i18n.th.correctMark);
  }else{
    const wrong = (lang==='en'? i18n.en.wrongMark : i18n.th.wrongMark);
    $feedback.innerHTML = `${wrong} ${lang==='en'?'Answer:':'คำตอบที่ถูกคือ'} <b>${ans}</b>`;
  }
  state.log.push({type:q.type, ok});
  $score.textContent = state.score.toString();
  $next.classList.remove('hidden');
  saveProgress();
}

function checkSort(q){
  const children = Array.from($sortArea.children).map(d=>d.textContent);
  const sel = children.map(t=>{
    const [n,d] = t.split('/').map(Number);
    return new Fraction(n,d);
  });
  const sorted = [...q.items].sort(Fraction.compare);
  const ok = sel.length===sorted.length && sel.every((f,i)=>f.n===sorted[i].n && f.d===sorted[i].d);
  if (ok){
    state.score += 1;
    $feedback.innerHTML = ($langSel.value==='en'? i18n.en.correctMark : i18n.th.correctMark);
  }else{
    const tip = ($langSel.value==='en'? i18n.en.tryTip : i18n.th.tryTip);
    $feedback.innerHTML = ($langSel.value==='en'? i18n.en.wrongMark : i18n.th.wrongMark) + " " + tip;
  }
  state.log.push({type:q.type, ok});
  $score.textContent = state.score.toString();
  $next.classList.remove('hidden');
  saveProgress();
}

function enableDragSort(container){
  let dragEl = null;
  container.addEventListener('dragstart', e=>{
    dragEl = e.target;
    e.dataTransfer.effectAllowed='move';
  });
  container.addEventListener('dragover', e=>{
    e.preventDefault();
    const target = e.target.closest('.draggable');
    if (!target || target===dragEl) return;
    const rect = target.getBoundingClientRect();
    const before = (e.clientX - rect.left) < rect.width/2;
    container.insertBefore(dragEl, before? target : target.nextSibling);
  });
  container.addEventListener('drop', e=> e.preventDefault());
}

function explain(q){
  const lang = $langSel.value;
  const t = lang==='en'? i18n.en : i18n.th;
  if (q.type==='sameDen') $feedback.innerHTML = t.explain_sameDen;
  else if (q.type==='sameNum') $feedback.innerHTML = t.explain_sameNum;
  else if (q.type==='general') $feedback.innerHTML = t.explain_general;
  else if (q.type==='mixed') $feedback.innerHTML = t.explain_mixed;
  else if (q.type==='signed') $feedback.innerHTML = t.explain_signed;
  else if (q.type==='sort') $feedback.innerHTML = t.explain_sort;
}

function nextItem(){
  state.idx += 1;
  if (state.idx>=state.items.length){ finish(); return; }
  $qnum.textContent = (state.idx+1).toString();
  renderQuestion(state.items[state.idx]);
}

function skip(){
  $feedback.textContent = ($langSel.value==='en'?'Skipped':'ข้ามข้อแล้ว');
  state.log.push({type:state.items[state.idx].type, ok:false, skip:true});
  $next.classList.remove('hidden');
  saveProgress();
}

function finish(){
  $practice.classList.add('hidden');
  $report.classList.remove('hidden');
  $correctCount.textContent = state.score.toString();
  $totalCount.textContent = state.total.toString();
  const pct = Math.round(100*state.score/state.total);
  $percent.textContent = pct.toString();

  const byType = {};
  state.log.forEach(r=>{
    byType[r.type] ??= {ok:0, all:0};
    byType[r.type].all++;
    if (r.ok) byType[r.type].ok++;
  });
  const parts = Object.entries(byType).map(([k,v])=>{
    const p = Math.round(100*v.ok/v.all);
    return `<li>${k}: ${p}% (${v.ok}/${v.all})</li>`;
  });
  $weak.innerHTML = `<p class="muted">${$langSel.value==='en'?'By type:':'ภาพรวมรายประเภท'}</p><ul>${parts.join('')}</ul>`;
}

function buildSet(mod, level, n){
  const arr = [];
  for (let i=0;i<n;i++){
    if (mod==='sameDen') arr.push(genSameDen(level));
    else if (mod==='sameNum') arr.push(genSameNum(level));
    else if (mod==='general') arr.push(genGeneral(level));
    else if (mod==='mixed') arr.push(genMixed(level));
    else if (mod==='signed') arr.push(genSigned(level));
    else if (mod==='sort') arr.push(genSort(level));
  }
  return arr;
}

// UI wiring
document.getElementById('nextBtn').addEventListener('click', ()=>{
  if (state.items[state.idx].type==='sort' && !$feedback.textContent){
    checkSort(state.items[state.idx]); return;
  }
  nextItem();
});
document.getElementById('skipBtn').addEventListener('click', skip);
document.getElementById('explainBtn').addEventListener('click', ()=> explain(state.items[state.idx]));

document.getElementById('start').addEventListener('click', ()=>{
  state.module = $module.value; state.level = $level.value; state.total = Math.max(5, Math.min(30, parseInt($numItems.value||'10')));
  state.items = buildSet(state.module, state.level, state.total);
  state.idx = 0; state.score = 0; state.log = [];
  document.getElementById('qnum').textContent = '1'; document.getElementById('qtotal').textContent = state.total.toString(); document.getElementById('score').textContent='0';
  $config.classList.add('hidden'); $report.classList.add('hidden'); $practice.classList.remove('hidden');
  renderQuestion(state.items[0]);
  saveProgress();
});

document.getElementById('again').addEventListener('click', ()=>{
  $report.classList.add('hidden'); $config.classList.remove('hidden');
});
document.getElementById('toConfig').addEventListener('click', ()=>{
  $report.classList.add('hidden'); $config.classList.remove('hidden');
});

$reset.addEventListener('click', ()=>{
  localStorage.removeItem('frac-compare-progress');
  alert('รีเซ็ตความคืบหน้าเรียบร้อย');
});

// Note: we just log presence of saved state for now
const saved = loadProgress();
if (saved){ console.log('Saved progress found', saved); }
