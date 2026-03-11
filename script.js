const SK = 'student_timer_v3';
const load = () => { try { return JSON.parse(localStorage.getItem(SK)) || {}; } catch { return {}; } };
const save = p => { const s=load(); Object.assign(s,p); localStorage.setItem(SK,JSON.stringify(s)); };

const QUOTES = [
  "Стипендия — как НЛО: все слышали, но никто не видел.",
  "45 минут лекции = 5 минут полёта в мире знаний.",
  "Сессия: время, когда учишь всё за одну ночь.",
  "Студент спит — сессия идёт.",
  "Лучший способ выучить 20 билетов — начать за 4 часа до экзамена.",
  "Каникулы — это награда за выживание в сессию.",
  "Ты сильнее, чем твой страх перед экзаменом.",
  "Зарядись кофеином и уверенностью!",
  "Даже самый длинный день сдаётся ровно в 23:59.",
  "Сдать на отлично — главное, чтобы преподаватель в это поверил.",
  "Пока дедлайн не горит — студент не летит.",
  "Шпаргалка — это конспект, сложенный с любовью.",
  "Автомат — лучший друг студента и враг подготовки.",
  "Первая пара в 8:30 — это эксперимент над людьми.",
  "Формула успеха: кофе × ночь + удача = сданный экзамен.",
  "Не сдал с первого раза — преподаватель хочет тебя ещё раз увидеть.",
  "Дедлайн — лучший источник вдохновения.",
  "Чем ближе экзамен, тем понятнее учебник.",
  "Студент всё успеет. Вопрос — когда именно.",
  "Диплом — как горизонт: всегда впереди.",
  "Читать учебник на экзамене — высший уровень доверия.",
  "Всё будет хорошо. Или пересдача. Но тоже хорошо.",
  "Главное — присутствовать на экзамене хотя бы морально.",
  "Сессия — это когда узнаёшь о существовании библиотеки.",
  "Если лекция скучная — значит, скоро экзамен.",
];

const n = () => new Date();
const yr = () => n().getFullYear();
function fd(mo,dy){ let d=new Date(yr(),mo,dy); if(n()>d) d=new Date(yr()+1,mo,dy); return d; }

const EVENTS = {
  session:{ label:'ДО СЕССИИ',  next:'Зимняя сессия',   date:()=>fd(11,20), sem:()=>new Date(yr(),8,1)  },
  holiday:{ label:'ДО КАНИКУЛ', next:'Зимние каникулы', date:()=>fd(0,25),  sem:()=>new Date(yr(),11,20) },
  summer: { label:'ДО ЛЕТА',    next:'Летние каникулы', date:()=>fd(5,1),   sem:()=>new Date(yr(),1,1)  },
};

let curEv = { date:EVENTS.session.date(), label:EVENTS.session.label, next:EVENTS.session.next, sem:EVENTS.session.sem() };
let soundOn = true, prevDays = -1;

function setEl(id,v){ const e=document.getElementById(id); if(e) e.textContent=v; }
function pad(x){ return String(x).padStart(2,'0'); }

function tick(){
  const diff = curEv.date - n();
  if(diff<=0){
    setEl('daysEl','0'); setEl('hH','00'); setEl('hM','00'); setEl('hS','00');
    document.getElementById('sessOver').style.display='block';
    urgency(0); return;
  }
  document.getElementById('sessOver').style.display='none';
  const sec=Math.floor(diff/1000), d=Math.floor(sec/86400);
  const h=Math.floor((sec%86400)/3600), m=Math.floor((sec%3600)/60), s=sec%60;
  const el=document.getElementById('daysEl');
  if(d!==prevDays){ el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); prevDays=d; }
  el.textContent=d;
  setEl('hH',pad(h)); setEl('hM',pad(m)); setEl('hS',pad(s));
  setEl('sH',(d*24).toLocaleString('ru')); setEl('sW',Math.floor(d/7));
  setEl('sM',(d*1440).toLocaleString('ru'));
  if(curEv.sem){
    const tot=curEv.date-curEv.sem, done=n()-curEv.sem;
    const pct=Math.max(0,Math.min(100,Math.round(done/tot*100)));
    document.getElementById('pfill').style.width=pct+'%';
    setEl('pctEl',pct+'%'); setEl('sP',pct+'%');
  }
  urgency(d); checkAch();
}

function urgency(d){
  const b=document.getElementById('urgBadge'), dot=b.querySelector('.dot');
  let c,l;
  if(d>30){c='#4aff9e';l='Спокойно 😌';}
  else if(d>14){c='#ffe04a';l='Готовься 📖';}
  else if(d>7){c='#ffaa4a';l='Напряжённо 😬';}
  else if(d>0){c='#ff4a4a';l='АВРАЛ 🚨';}
  else{c='#ff4a4a';l='СЕССИЯ ИДЁТ 🔥';}
  b.style.cssText=`background:${c}18;border:1px solid ${c}44;color:${c}`;
  dot.style.background=c; setEl('urgText',l);
  document.documentElement.style.setProperty('--green',c);
  document.documentElement.style.setProperty('--glow',`${c}20`);
}

function applyEvent(key,label,next,date,sem){
  curEv={label,next,date,sem};
  setEl('labelEl',label); setEl('nextLbl',next);
  const o={day:'numeric',month:'long',year:'numeric'};
  setEl('dateLbl',date.toLocaleDateString('ru-RU',o).replace(' года',''));
  document.getElementById('pfill').style.width='0%';
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  save({activeEvent:key}); tick(); randQuote();
}
['tSession','tHoliday','tSummer'].forEach(id=>{
  document.getElementById(id).addEventListener('click',()=>{
    const k={tSession:'session',tHoliday:'holiday',tSummer:'summer'}[id];
    const ev=EVENTS[k];
    applyEvent(k,ev.label,ev.next,ev.date(),ev.sem());
    document.getElementById(id).classList.add('active');
    document.getElementById('custPanel').classList.remove('open');
    document.getElementById('tCustom').classList.remove('active');
  });
});
document.getElementById('tCustom').addEventListener('click',()=>{
  document.getElementById('custPanel').classList.toggle('open');
  document.getElementById('tCustom').classList.toggle('active');
});
document.getElementById('custApply').addEventListener('click',()=>{
  const dv=document.getElementById('custDate').value;
  const lv=(document.getElementById('custLabel').value.trim()||'МОЁ СОБЫТИЕ').toUpperCase();
  if(!dv){toast('⚠️ Укажи дату!');return;}
  const d=new Date(dv+'T00:00:00');
  if(isNaN(d)){toast('⚠️ Неверная дата');return;}
  applyEvent('custom','ДО '+lv,lv,d,null);
  document.getElementById('tCustom').classList.add('active');
});

let lastQ=-1;
function randQuote(){
  let i; do{i=Math.floor(Math.random()*QUOTES.length);}while(i===lastQ);
  lastQ=i;
  const el=document.getElementById('quoteEl');
  el.style.opacity='0'; el.style.transform='translateY(-4px)';
  setTimeout(()=>{
    el.textContent=QUOTES[i];
    el.style.opacity=''; el.style.transform='';
    el.classList.remove('fadein'); void el.offsetWidth; el.classList.add('fadein');
  },260);
  const s=load(); save({quotePresses:(s.quotePresses||0)+1}); checkAch();
}
document.getElementById('newQuoteBtn').addEventListener('click',randQuote);

document.getElementById('lightBtn').addEventListener('click',()=>{
  document.body.classList.toggle('light');
  save({lightMode:document.body.classList.contains('light')}); checkAch();
});
document.getElementById('soundBtn').addEventListener('click',()=>{
  soundOn=!soundOn;
  document.getElementById('soundBtn').textContent=soundOn?'🔔':'🔕';
  toast(soundOn?'🔔 Звук включён':'🔕 Звук выключен');
  save({soundOn});
});
function beep(f=880,dur=.3){
  if(!soundOn)return;
  try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);
    o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(.15,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);
    o.start();o.stop(ctx.currentTime+dur);
  }catch{}
}
document.getElementById('copyBtn').addEventListener('click',()=>{
  const txt=`${document.getElementById('daysEl').textContent} дней ${document.getElementById('labelEl').textContent.toLowerCase()} 📅`;
  navigator.clipboard.writeText(txt).then(()=>toast('📋 Скопировано!')).catch(()=>toast('❌ Не удалось'));
});
document.getElementById('daysEl').addEventListener('click',()=>{beep();confetti();});

function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

// POMODORO
const PW=25*60,PB=5*60;
let pomo={running:false,mode:'work',rem:PW,sessions:0,today:0};
let pomoInt=null;
function pomoRender(){
  const m=Math.floor(pomo.rem/60),s=pomo.rem%60;
  setEl('pomoTime',`${pad(m)}:${pad(s)}`);
  setEl('pomoMode',pomo.mode==='work'?'РАБОТА 🍅':'ОТДЫХ ☕');
  setEl('pomoCount',pomo.sessions); setEl('pomoToday',pomo.today);
  const tot=pomo.mode==='work'?PW:PB;
  const pct=1-(pomo.rem/tot);
  const ring=document.getElementById('pomoRing');
  ring.style.strokeDashoffset=283*(1-pct);
  ring.style.stroke=pomo.mode==='work'?'var(--accent2)':'var(--green)';
  save({pomo});
}
document.getElementById('pomoStart').addEventListener('click',()=>{
  if(pomo.running)return;
  pomo.running=true;
  pomoInt=setInterval(()=>{
    if(!pomo.running)return;
    pomo.rem--;
    if(pomo.rem<=0){
      if(pomo.mode==='work'){
        pomo.sessions++;pomo.today++;
        beep(660,.4);toast('☕ Перерыв заслужен!');
        pomo.mode='break';pomo.rem=PB;
      }else{
        beep(880,.3);toast('💪 Время работать!');
        pomo.mode='work';pomo.rem=PW;
      }
      checkAch();
    }
    pomoRender();
  },1000);
  pomoRender();
});
document.getElementById('pomoPause').addEventListener('click',()=>{pomo.running=false;clearInterval(pomoInt);pomoRender();});
document.getElementById('pomoReset').addEventListener('click',()=>{pomo.running=false;clearInterval(pomoInt);pomo.mode='work';pomo.rem=PW;pomoRender();});
document.getElementById('pomoSkip').addEventListener('click',()=>{
  pomo.running=false;clearInterval(pomoInt);
  if(pomo.mode==='work'){pomo.sessions++;pomo.today++;pomo.mode='break';pomo.rem=PB;}
  else{pomo.mode='work';pomo.rem=PW;}
  pomoRender();checkAch();
});

// EXAMS
let exams=[];
function loadExams(){exams=load().exams||[];}
function saveExams(){save({exams});}
function renderExams(){
  const list=document.getElementById('examList');
  const empty=document.getElementById('examEmpty');
  const prog=document.getElementById('examProgress');
  list.innerHTML='';
  if(!exams.length){empty.style.display='block';prog.style.display='none';return;}
  empty.style.display='none';prog.style.display='flex';
  exams.forEach((ex,i)=>{
    const item=document.createElement('div');
    item.className='exam-item'+(ex.done?' done':'');
    const ds=ex.date?new Date(ex.date+'T00:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'}):'';
    item.innerHTML=`<input type="checkbox" class="exam-cb"${ex.done?' checked':''}><span class="exam-name">${ex.name}</span>${ds?`<span class="exam-date">📅 ${ds}</span>`:''}<button class="exam-del" title="Удалить">✕</button>`;
    item.querySelector('.exam-cb').addEventListener('change',e=>{
      exams[i].done=e.target.checked;
      item.classList.toggle('done',e.target.checked);
      saveExams();updExamProg();checkAch();
      if(e.target.checked)beep(1047,.2);
    });
    item.querySelector('.exam-del').addEventListener('click',()=>{exams.splice(i,1);saveExams();renderExams();checkAch();});
    list.appendChild(item);
  });
  updExamProg();
}
function updExamProg(){
  const done=exams.filter(e=>e.done).length, tot=exams.length;
  const pct=tot?Math.round(done/tot*100):0;
  setEl('examDoneCount',`${done}/${tot}`); setEl('examPct',pct+'%');
  const b=document.getElementById('examBar'); if(b)b.style.width=pct+'%';
}
function addExam(){
  const name=document.getElementById('examName').value.trim();
  const date=document.getElementById('examDate').value;
  if(!name){toast('⚠️ Введи название!');return;}
  exams.push({name,date,done:false,id:Date.now()});
  document.getElementById('examName').value='';
  document.getElementById('examDate').value='';
  saveExams();renderExams();checkAch();toast('✅ Добавлен!');
}
document.getElementById('examAdd').addEventListener('click',addExam);
document.getElementById('examName').addEventListener('keydown',e=>{if(e.key==='Enter')addExam();});

function checkAch(){}

// CONFETTI
function confetti(){
  const s=load(); save({confettiCount:(s.confettiCount||0)+1});
  const cv=document.getElementById('cc'), cx=cv.getContext('2d');
  cv.width=innerWidth; cv.height=innerHeight; cv.style.display='block';
  const cols=['#ffc84a','#ff6b6b','#4a7aff','#4aff9e','#ff4aff','#fff','#ffaa4a'];
  const pieces=Array.from({length:140},()=>({
    x:Math.random()*cv.width, y:Math.random()*-200-50,
    r:Math.random()*8+3, dx:(Math.random()-.5)*3, dy:Math.random()*5+2,
    color:cols[~~(Math.random()*cols.length)],
    rot:Math.random()*Math.PI*2, drot:(Math.random()-.5)*.15,
  }));
  let fr;
  function draw(){
    cx.clearRect(0,0,cv.width,cv.height); let alive=false;
    pieces.forEach(p=>{
      p.x+=p.dx;p.y+=p.dy;p.rot+=p.drot;
      if(p.y<cv.height+20)alive=true;
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
      cx.fillStyle=p.color;cx.fillRect(-p.r/2,-p.r/2,p.r,p.r);cx.restore();
    });
    if(alive)fr=requestAnimationFrame(draw);
    else{cv.style.display='none';cx.clearRect(0,0,cv.width,cv.height);}
  }
  draw();
  setTimeout(()=>{cancelAnimationFrame(fr);cv.style.display='none';cx.clearRect(0,0,cv.width,cv.height);},4500);
  checkAch();
}

// PARTICLES
(function(){
  const cv=document.getElementById('pc'),cx=cv.getContext('2d');
  let W,H,dots;
  const resize=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;};
  const mk=()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.3,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,a:Math.random()*.45+.1});
  resize(); dots=Array.from({length:70},mk);
  window.addEventListener('resize',resize);
  (function draw(){
    cx.clearRect(0,0,W,H);
    dots.forEach(d=>{
      d.x+=d.vx;d.y+=d.vy;
      if(d.x<0)d.x=W;if(d.x>W)d.x=0;if(d.y<0)d.y=H;if(d.y>H)d.y=0;
      cx.beginPath();cx.arc(d.x,d.y,d.r,0,Math.PI*2);
      cx.fillStyle=`rgba(100,150,255,${d.a})`;cx.fill();
    });
    requestAnimationFrame(draw);
  })();
})();

// INIT
(function(){
  const s=load();
  if(s.lightMode)document.body.classList.add('light');
  if(s.soundOn===false){soundOn=false;document.getElementById('soundBtn').textContent='🔕';}
  if(s.pomo){Object.assign(pomo,s.pomo);pomo.running=false;}
  pomoRender(); loadExams(); renderExams();
  const ek=s.activeEvent||'session';
  if(EVENTS[ek]){
    const ev=EVENTS[ek];
    curEv={date:ev.date(),label:ev.label,next:ev.next,sem:ev.sem()};
    setEl('labelEl',ev.label); setEl('nextLbl',ev.next);
    setEl('dateLbl',curEv.date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}).replace(' года',''));
    const tm={session:'tSession',holiday:'tHoliday',summer:'tSummer'};
    if(tm[ek])document.getElementById(tm[ek]).classList.add('active');
  } else {
    document.getElementById('tSession').classList.add('active');
  }
  randQuote(); tick(); setInterval(tick,1000);
})();