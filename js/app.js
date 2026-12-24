// Little Number Explorers — UI layer (ES module).
import * as G from './game.js';
import * as E from './exam.js';
const $=id=>document.getElementById(id),KEY='little-number-explorers-v2';
let timerKey='',timeUpKey='',timerStart=0,timerFrozen=null,storage=G.freshStore(),storageOK=true,storageSafe=false,age=null,state=null,selectedAge=null,mapWorld=0,resetPending=false,voice=null,audioContext=null,counted=new Map();
let exam=null,examAttempts=0,examQTimerKey='',examQTimerStart=0,examQTimerFrozen=null,examTotalStart=0;
let draftName='',draftGender='',formDirty=true,editingId=null,formOpen=true,chosenId=null;
function S(){if(exam){const answered=exam.answers.some(a=>a.index===exam.index);return{wrong:[],answered}}return state||{wrong:[],answered:false}}
try{storage=G.sanitizeStore(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){storageOK=false}
const praise=['Great job!','You did it!','Excellent!','Super work!','Fantastic!','Hooray!'];
const ageIcons=['🐣','🐻','🐰','🦊','🐯','🦁','🦉','🚀','🌟','🏆','👑'];
function persist(){if(state&&age)storage.profiles[age]=state;storage.age=age;const ak=activeKid();if(ak){ak.name=storage.name;ak.gender=gender}try{localStorage.setItem(KEY,JSON.stringify(storage));storageOK=true}catch(e){storageOK=false}}
function totalStars(){return state?Object.values(state.stars).reduce((a,b)=>a+b,0):0}
function doneCount(){return state?Object.keys(state.stagePassed||{}).length:0}
function run(){return state}
function passMark(total){return Math.max(1,Math.ceil(total*0.8))}
function currentQuestions(){return G.getQuestions(age,state.stage,state.attempts[state.stage]||1)}
function currentQuestion(){return currentQuestions()[state.index]}
// ---------- Girl / boy color themes ----------
// Purple and pink hues are recolored: girls get pink, boys get blue (no pink for boys).
let gender=(()=>{try{return localStorage.getItem('lne-gender')||''}catch(e){return ''}})();
const THEME_HUE={girl:330,boy:212};
function hexToRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)}
function rgbToHex(r,g,b){return[r,g,b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
function remapHue(hex6,targetHue,lo,hi){let[r,g,b]=hexToRgb(hex6);let mx=Math.max(r,g,b),mn=Math.min(r,g,b),L=(mx+mn)/2,d=mx-mn;let S=d===0?0:d/(1-Math.abs(2*L-1));if(S*100<8)return hex6;let H;if(mx===r)H=((g-b)/d)%6;else if(mx===g)H=(b-r)/d+2;else H=(r-g)/d+4;H=(H*60+360)%360;if(H<lo||H>hi)return hex6;let C=(1-Math.abs(2*L-1))*S,X=C*(1-Math.abs((targetHue/60)%2-1)),m=L-C/2;let k=Math.floor(targetHue/60)%6;let[r1,g1,b1]=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][k];return rgbToHex(r1+m,g1+m,b1+m)}
const THEME_RANGE={girl:[170,345],boy:[250,345]};
function themeHex(hex){if(!gender||!THEME_HUE[gender]||!/^#[0-9a-fA-F]{6}$/.test(hex))return hex;const[lo,hi]=THEME_RANGE[gender];return '#'+remapHue(hex.slice(1),THEME_HUE[gender],lo,hi)}
function themeCss(css){if(!gender||!THEME_HUE[gender])return css;return css.replace(/(?<=[:\s,(])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g,(m,h)=>{let six=h.length<=4?h.slice(0,3).split('').map(c=>c+c).join(''):h.slice(0,6);let alpha=h.length===8?h.slice(6):(h.length===4?h[3]+h[3]:'');const[lo,hi]=THEME_RANGE[gender];return '#'+remapHue(six,THEME_HUE[gender],lo,hi)+alpha})}
async function applyTheme(){let base=document.getElementById('baseStyle');let old=document.getElementById('themeStyle');if(!gender||!THEME_HUE[gender]){if(old)old.remove();if(base)base.disabled=false;document.body.classList.remove('theme-girl','theme-boy');return}document.body.classList.remove('theme-girl','theme-boy');document.body.classList.add('theme-'+gender);try{let css=await fetch('style.css',{cache:'no-cache'}).then(r=>r.text());let el=old||document.createElement('style');el.id='themeStyle';el.textContent=themeCss(css);if(!old)document.head.append(el);if(base)base.disabled=true}catch(e){if(base)base.disabled=false}}
function setGender(g){gender=g;try{localStorage.setItem('lne-gender',g)}catch(e){}document.querySelectorAll('.gender-btn').forEach(b=>b.classList.toggle('selected',b.dataset.gender===g));applyTheme();if(typeof updateTop==='function')updateTop();renderAge()}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))}
function loadVoice(){if(!window.speechSynthesis)return;let vs=window.speechSynthesis.getVoices();let en=vs.filter(v=>/^en[-_]/i.test(v.lang));let rank=v=>{let s=0;if(/Natural/i.test(v.name))s+=4;if(/female|Libby|Sonia|Ava|Aria|Jenny|Hazel|Zira|Samantha|Karen|Tessa|Moira|Fiona|Serena|Susan|Kate/i.test(v.name))s+=3;if(/en-GB/i.test(v.lang))s+=2;else if(/en-US/i.test(v.lang))s+=1;if(/\bmale\b|David|Mark|George|Guy|Ryan|Daniel/i.test(v.name)&&!/female/i.test(v.name))s-=5;return s};en.sort((a,b)=>rank(b)-rank(a));voice=en[0]||null}
try{if(navigator.storage?.persist)navigator.storage.persist().then(g=>{storageSafe=!!g;renderStorageStatus()}).catch(()=>{})}catch(e){}
try{loadVoice();if(window.speechSynthesis)window.speechSynthesis.addEventListener('voiceschanged',loadVoice)}catch(e){}
function say(s,force=false){if((!storage.sound&&!force)||!window.speechSynthesis)return;try{window.speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(s);u.lang=voice?.lang||'en-US';if(voice)u.voice=voice;let young=!(age&&age>=8);u.rate=young?.88:.95;u.pitch=young?1.12:1.04;u.volume=1;window.speechSynthesis.speak(u)}catch(e){}}
function stopSpeech(){try{window.speechSynthesis?.cancel()}catch(e){}}
function afterSpeech(cb,min=1200){const t0=Date.now();const busy=()=>!!window.speechSynthesis&&(window.speechSynthesis.speaking||window.speechSynthesis.pending);const tick=()=>{const waited=Date.now()-t0;if(waited<min||(busy()&&waited<20000)){setTimeout(tick,120)}else cb()};tick()}
function speakQuestion(force=false){let q=currentQuestion(),speech=q.speak;if(q.expression)speech+=' '+q.expression.replaceAll('×',' times ').replaceAll('÷',' divided by ').replaceAll('−',' minus ').replaceAll('+',' plus ').replaceAll('=',' equals ').replaceAll('?',' unknown ').replaceAll('(',' open parentheses ').replaceAll(')',' close parentheses ');say(speech,force)}
function speakExamQuestion(force=false){if(!exam)return;let q=exam.questions[exam.index];if(!q)return;let speech=q.speak||q.prompt;if(q.expression)speech+=' '+q.expression.replaceAll('×',' times ').replaceAll('÷',' divided by ').replaceAll('−',' minus ').replaceAll('+',' plus ').replaceAll('=',' equals ').replaceAll('?',' unknown ').replaceAll('(',' open parentheses ').replaceAll(')',' close parentheses ');say(speech,force)}
function reactMascot(good){let m=document.querySelector('.mascot');if(!m)return;m.classList.remove('cheer','oops');void m.offsetWidth;m.classList.add(good?'cheer':'oops');m.addEventListener('animationend',()=>m.classList.remove('cheer','oops'),{once:true})}
function bell(ctx,freq,start,dur,vol,cut=3000){let filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=cut;filt.connect(ctx.destination);[[1,1],[2,.35],[3,.12]].forEach(([mult,amp])=>{let o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=freq*mult;o.connect(g);g.connect(filt);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol*amp,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+dur);o.start(start);o.stop(start+dur+.05)})}
function getAudio(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!storage.sound)return null;audioContext ||= new AC();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});return audioContext}
function chime(good){reactMascot(good);try{let ctx=getAudio();if(!ctx)return;let t=ctx.currentTime;if(good){[523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(ctx,f,t+i*.09,.75,.09))}else{bell(ctx,392,t,.22,.07,1400);bell(ctx,311.13,t+.2,.34,.07,1400)}}catch(e){}}
function fanfare(big){try{let ctx=getAudio();if(!ctx)return;let t=ctx.currentTime+.05,step=big?.11:.13;let up=big?[523.25,659.25,783.99,1046.5,783.99,1046.5,1318.5]:[523.25,659.25,783.99,1046.5];up.forEach((f,i)=>bell(ctx,f,t+i*step,big?.9:.6,.1));let end=t+up.length*step;[523.25,659.25,783.99,1046.5].forEach(f=>bell(ctx,f,end,big?2:1.3,.07))}catch(e){}}
function celebrate(big=false){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;let c=['#8e70df','#ffc859','#65cb91','#f08bae','#70b9ef','#ff8a65'].map(themeHex);let kinds=['round','strip','square'];let n=big?150:70;for(let i=0;i<n;i++){let d=document.createElement('i');d.className='confetti '+kinds[i%3];d.style.left=(Math.random()*100)+'%';d.style.background=c[i%c.length];d.style.setProperty('--dx',((Math.random()-.5)*240)+'px');d.style.setProperty('--spin',((Math.random()<.5?-1:1)*(360+Math.random()*720))+'deg');d.style.animationDelay=(Math.random()*.6)+'s';d.style.animationDuration=(1.8+Math.random()*1.4)+'s';document.body.append(d);setTimeout(()=>d.remove(),4000)}if(big)starRain()}
function starRain(){let em=['⭐','🌟','✨','🎉'];for(let i=0;i<18;i++){let s=document.createElement('span');s.className='star-rain';s.textContent=em[i%em.length];s.style.left=(Math.random()*100)+'%';s.style.animationDelay=(Math.random()*1)+'s';s.style.animationDuration=(2.2+Math.random()*1.2)+'s';document.body.append(s);setTimeout(()=>s.remove(),4600)}}
function updateTop(){
 document.body.classList.toggle('little-kids',!!age&&age<=5&&!$('gameLayout').hidden);
 const n=doneCount(),s=totalStars();$('starTotal').textContent=s;$('mapDone').textContent=n;$('overallFill').style.width=(n/200*100)+'%';$('overallFill').parentElement.setAttribute('aria-valuenow',n);
 $('sound').textContent=storage.sound?'🔊':'🔇';$('sound').setAttribute('aria-label',storage.sound?'Turn sound off':'Turn sound on');$('sound').title=storage.sound?'Sound on':'Sound off';
 $('parentDone').textContent=n;$('parentStars').textContent=s;$('changeAge').hidden=!(age||exam)||!$('ageSetup').hidden;$('parents').hidden=!age||!$('ageSetup').hidden;$('ageCurrent').textContent=age?'Age '+age+(storage.name?' · '+storage.name:''):'Age';
}
function renderAge(){
 const viewingActive=!formDirty||(editingId!==null&&editingId===storage.activeId);
 $('ageGrid').innerHTML=G.ages.map(a=>{let completed=viewingActive?Object.keys(storage.profiles[a]?.stagePassed||{}).length:0;return '<button type="button" class="age-tile" data-age="'+a+'" aria-pressed="'+(selectedAge===a)+'" aria-label="Age '+a+(completed?', '+completed+' stages passed':'')+'"><strong>'+a+'</strong><small>'+(completed?completed+'/200':'years old')+'</small></button>'}).join('');
 $('ageGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{selectedAge=Number(b.dataset.age);formDirty=true;renderAge();$('ageGrid').querySelector('[data-age="'+selectedAge+'"]').focus({preventScroll:true})});
 let p=selectedAge?G.getProfile(selectedAge):null,completed=(selectedAge&&viewingActive)?Object.keys(storage.profiles[selectedAge]?.stagePassed||{}).length:0;
 $('ageSummary').innerHTML=p?'<span class="age-summary-icon">'+ageIcons[selectedAge-2]+'</span><div><strong>Age '+selectedAge+' · '+p.title+'</strong><p>'+p.summary+'</p></div>':'<span class="age-summary-icon">🌱</span><div><strong>Choose your age</strong><p>We will show you the games for your level.</p></div>';
 if(document.activeElement!==$('childName'))$('childName').value=draftName||'';
 document.querySelectorAll('.gender-btn').forEach(b=>b.classList.toggle('selected',b.dataset.gender===draftGender));
 const hasAge=!!(selectedAge&&p);
 $('saveKid').disabled=!(hasAge&&draftName&&draftGender);
 const chosen=kidOf(chosenId);
 const showMenu=!!chosen&&!formOpen;
 $('kidMenu').hidden=!showMenu;$('startAge').hidden=!showMenu;$('startExam').hidden=!showMenu;$('homeReportBtn').hidden=!showMenu;
 if(showMenu)$('kidMenuTitle').textContent=chosen.name+' · Age '+(chosen.age||'?');
 const chosenAge=chosen&&chosen.age;
 $('startAge').disabled=!chosenAge;if($('startExam'))$('startExam').disabled=!chosenAge;
 $('startAge').textContent=(chosenAge&&progressOf(chosen,chosenAge))?'🗺️ Continue adventure':'🗺️ Start adventure';
 $('cancelAge').hidden=!age;
 renderKids();
 const keepVisible=['kidMenu','startAge','startExam','homeReportBtn'];
 document.querySelectorAll('#ageSetup .age-picker > *').forEach(el=>{if(keepVisible.includes(el.id))return;el.hidden=!formOpen});
 $('cancelAge').hidden=!(formOpen&&(age||(storage.children||[]).length));
}
function showAge(){stopSpeech();persist();closeMap();selectedAge=age;formOpen=!(storage.children&&storage.children.length);$('ageSetup').hidden=false;$('gameLayout').hidden=true;renderAge();updateTop();window.scrollTo({top:0,behavior:'smooth'})}
async function enterAge(a,announce=true){if(!G.ages.includes(a))return;await G.preloadAge(a);persist();age=a;state=G.sanitize(storage.profiles[a],a);state.attempts[state.stage] ||= 1;counted.clear();mapWorld=Math.floor((state.stage-1)/20);$('ageSetup').hidden=true;$('gameLayout').hidden=false;persist();renderAll();if(announce&&!state.finished)speakQuestion()}
// ---------- Exam engine UI ----------
async function beginExam(ageForExam) {
  if (!G.ages.includes(ageForExam)) return;
  if (!storage.name) return;
  // Ensure all needed ages are preloaded by buildExam
  try {
    const qs = await E.buildExam(ageForExam, ++examAttempts);
    exam = {
      age: ageForExam,
      questions: qs,
      answers: [],
      index: 0,
      startedAt: null,
      finishedAt: null,
      timedOut: false,
      // per-question state
      currentStart: 0,
      currentLimit: 0,
    };
    // Show the game layout so renderExamIntro writes to a visible #gameContent
    $('ageSetup').hidden = true;
    $('gameLayout').hidden = false;
    renderExamIntro();
  } catch (err) {
    console.error('beginExam error', err);
    $('feedback').textContent = 'Could not start exam: ' + err.message;
  }
}

function renderExamIntro() {
  if (!exam) return;
  // Clear any stage-mode leftovers in #feedback
  $('feedback').innerHTML = '';
  document.body.classList.add('exam-mode');
  // hide stage-only quiz-top; we'll render exam bar inside gameContent
  $('gameContent').innerHTML = '<div class="exam-intro">'
    + '<div class="exam-icon" aria-hidden="true">📝</div>'
    + '<h2>Exam · Age ' + exam.age + '</h2>'
    + '<p class="exam-rules">'
      + exam.questions.length + ' questions drawn from ages 2 to ' + exam.age + '. '
      + 'Each question has its own timer (10–45 seconds, based on difficulty). The whole exam has a 20-minute limit. '
      + 'No retries — answer each question once. Your score will be saved.'
    + '</p>'
    + '<div class="exam-actions">'
      + '<button type="button" id="examBegin" class="primary">▶ Start exam</button>'
      + '<button type="button" id="examExit" class="secondary">✕ Back</button>'
    + '</div>'
    + '</div>';
  // Hide the stage-specific feedback area
  $('feedback').className = 'feedback';
  $('feedback').innerHTML = '';
  // Hide quiz-top via CSS class on body
  document.body.classList.add('exam-active');
  // Bind buttons
  $('examBegin').onclick = startExam;
  $('examExit').onclick = exitExam;
}

function startExam() {
  if (!exam) return;
  exam.startedAt = Date.now();
  examTotalStart = exam.startedAt;
  exam.index = 0;
  exam.answers = [];
  exam.finishedAt = null;
  exam.timedOut = false;
  // Render first question (2b does the actual render — placeholder for now)
  renderExamCurrent();
}

function exitExam() {
  if (!exam) return;
  if (exam.startedAt && !exam.finishedAt) {
    if (!confirm('Exit the exam? Progress won\'t be saved.')) return;
  }
  exam = null;
  document.body.classList.remove('exam-mode');
  document.body.classList.remove('exam-active');
  // Return to age setup — showAge() handles the layout switch
  showAge();
}

// ---------- 2b: real exam question rendering ----------
function examBarHtml() {
  if (!exam) return '';
  const q = exam.questions[exam.index];
  const total = exam.questions.length;
  const remainingTotal = Math.max(0, Math.ceil(E.EXAM_DURATION_SECONDS - (Date.now() - examTotalStart) / 1000));
  const mm = String(Math.floor(remainingTotal / 60)).padStart(2, '0');
  const ss = String(remainingTotal % 60).padStart(2, '0');
  return '<div class="exam-bar">'
    + '<span class="exam-progress">Question ' + (exam.index + 1) + ' / ' + total + '</span>'
    + '<span class="exam-total-timer" id="examTotalTimer">⏱ ' + mm + ':' + ss + '</span>'
    + '<span class="exam-q-timer" id="examQTimer">⏱ 0:' + String(E.questionTimeFor(q)).padStart(2, '0') + '</span>'
    + '<button type="button" class="exam-exit-btn" id="examExitBtn" aria-label="Exit exam">✕ Exit</button>'
    + '</div>';
}

// ---------- 2c: real result card + report ----------
function renderExamResult(record) {
  if (!record) return;
  const passed = record.percent >= 80;
  if (passed) { celebrate(true); fanfare(true); }
  // Gather wrong questions
  const wrong = (exam.answers || []).filter(a => !a.correct).map(a => a.q);
  // Build wrong list (max 6 shown, more → ellipsis)
  let wrongHtml = '';
  if (wrong.length) {
    wrongHtml = '<div class="exam-wrong-list"><h3>Questions to review (' + wrong.length + ')</h3><ul>'
      + wrong.slice(0, 6).map(q => '<li><strong>' + escapeHtml(String(q.prompt || q.kind || '').slice(0, 60)) + '</strong> → correct answer: <strong>' + escapeHtml(String(q.answer)) + '</strong></li>').join('')
      + (wrong.length > 6 ? '<li>… and ' + (wrong.length - 6) + ' more</li>' : '')
      + '</ul></div>';
  }
  let actions = '';
  // Retake if < 80%
  if (!passed) actions += '<button type="button" id="examRetake" class="primary green">🔁 Retake exam</button>';
  actions += '<button type="button" id="examReportBtn" class="secondary">📊 Report</button>';
  actions += '<button type="button" id="examHomeBtn" class="secondary">🏠 Home</button>';
  $('gameContent').innerHTML = '<div class="exam-result">'
    + '<div class="exam-icon" aria-hidden="true">' + (passed ? '🏅' : '📖') + '</div>'
    + '<h2>' + (passed ? 'Great job!' : 'Not quite yet') + '</h2>'
    + '<p class="exam-mark">Age ' + record.age + ' exam: <strong>' + record.score + ' / ' + record.total + '</strong> (' + record.percent + '%)</p>'
    + '<p class="exam-meta">Time: ' + Math.floor(record.secs / 60) + ':' + String(record.secs % 60).padStart(2, '0')
      + (record.timedOut ? ' · timed out' : '') + '</p>'
    + (passed ? '<p class="exam-verdict good">You passed!</p>' : '<p class="exam-verdict retry">You need 80% to pass. Try again!</p>')
    + wrongHtml
    + '<div class="exam-actions">' + actions + '</div>'
    + '</div>';
  $('feedback').className = 'feedback';
  $('feedback').innerHTML = '';
  // Bind buttons
  const retake = $('examRetake');
  if (retake) retake.onclick = () => {
    const ageForExam = exam.age;
    exitExam();
    setTimeout(() => beginExam(ageForExam), 50);
  };
  $('examReportBtn').onclick = renderExamReport;
  $('examHomeBtn').onclick = exitExam;
  document.body.classList.remove('exam-mode');
  document.body.classList.remove('exam-active');
}

function renderExamReport() {
  // Use the stage state when it is for this age; otherwise read the saved profile (exam started from home).
  const ageFilter = exam ? exam.age : age;
  const reportState = (state && age === ageFilter) ? state : G.sanitize(storage.profiles[ageFilter], ageFilter);
  const stats = E.examStats(reportState, ageFilter);
  if (!stats.count) {
    $('gameContent').innerHTML = '<div class="exam-intro"><h2>No exams yet for age ' + ageFilter + '</h2>'
      + '<p>Take an exam to see your progress here.</p>'
      + '<div class="exam-actions"><button type="button" id="examReportBack" class="primary">Back</button></div></div>';
    $('examReportBack').onclick = () => renderExamResult(exam ? { age: ageFilter, score: 0, total: 0, percent: 0, secs: 0, timedOut: false } : null);
    return;
  }
  const rows = stats.recent.map(e =>
    '<tr><td>' + new Date(e.at).toLocaleDateString() + '</td>'
    + '<td>' + e.score + ' / ' + e.total + '</td>'
    + '<td>' + e.percent + '%</td>'
    + '<td>' + Math.floor(e.secs / 60) + ':' + String(e.secs % 60).padStart(2, '0') + '</td>'
    + '</tr>').join('');
  $('gameContent').innerHTML = '<div class="exam-intro">'
    + '<h2>Exam report · Age ' + ageFilter + '</h2>'
    + '<div class="report-stats">'
      + '<div><strong>' + stats.count + '</strong><span>exams</span></div>'
      + '<div><strong>' + stats.avgPercent + '%</strong><span>average</span></div>'
      + '<div><strong>' + stats.bestPercent + '%</strong><span>best</span></div>'
    + '</div>'
    + '<table class="report-table"><thead><tr><th>Date</th><th>Mark</th><th>Score</th><th>Time</th></tr></thead><tbody>' + rows + '</tbody></table>'
    + '<div class="exam-actions"><button type="button" id="examReportBack" class="primary">Back</button><button type="button" id="examReportHome" class="secondary">🏠 Home</button></div>'
    + '</div>';
  $('feedback').className = 'feedback';
  $('feedback').innerHTML = '';
  $('examReportBack').onclick = () => {
    // Go back to the result card if we have an exam, else exit
    if (exam) renderExamResult({ age: exam.age, score: exam.answers.filter(a => a.correct).length, total: exam.questions.length, percent: Math.round(exam.answers.filter(a => a.correct).length / exam.questions.length * 100), secs: Math.round((exam.finishedAt || Date.now()) - exam.startedAt) / 1000, timedOut: exam.timedOut });
    else exitExam();
  };
  $('examReportHome').onclick = exitExam;
}

function renderExamCurrent() {

  if (!exam) return;
  const q = exam.questions[exam.index];
  const total = exam.questions.length;
  // Reset per-question timer state
  examQTimerKey = 'q' + exam.index;
  examQTimerStart = Date.now();
  examQTimerFrozen = null;
  // Build the exam UI
  $('gameContent').innerHTML = examBarHtml()
    + '<div class="exam-question">'
      + '<h2 class="prompt">' + escapeHtml(q.prompt) + '</h2>'
      + '<p class="instruction">' + (q.kind==='drag'?'Drag it into the box, or tap it and then tap the box.':q.kind==='compare'?'Tap the correct group.':q.kind==='count'?'Tap each picture to count, then choose.':'Tap the answer below.') + '</p>'
      + '<div class="play-mat">' + questionMat(q) + '</div>'
      + optionsHtml(q)
    + '</div>';
  // Bind option clicks → answerExamQuestion
  $('gameContent').querySelectorAll('[data-index]').forEach(b => {
    b.addEventListener('click', () => answerExamQuestion(q.options[Number(b.dataset.index)]));
  });
  // Drag binding if needed (reuses existing helper but with exam-aware choose handler)
  if (q.kind === 'drag') bindExamDrag(q);
  // Object-count binding (reuse existing counted map)
  $('gameContent').querySelectorAll('[data-object]').forEach(b => b.addEventListener('click', () => {
    let n = Number(b.dataset.object);
    if (exam.answers.find(a => a.index === exam.index)) return; // already answered
    if (!counted.has(n)) counted.set(n, counted.size + 1);
    b.classList.add('counted');
    b.dataset.count = counted.get(n);
  }));
  // Exit button
  const exitBtn = $('examExitBtn');
  if (exitBtn) exitBtn.onclick = () => {
    if (confirm('Exit the exam? Progress won\'t be saved.')) exitExam();
  };
  // Feedback area
  renderExamFeedback();
  speakExamQuestion();
}

function bindExamDrag(q) {
  const box = $('dragBox');
  if (!box) return;
  let sel = null;
  box.addEventListener('click', () => { if (sel !== null) answerExamQuestion(q.options[sel]); });
  $('gameContent').querySelectorAll('.drag-item').forEach(b => {
    b.addEventListener('pointerdown', e => {
      if (exam.answers.find(a => a.index === exam.index)) return;
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false;
      const move = ev => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true; ghost = b.cloneNode(true); ghost.classList.add('drag-ghost');
          document.body.appendChild(ghost);
        }
        if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
      };
      const done = () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', cancel); if (ghost) ghost.remove(); };
      const up = ev => {
        done();
        if (moved) {
          const rc = box.getBoundingClientRect();
          if (ev.clientX >= rc.left && ev.clientX <= rc.right && ev.clientY >= rc.top && ev.clientY <= rc.bottom) {
            answerExamQuestion(q.options[Number(b.dataset.index)]);
          }
        } else {
          sel = Number(b.dataset.index);
          $('gameContent').querySelectorAll('.drag-item').forEach(x => x.classList.toggle('selected', x === b));
        }
      };
      const cancel = () => done();
      b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', cancel);
    });
  });
}

function answerExamQuestion(value) {
  if (!exam) return;
  if (exam.answers.find(a => a.index === exam.index)) return; // already answered
  const q = exam.questions[exam.index];
  const isCorrect = value === q.answer;
  exam.answers.push({ index: exam.index, q, given: value, correct: isCorrect });
  chime(isCorrect);
  // Speak the result, then move on only after the voice has finished.
  say(isCorrect ? 'Great job!' : 'Good try. The answer is ' + String(q.answer) + '.');
  // Freeze per-question timer
  examQTimerFrozen = Date.now() - examQTimerStart;
  renderExamFeedback();
  const idxAtAnswer = exam.index;
  afterSpeech(() => {
    if (exam && exam.index === idxAtAnswer && exam.answers.find(a => a.index === idxAtAnswer)) {
      advanceExam();
    }
  }, 1500);
}

function renderExamFeedback() {
  const el = $('feedback');
  if (!exam) return;
  const answered = exam.answers.find(a => a.index === exam.index);
  const q = exam.questions[exam.index];
  const isLast = exam.index === exam.questions.length - 1;
  if (!answered) {
    el.className = 'feedback';
    el.innerHTML = '<span aria-hidden="true">👆</span> Pick the correct answer.';
    return;
  }
  if (answered.correct) {
    el.className = 'feedback success';
    el.innerHTML = '<span style="font-size:29px" aria-hidden="true">✅</span>'
      + '<div class="message"><strong>Correct!</strong><small>Well done.</small></div>'
      + '<button class="primary green" id="examNext">' + (isLast ? 'Finish exam' : 'Next question') + '</button>';
  } else {
    el.className = 'feedback retry';
    el.innerHTML = '<span aria-hidden="true" style="font-size:23px">❌</span>'
      + '<div class="message"><strong>Wrong answer.</strong><small>The correct answer was: <strong>' + escapeHtml(String(q.answer)) + '</strong></small></div>'
      + '<button class="primary green" id="examNext">' + (isLast ? 'Finish exam' : 'Next question') + '</button>';
  }
  const nextBtn = $('examNext');
  if (nextBtn) nextBtn.onclick = advanceExam;
  // Disable all options (correct/wrong marking)
  $('gameContent').querySelectorAll('[data-index]').forEach(b => {
    const v = q.options[Number(b.dataset.index)];
    b.disabled = true;
    if (v === q.answer) b.classList.add('correct');
    if (v === answered.given && !answered.correct) b.classList.add('incorrect');
  });
}

function advanceExam() {
  if (!exam) return;
  if (!exam.answers.find(a => a.index === exam.index)) return; // not answered
  if (exam.index === exam.questions.length - 1) {
    finishExamAndShow();
    return;
  }
  exam.index++;
  counted.clear();
  renderExamCurrent();
}

function finishExamAndShow() {
  if (!exam) return;
  exam.finishedAt = Date.now();
  // If any questions were skipped (timeout), record them as wrong
  for (let i = 0; i < exam.questions.length; i++) {
    if (!exam.answers.find(a => a.index === i)) {
      exam.answers.push({ index: i, q: exam.questions[i], given: null, correct: false });
    }
  }
  // Save the exam to the profile of the exam's age. The stage state may be empty (exam started from home).
  const sameAge = !!state && age === exam.age;
  const target = sameAge ? state : (storage.profiles[exam.age] = storage.profiles[exam.age] || G.sanitize(undefined, exam.age));
  const record = E.finishExam(target, exam);
  if (!sameAge) storage.profiles[exam.age] = target;
  persist();
  renderExamResult(record);
}

// ---------- per-question + total timer ----------
function examTick() {
  if (!exam || !exam.startedAt || exam.finishedAt) return;
  // total timer
  const totalLeft = Math.max(0, Math.floor(E.EXAM_DURATION_SECONDS - (Date.now() - examTotalStart) / 1000));
  const totEl = $('examTotalTimer');
  if (totEl) {
    const mm = String(Math.floor(totalLeft / 60)).padStart(2, '0');
    const ss = String(totalLeft % 60).padStart(2, '0');
    totEl.textContent = '⏱ ' + mm + ':' + ss;
    totEl.style.color = totalLeft <= 60 ? '#d64545' : '';
  }
  if (totalLeft <= 0) {
    exam.timedOut = true;
    finishExamAndShow();
    return;
  }
  // per-question timer
  const answered = exam.answers.find(a => a.index === exam.index);
  if (answered) return; // don't tick per-question timer after answer
  const q = exam.questions[exam.index];
  const limit = E.questionTimeFor(q);
  const elapsed = (Date.now() - examQTimerStart) / 1000;
  const left = Math.max(0, Math.ceil(limit - elapsed));
  const el = $('examQTimer');
  if (el) {
    el.textContent = '⏱ 0:' + String(left).padStart(2, '0');
    el.style.color = left <= 5 ? '#d64545' : '';
  }
  if (left <= 0) {
    // Time up — mark wrong, move on
    examQTimerFrozen = limit * 1000;
    exam.answers.push({ index: exam.index, q, given: null, correct: false, timedOut: true });
    renderExamFeedback();
    // auto-advance after 1.5s
    afterSpeech(() => { if (exam && exam.index === exam.answers[exam.answers.length - 1].index) advanceExam(); }, 1500);
  }
}
setInterval(examTick, 250);

function renderMap(){
 if(!state)return;
 const w=G.getWorlds(age)[mapWorld],first=mapWorld*20+1,last=first+19,available=G.unlocked(state),count=Array.from({length:20},(_,i)=>i+first).filter(i=>state.stagePassed&&state.stagePassed[i]).length;
 $('mapPanel').style.setProperty('--world',themeHex(w.color));$('mapPanel').style.setProperty('--world-pale',themeHex(w.pastel));
 $('worldIcon').textContent=w.icon;$('worldNo').textContent='World '+(mapWorld+1)+' of 10';$('worldTitle').textContent=w.name;$('worldRange').textContent='Stages '+first+'–'+last;$('worldDone').textContent=count+'/20 passed';$('prevWorld').disabled=mapWorld===0;$('nextWorld').disabled=mapWorld===9;
 let out='';for(let i=first;i<=last;i++){let stars=state.stars[i]||0,passed=state.stagePassed&&state.stagePassed[i],locked=i>available&&!passed,current=i===state.stage;let cls='stage-tile'+(passed?' passed':'')+(current?' playing':'');let sub=passed?'<small aria-hidden="true">'+('★'.repeat(stars))+'</small>':locked?'<span class="tile-lock" aria-hidden="true">🔒</span>':'';out+='<button class="'+cls+'" data-stage="'+i+'" '+(locked?'disabled':'')+' aria-label="Stage '+i+(locked?', locked':passed?', '+stars+' stars':' start')+'" '+(current?'aria-current="step"':'')+'><span>'+i+'</span>'+sub+'</button>'}
 $('stages').innerHTML=out;
 $('stages').querySelectorAll('button:not(:disabled)').forEach(b=>b.onclick=()=>{let s=Number(b.dataset.stage);if(s!==state.stage||state.finished)startStage(s);closeMap();window.scrollTo({top:0,behavior:'smooth'})});
}
function updateTally(){let el=$('tally');if(!el||!state)return;let t=state.tally||{right:0,wrong:0};el.textContent='All answers: ✅ '+t.right+'  ❌ '+t.wrong}
function renderHeader(){updateTally();
 const world=G.getWorlds(age)[Math.floor((state.stage-1)/20)];
 $('worldBadge').textContent='AGE '+age+' · WORLD '+world.world+' · '+world.name.toUpperCase();
 $('heroTitle').textContent=world.title;$('heroSubtitle').textContent=world.desc;$('stageNumber').textContent=state.stage;$('stageLabel').textContent=world.label;$('stageNumber').nextElementSibling.querySelector('small').textContent='STAGE';
 $('hero').style.setProperty('--world',world.color);
 let qs=currentQuestions();$('questionLabel').textContent=state.finished?'Stage complete!':'Question '+(state.index+1)+' / '+qs.length;
 $('questionDots').innerHTML=qs.map((_,i)=>'<i class="'+(state.finished||i<state.index||(i===state.index&&S().answered)?'done':i===state.index?'now':'')+'"></i>').join('');
 $('listen').disabled=state.finished;$('listen').style.opacity=state.finished?'.5':'1'
}
function objectGrid(n,item,opts={}){
 if(n===0)return '<div class="empty-mat">No pictures</div>';
 let compact=opts.compact||n>6,html='<div class="object-grid '+(compact?'compact':'')+'">';
 for(let i=0;i<n;i++){let crossed=opts.crossed&&i>=n-opts.crossed;if(opts.countable){let was=counted.has(i),mark=was?' counted':'';html+='<button type="button" class="object countable'+mark+'" data-object="'+i+'" data-count="'+(was?counted.get(i):'')+'" aria-label="Count picture '+(i+1)+'" '+(S().answered?'disabled':'')+'>'+item+'</button>'}else{html+='<span class="object'+(crossed?' crossed':'')+'" aria-hidden="true">'+item+'</span>'}}return html+'</div>'
}
function dragTray(q){return '<div class="drag-tray">'+q.options.map((a,i)=>{let data=q.data?.find(x=>x.key===a),body=data?(data.symbol?'<span aria-hidden="true" style="color:'+data.color+'">'+data.symbol+'</span>':'<span class="color-dot" style="background:'+data.color+'"></span>'):escapeHtml(String(a)),cls='drag-item'+(S().wrong.includes(a)?' incorrect':'')+(S().answered&&a===q.answer?' correct':''),label=data?data.label:String(a);return '<button type="button" class="'+cls+'" data-index="'+i+'" aria-label="'+escapeHtml(label)+'" '+(S().answered||S().wrong.includes(a)?'disabled':'')+'>'+body+'</button>'}).join('')+'</div>'}
function dragTarget(q){let t=q.target,inner=t.number!==undefined?escapeHtml(String(t.number)):t.symbol?'<span aria-hidden="true" style="color:'+t.color+'">'+t.symbol+'</span>':'<span class="color-dot big" style="background:'+t.color+'"></span>';return '<div class="drag-target"><div class="drag-box" id="dragBox" role="button" aria-label="Box: drop the matching picture here">'+inner+'</div><small>Drag the matching picture into the box</small></div>'}
function bindDrag(q){
 const box=$('dragBox');if(!box)return;let sel=null;
 box.addEventListener('click',()=>{if(sel!==null&&!S().answered)choose(q.options[sel])});
 $('gameContent').querySelectorAll('.drag-item').forEach(b=>{
  b.addEventListener('pointerdown',e=>{if(S().answered||b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY;let ghost=null,moved=false;
   const move=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;ghost=b.cloneNode(true);ghost.classList.add('drag-ghost');document.body.appendChild(ghost)}if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'}};
   const done=()=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',cancel);if(ghost)ghost.remove()};
   const up=ev=>{done();if(moved){const rc=box.getBoundingClientRect();if(ev.clientX>=rc.left&&ev.clientX<=rc.right&&ev.clientY>=rc.top&&ev.clientY<=rc.bottom)choose(q.options[Number(b.dataset.index)])}else{sel=Number(b.dataset.index);$('gameContent').querySelectorAll('.drag-item').forEach(x=>x.classList.toggle('selected',x===b))}};
   const cancel=()=>done();
   b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',cancel);
  })
 })
}
function optionsHtml(q){  // Exam and stage keep their answer state apart; the exam must not read a stage's state (or a null one).
  const st=exam?{wrong:[],answered:exam.answers.some(a=>a.index===exam.index)}:(state||{wrong:[],answered:false});
 if(q.kind==='drag')return dragTray(q);
 if(q.kind==='compare')return '';
 return '<div class="answer-row '+(q.options.length===2?'two':q.options.length===4?'four':'')+'">'+q.options.map((a,i)=>{let data=q.data?.find(x=>x.key===a),named=q.kind==='shapeName'||q.kind==='numberName';let cls='choice'+(named?' named-choice':data?(q.kind==='shape'?' shape-choice':' color-choice'):(typeof a==='number'&&String(a).length>=3?' large-num':''));if(S().wrong.includes(a))cls+=' incorrect';if(S().answered&&a===q.answer)cls+=' correct';let body=named?escapeHtml(data?.label||a):data?(q.kind==='shape'?'<span aria-hidden="true" style="color:'+data.color+'">'+data.symbol+'</span>':'<span class="color-dot" style="background:'+data.color+'"></span>'):escapeHtml(a);let label=data?data.label:String(a);
 return '<button class="'+cls+'" data-index="'+i+'" aria-label="'+escapeHtml(label)+'" '+(S().answered||S().wrong.includes(a)?'disabled':'')+'>'+body+'</button>'}).join('')+'</div>'
}
function compareChoice(q,side){let value=side==='left'?q.a:q.b,cls='compare-group';if(S().wrong.includes(side))cls+=' incorrect';if(S().answered&&q.answer===side)cls+=' correct';return '<button class="'+cls+'" data-index="'+q.options.indexOf(side)+'" aria-label="'+side+' group, '+value+' pictures" '+(S().answered||S().wrong.includes(side)?'disabled':'')+'>'+objectGrid(value,q.item,{compact:true})+'<strong>'+ (side==='left'?'Group A':'Group B')+'</strong></button>'}
function equation(q,sign){return '<div class="'+(q.visual?'equation':'equation-only')+'">'+q.a+' '+sign+' '+q.b+' = ?</div>'}
function groups(a,b,item){return '<div class="group-row">'+Array.from({length:a},()=>'<div class="equal-group">'+Array.from({length:b},()=>'<span>'+item+'</span>').join('')+'</div>').join('')+'</div>'}
function share(q){return '<div class="share-visual">'+objectGrid(q.a,q.item,{compact:true})+'<div class="share-baskets">'+Array.from({length:q.b},()=>'<span>🧺</span>').join('')+'</div></div>'}
function questionMat(q){
 if(q.diagram)return '<div class="diagram">'+q.diagram+'</div>';
 // Some generators give a text 'show' instead of a seq array; show the text rather than crash.
 if((q.kind==='order'||q.kind==='skip'||q.kind==='pattern')&&!Array.isArray(q.seq))return '<div class="equation-only">'+escapeHtml(String(q.show??''))+'</div>';
 // Sign questions from the age-8 generator carry a text 'show' (no a/b): show that text, not 'undefined'.
 if(q.kind==='numberCompare'&&q.a===undefined)return '<div class="equation-only">'+escapeHtml(String(q.show??''))+'</div>';
 // 'count' questions without a count (e.g. 'which group shows 3') show their text, not an object grid.
 if(q.kind==='count'&&q.n===undefined)return '<div class="equation-only">'+escapeHtml(String(q.show??''))+'</div>';
 switch(q.kind){
 case 'count':return objectGrid(q.n,q.item,{countable:true});
 case 'number':return '<div class="mat-number">'+(q.visual||q.word===undefined?escapeHtml(String(q.n??q.show??'')):escapeHtml(q.word))+'</div>';
 case 'numberName':return '<div class="named-mark">'+escapeHtml(String(q.show??q.n??''))+'</div>';
 case 'drag':return dragTarget(q);
 case 'shape':case 'shapeName':return q.visual?'<div class="sample-shape" style="color:'+q.sample.color+'" aria-label="Shape illustration">'+q.sample.symbol+'</div>':'<div class="mat-number wordy">'+escapeHtml(q.sample.label)+'</div>';
 case 'color':return q.visual?'<div class="sample-color" style="background:'+q.sample.color+'" aria-label="Color sample"></div>':'<div class="mat-number wordy">'+escapeHtml(q.sample.label)+'</div>';
 case 'compare':return '<div class="compare-mat">'+compareChoice(q,'left')+compareChoice(q,'right')+'</div>';
 case 'numberCompare':case 'greater':return '<div class="train-row"><span class="named-mark">'+q.a+'</span><span class="symbol">?</span><span class="named-mark">'+q.b+'</span></div>';
 case 'pattern':return '<div class="pattern-row">'+q.seq.map(x=>'<span class="pattern-box">'+x+'</span>').join('')+'<span class="pattern-box missing">?</span></div>';
 case 'order':case 'skip':return '<div class="train-row">'+q.seq.map(x=>x===null?'<span class="train-box missing">?</span>':'<span class="train-box" style="width:auto;min-width:56px;padding:0 8px">'+x+'</span>').join('')+'</div>';
 case 'add':return '<div class="math-visual">'+(q.visual?objectGrid(q.a,q.item,{compact:true})+'<span class="symbol">+</span>'+objectGrid(q.b,q.item,{compact:true}):'')+equation(q,'+')+'</div>';
 case 'subtract':return '<div class="math-visual">'+(q.visual?objectGrid(q.a,q.item,{compact:true,crossed:q.b}):'')+equation(q,'−')+'</div>';
 case 'multiply':return '<div class="math-visual">'+(q.visual?groups(q.a,q.b,q.item):'')+equation(q,'×')+'</div>';
 case 'divide':return '<div class="math-visual">'+(q.visual?share(q):'')+equation(q,'÷')+'</div>';
 case 'bonds':case 'halves':case 'round':case 'puzzle':case 'picadd':case 'colAdd':case 'partwhole':case 'area':case 'circumference':case 'convert':case 'decimals':case 'ratios':case 'exponents':case 'pythagoras':case 'fractions':case 'profitloss':case 'speed':return '<div class="equation-only">'+escapeHtml(q.show)+'</div>';
 case 'missing':case 'multiStep':return '<div class="equation-only">'+escapeHtml(q.expression)+(q.kind==='multiStep'?' = ?':'')+'</div>';
 case 'word':return '<p class="story-text">'+escapeHtml(q.story)+'</p>';
 case 'place':return '<div class="place-mat">'+String(q.n).split('').map(n=>'<span class="place-digit">'+n+'</span>').join('')+'</div>';
 default:return '';
 }}
function renderQuestion(){
 let q=currentQuestion();$('gameContent').innerHTML='<h2 class="prompt">'+escapeHtml(q.prompt)+'</h2><p class="instruction">'+(q.kind==='drag'?'Drag it into the box, or tap it and then tap the box.':q.kind==='compare'?'Tap the correct group.':q.kind==='count'?'Tap each picture to count, then choose.':q.kind==='shapeName'||q.kind==='numberName'?'Listen to the choices if you need help.':'Tap the answer below.')+'</p><div class="play-mat">'+questionMat(q)+'</div>'+optionsHtml(q);
 $('gameContent').querySelectorAll('[data-index]').forEach(b=>b.addEventListener('click',()=>choose(q.options[Number(b.dataset.index)])));
 if(q.kind==='drag')bindDrag(q);
 $('gameContent').querySelectorAll('[data-object]').forEach(b=>b.addEventListener('click',()=>{let n=Number(b.dataset.object);if(S().answered)return;if(!counted.has(n))counted.set(n,counted.size+1);b.classList.add('counted');b.dataset.count=counted.get(n);b.setAttribute('aria-label','Picture '+(n+1)+', counted '+counted.get(n));say(String(counted.get(n)))}));
 renderFeedback()
}
function renderFeedback(){
 const el=$('feedback'),q=currentQuestion(),last=state.index===currentQuestions().length-1;
 if(!S().answered&&timeUpKey===questionKey()){el.className='feedback retry';el.innerHTML='<span aria-hidden="true" style="font-size:23px">⏰</span><div class="message"><strong>Time\'s up!</strong><small>'+escapeHtml(q.hint)+'</small></div><button class="primary green" id="nextQuestion">'+(last?'Finish stage':'Next question')+'</button>';$('nextQuestion').onclick=advance}
 else if(S().answered){el.className='feedback success';el.innerHTML='<span style="font-size:29px" aria-hidden="true">⭐</span><div class="message"><strong>'+praise[(state.stage+state.index)%praise.length]+'</strong><small>You found the right answer.</small></div><button class="primary green" id="nextQuestion">'+(last?'Finish stage':'Next question')+'</button>';$('nextQuestion').onclick=advance}
 else if(S().wrong.length){el.className='feedback retry';el.innerHTML='<span aria-hidden="true" style="font-size:23px">💛</span><div class="message"><strong>Try again!</strong><small>'+escapeHtml(q.hint)+'</small></div>'}
 else{el.className='feedback';el.innerHTML='<span aria-hidden="true">👆</span> '+(q.kind==='compare'?'Choose a group to answer.':'Pick the correct answer.')}
}
function choose(value){
  if(exam){answerExamQuestion(value);return}
 if(S().answered||state.finished||S().wrong.includes(value)||timeUpKey===questionKey())return;let q=currentQuestion();if(value===q.answer){state.answered=true;state.tally=state.tally||{right:0,wrong:0};state.tally.right++;updateTally();persist();chime(true);let reinforce=q.kind==='shape'||q.kind==='shapeName'||q.kind==='color'||q.kind==='number'||q.kind==='numberName'||q.kind==='count'?' '+(typeof value==='number'?G.word(value):value)+'.':'';say('Great job!'+reinforce);renderHeader();renderQuestion();if($('nextQuestion'))$('nextQuestion').focus({preventScroll:true});let k=questionKey();afterSpeech(()=>{if(S().answered&&!state.finished&&questionKey()===k)advance()},1200)}
 else{S().wrong.push(value);if(!state.misses.includes(state.index))state.misses.push(state.index);state.tally=state.tally||{right:0,wrong:0};state.tally.wrong++;persist();chime(false);say('Try again. '+q.hint);renderQuestion()}
}
function correctCount(r){let done=r.answered?r.index+1:r.index;return Math.max(0,done-r.misses.filter(i=>i<done).length)}
function finishStage(){let r=state,total=currentQuestions().length,correct=correctCount(r),passed=correct>=passMark(total),stars=G.earned(r.misses);r.finished=true;
 let doneStage=r.stage;r.result={stage:doneStage,correct,total,stars,passed};r.stars=r.stars||{};r.stars[doneStage]=Math.max(r.stars[doneStage]||0,stars);
 if(passed){r.stagePassed=r.stagePassed||{};r.stagePassed[doneStage]=true;if(r.stage<200)r.stage=r.stage+1;mapWorld=Math.floor((r.stage-1)/20)}
 persist();renderAll();if(passed){celebrate(r.stage===200);fanfare(r.stage===200)}
 if(passed)say(r.stage===200?'You finished the whole adventure!':'Stage complete. Well done!');
 else say('Good try. You got '+correct+' out of '+total+'. You need '+passMark(total)+' to unlock the next stage.');
}
function advance(){let r=state;if(!r.answered&&timeUpKey!==questionKey())return;if(r.index===currentQuestions().length-1){finishStage();return}r.index++;r.answered=false;r.wrong=[];counted.clear();persist();renderHeader();renderQuestion();speakQuestion()}
function startStage(s){if(s<1||s>200||s>G.unlocked(state)&&!state.stagePassed?.[s])return;state.stage=s;state.attempts[s]=(state.attempts[s]||0)+1;state.index=0;state.misses=[];state.wrong=[];state.answered=false;state.finished=false;state.result=null;counted.clear();mapWorld=Math.floor((s-1)/20);persist();renderAll();speakQuestion()}
function renderComplete(){let r=state,R=r.result||{stage:r.stage,correct:correctCount(r),total:currentQuestions().length,stars:G.earned(r.misses),passed:!!(r.stagePassed&&r.stagePassed[r.stage])},total=R.total,correct=R.correct,passed=R.passed,stars=R.stars,all=passed&&R.stage===200,worldDone=passed&&R.stage%20===0,pct=Math.round(correct/total*100),threshold=passMark(total);
 let title=all?'Adventure complete!':!passed?'Not quite yet':worldDone?'World complete!':'Stage '+R.stage+' complete!';
 let subtitle=all?'You explored all 200 stages!':!passed?'You got '+correct+' / '+total+' ('+pct+'%). You need '+threshold+' correct to unlock the next stage.':'Wonderful work, little explorer!';
 let nextUp='';if(passed&&R.stage<200){let n=R.stage+1,w=G.getWorlds(age)[Math.floor((n-1)/20)];nextUp='<div class="next-up" style="display:flex;gap:12px;align-items:center;margin:14px auto;padding:10px 14px;border-radius:16px;background:'+w.pastel+';max-width:340px;text-align:left;color:#3b2b6b"><span style="font-size:30px" aria-hidden="true">'+w.icon+'</span><div><small style="font-weight:700;letter-spacing:.04em">NEXT · STAGE '+n+'</small><strong style="display:block">'+escapeHtml(w.label)+'</strong><span>'+escapeHtml(w.title)+'</span></div></div>'}
 let actions='';
 if(!passed)actions+='<button class="primary green" id="retryStage">🔁 Try again</button>';
 else if(!all)actions+='<button class="primary green" id="continueStage">▶ Play stage '+(R.stage+1)+'</button>';
 else actions+='<button class="primary green" id="backToMap">🗺️ Explore the map</button>';

 $('gameContent').innerHTML='<div class="complete-card"><div class="trophy" aria-hidden="true">'+(all?'🏰':!passed?'💪':worldDone?'🏆':'🎉')+'</div><h2>'+title+'</h2><div class="big-stars" aria-label="'+stars+' out of 3 stars">'+Array.from({length:3},(_,i)=>'<span class="'+(i>=stars?'empty':'')+'">⭐</span>').join('')+'</div><p>'+subtitle+'</p>'+nextUp+'<div class="completion-actions">'+actions+'</div></div>';
 $('feedback').className='feedback';$('feedback').innerHTML='';
 const retry=$('retryStage'),cont=$('continueStage');
 if(retry)retry.onclick=()=>startStage(state.stage);
 if(cont)cont.onclick=()=>startStage(R.stage+1);

 const back=$('backToMap');if(back)back.onclick=()=>{if(window.innerWidth<=700)openMap();else{$('prevWorld').focus();$('mapPanel').scrollIntoView({behavior:'smooth'})}}
}
function updateLittle(){if(!state)return;$('littleStage').textContent='Stage '+state.stage;$('littlePrev').disabled=state.stage<=1;$('littleNext').disabled=state.stage+1>G.unlocked(state)||state.stage>=200;$('littleReset').textContent='↺ Reset';resetPending=false;}
$('littlePrev').onclick=()=>{if(state&&state.stage>1)startStage(state.stage-1)};
$('littleNext').onclick=()=>{if(state&&state.stage<200)startStage(state.stage+1)};
$('littleReset').onclick=()=>{if(!resetPending){resetPending=true;$('littleReset').textContent='Sure?';setTimeout(()=>{if(resetPending){resetPending=false;$('littleReset').textContent='↺ Reset'}},4000);return}resetPending=false;state=G.fresh(age);state.attempts[1]=1;mapWorld=0;counted.clear();persist();renderAll()};
function renderAll(){if(!state)return;updateTop();updateLittle();renderMap();renderHeader();if(state.finished)renderComplete();else renderQuestion()}
function openMap(){$('mapPanel').classList.add('open');$('overlay').classList.add('show');$('closeMap').focus({preventScroll:true})}
function closeMap(){$('mapPanel').classList.remove('open');$('overlay').classList.remove('show')}
function renderSyllabus(){let el=$('syllabusList');if(!el)return;if(!age){el.innerHTML='<p>Choose a learning age first to see its official class outline.</p>';return}let s=G.syllabusByAge[age];el.innerHTML='<h4>'+escapeHtml(s.klass)+'</h4><p class="syllabus-note">'+escapeHtml(s.note)+'</p>'+(s.topics.length?'<ul class="syllabus-list">'+s.topics.map(t=>'<li>'+escapeHtml(t)+'</li>').join('')+'</ul>':'')}
function questionKey(){return 's'+age+':'+state.stage+':'+(state.attempts[state.stage]||0)+':'+state.index}
function timeUp(k){
  let r=state;
  if(r.answered||r.finished||timeUpKey===k)return;
  timeUpKey=k;
  if(!r.misses.includes(r.index))r.misses.push(r.index);
  persist();
  chime(false);
  say("Time's up. Let's try the next one.");
  renderQuestion();
  const kAtTimeup = k;
  const idxAtTimeup = r.index;
  afterSpeech(()=>{
    if(state && state.index === idxAtTimeup && questionKey() === kAtTimeup && !S().answered && !state.finished) {
      advance();
    }
  }, 1500);
}
function renderTimer(){
 let el=$('questionTimer');if(!el)return;el.hidden=false;
 try{drawTimer(el)}catch(err){console.error('question timer:',err)}
}
function drawTimer(el){
 if(!state||state.finished){el.hidden=true;return}
 if(!storage.timer){el.hidden=true;return}
 el.hidden=false;
 let k=questionKey(),limit=G.questionSeconds(currentQuestion());
 if(k!==timerKey){timerKey=k;timerStart=Date.now();timerFrozen=null}
 let done=S().answered||timeUpKey===k;
 if(done){if(timerFrozen===null)timerFrozen=Date.now()-timerStart}else timerFrozen=null;
 let ms=timerFrozen??(Date.now()-timerStart),left=Math.max(0,limit-Math.floor(ms/1000));
 el.textContent='⏱ 0:'+String(left).padStart(2,'0');
 el.style.color=!done&&left<=5?'#d64545':'';
 if(!done&&left===0)timeUp(k);
}
setInterval(renderTimer,250);
function updateTimerToggle(){$('timerToggle').textContent='Question timer: '+(storage.timer?'on':'off')}
$('timerToggle').onclick=()=>{storage.timer=!storage.timer;storage.timerPick=true;persist();updateTimerToggle();renderTimer()};
$('prevWorld').onclick=()=>{mapWorld=Math.max(0,mapWorld-1);renderMap()};$('nextWorld').onclick=()=>{mapWorld=Math.min(9,mapWorld+1);renderMap()};
$('openMap').onclick=openMap;$('closeMap').onclick=closeMap;$('overlay').onclick=closeMap;
$('childName').addEventListener('input',e=>{draftName=G.cleanName(e.target.value);formDirty=true;renderAge()});
document.querySelectorAll('.gender-btn').forEach(b=>{b.classList.toggle('selected',b.dataset.gender===gender);b.onclick=()=>{draftGender=b.dataset.gender;formDirty=true;renderAge()}});applyTheme();
function kidOf(id){return(storage.children||[]).find(k=>k.id===id)||null}
function activeKid(){return kidOf(storage.activeId)}
function migrateKids(){if(!Array.isArray(storage.children))storage.children=[];if(!storage.children.length&&storage.name){const id='k'+Date.now().toString(36);storage.children.push({id,name:storage.name,gender:gender||'',age:G.ages.includes(storage.age)?storage.age:null});storage.activeId=id}if(storage.activeId&&!kidOf(storage.activeId))storage.activeId=null}
function loadDraftFromActive(){formOpen=!(storage.children||[]).length;const a=activeKid();if(a){draftName=a.name||'';draftGender=a.gender||'';selectedAge=a.age||null;formDirty=false;editingId=null;if((a.gender||'')!==gender)setGender(a.gender||'')}else{draftName='';draftGender='';selectedAge=null;formDirty=true;editingId=null}renderAge()}
function selectKid(id){if(id===storage.activeId&&!formDirty)return;const next=kidOf(id);if(!next)return;persist();const cur=activeKid();if(!(cur&&cur.id===id)){if(cur)cur.profiles=storage.profiles;storage.profiles=next.profiles||{};delete next.profiles}storage.activeId=id;storage.name=next.name;storage.age=next.age||null;state=null;age=null;counted.clear();loadDraftFromActive();persist()}
function chooseKid(id){chosenId=id;formOpen=false;editingId=null;formDirty=false;renderAge()}
function switchTo(k){if(k.id!==storage.activeId)selectKid(k.id)}
function progressOf(k,a){const pr=k.id===storage.activeId?storage.profiles:(k.profiles||{});return Object.keys(pr[a]?.stagePassed||{}).length}
function editKid(id){const k=kidOf(id);if(!k)return;formOpen=true;editingId=id;draftName=k.name||'';draftGender=k.gender||'';selectedAge=k.age||null;formDirty=true;renderAge();document.querySelector('#ageSetup .age-picker').scrollIntoView({behavior:'smooth',block:'start'})}
function addKidForm(){formOpen=true;editingId=null;draftName='';draftGender='';selectedAge=null;formDirty=true;renderAge();document.querySelector('#ageSetup .age-picker').scrollIntoView({behavior:'smooth',block:'start'})}
function renderKids(){const el=$('kidList');if(!el)return;const kids=storage.children||[];el.innerHTML=(kids.length?kids.map(k=>{const on=k.id===chosenId;return '<div class="kid-card'+(on?' active':'')+'" data-kid="'+k.id+'"><span class="kid-avatar" aria-hidden="true">'+(k.gender==='boy'?'👦':k.gender==='girl'?'👧':'🧒')+'</span><div class="kid-info"><strong>'+escapeHtml(k.name||'Child')+'</strong><small>'+(k.age?'Age '+k.age:'No age yet')+'</small></div><button type="button" class="kid-edit" data-edit="'+k.id+'" aria-label="Edit '+escapeHtml(k.name||'child')+'" title="Edit">✏️</button></div>'}).join(''):'<p class="kid-empty">No saved users yet. Pick an age, colors and name, then press Save.</p>')+'<button type="button" id="addKid" class="secondary kid-add">➕ Add new user</button>';el.querySelectorAll('.kid-card').forEach(c=>c.onclick=()=>chooseKid(c.dataset.kid));el.querySelectorAll('.kid-edit').forEach(b=>b.onclick=e=>{e.stopPropagation();editKid(b.dataset.edit)});$('addKid').onclick=addKidForm}
$('saveKid').onclick=()=>{if(!selectedAge||!draftName||!draftGender)return;const k=editingId?kidOf(editingId):null;if(k){k.name=draftName;k.gender=draftGender;k.age=selectedAge;chosenId=k.id;if(k.id===storage.activeId){storage.name=draftName;storage.age=selectedAge;setGender(draftGender);persist()}else persist()}else{persist();const cur=activeKid();if(cur)cur.profiles=storage.profiles;const id='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);storage.children.push({id,name:draftName,gender:draftGender,age:selectedAge});storage.activeId=id;chosenId=id;storage.profiles={};state=null;age=null;storage.name=draftName;storage.age=selectedAge;counted.clear();setGender(draftGender);persist()}formDirty=false;editingId=null;formOpen=false;renderAge();updateTop()};
$('startAge').onclick=async()=>{const k=kidOf(chosenId);if(!k||!k.age)return;switchTo(k);await enterAge(k.age)};if($('startExam'))$('startExam').onclick=()=>{const k=kidOf(chosenId);if(!k||!k.age)return;switchTo(k);beginExam(k.age)};$('cancelAge').onclick=()=>{if(age){$('ageSetup').hidden=true;$('gameLayout').hidden=false;renderAll();return}loadDraftFromActive()};$('changeAge').onclick=()=>{if(exam)exitExam();else showAge()};
$('sound').onclick=()=>{storage.sound=!storage.sound;persist();if(!storage.sound)stopSpeech();else say('Sound on');updateTop()};
$('listen').onclick=()=>{if(exam){if(!window.speechSynthesis){$('feedback').textContent='Voice prompts are not available in this browser.';return}speakExamQuestion(true);return}if(state&&!state.finished){if(!window.speechSynthesis){$('feedback').textContent='Voice prompts are not available in this browser.';return}speakQuestion(true)}};
$('parents').onclick=()=>{if(!state)return;resetPending=false;$('reset').textContent='Reset age '+age+' progress';$('resetMessage').textContent=storageOK?'':'This browser could not save progress. Allow local storage to save your adventure.';renderStorageStatus();updateTimerToggle();renderSyllabus();$('importMessage').textContent='';$('parentDialog').showModal()};
$('switchAgeSettings').onclick=()=>{$('parentDialog').close();showAge()};
$('reset').onclick=()=>{if(!resetPending){resetPending=true;$('reset').textContent='Confirm reset';$('resetMessage').textContent='This removes earned stars and passed stages for age '+age+' on this device. Tap once more to confirm.';return}state=G.fresh(age);state.attempts[1]=1;mapWorld=0;counted.clear();persist();renderAll();$('parentDialog').close();resetPending=false};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMap()});window.addEventListener('resize',()=>{if(window.innerWidth>700)closeMap()});
function renderStorageStatus(){let el=$('storageStatus');if(!el)return;el.textContent=!storageOK?'This browser cannot save progress right now. Save a backup file to keep your stars.':storageSafe?'Progress is saved in this browser on this device, and the browser has agreed to keep it.':'Progress is saved in this browser on this device. Save a backup file too, in case browser data is cleared.'}
$('exportProgress').onclick=()=>{try{persist();let blob=new Blob([G.exportBackup(storage)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='little-number-explorers-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('importMessage').textContent='Backup file created. Keep it somewhere safe.'}catch(e){$('importMessage').textContent='Could not create a backup on this device.'}};
$('importProgress').onchange=async e=>{let file=e.target.files[0];e.target.value='';if(!file)return;try{let restored=G.importBackup(await file.text());if(!confirm('Restore this backup? It replaces the progress saved on this device.'))return;storage=restored;migrateKids();loadDraftFromActive();state=null;age=null;counted.clear();resetPending=false;try{localStorage.setItem(KEY,JSON.stringify(storage));storageOK=true}catch(err){storageOK=false}$('parentDialog').close();if(storage.age&&G.ages.includes(storage.age))await enterAge(storage.age,false);else showAge()}catch(err){$('importMessage').textContent=err.message||'Could not restore this file.'}};
function showHomeReport(a){const st=G.sanitize(storage.profiles[a],a);const stats=E.examStats(st,a);const box=$('homeReport');const hide=(h)=>{document.querySelector('#ageSetup .age-banner').hidden=h;document.querySelector('#ageSetup .age-picker').hidden=h};const back=()=>{box.hidden=true;box.innerHTML='';hide(false);renderAge();updateTop()};if(!stats.count){box.innerHTML='<h2>No exams yet for age '+a+'</h2><p>Take an exam to see the report here.</p><div class="exam-actions"><button type="button" id="homeReportBack" class="primary">Back</button></div>'}else{const rows=stats.recent.map(e=>'<tr><td>'+new Date(e.at).toLocaleDateString()+'</td><td>'+e.score+' / '+e.total+'</td><td>'+e.percent+'%</td><td>'+Math.floor(e.secs/60)+':'+String(e.secs%60).padStart(2,'0')+'</td></tr>').join('');box.innerHTML='<h2>Exam report · Age '+a+'</h2><div class="report-stats"><div><strong>'+stats.count+'</strong><span>exams</span></div><div><strong>'+stats.avgPercent+'%</strong><span>average</span></div><div><strong>'+stats.bestPercent+'%</strong><span>best</span></div></div>'+'<table class="report-table"><thead><tr><th>Date</th><th>Mark</th><th>Score</th><th>Time</th></tr></thead><tbody>'+rows+'</tbody></table>'+'<div class="exam-actions"><button type="button" id="homeReportBack" class="primary">Back</button></div>'}box.hidden=false;hide(true);$('homeReportBack').onclick=back;window.scrollTo({top:0,behavior:'smooth'});}
$('homeReportBtn').onclick=()=>{const k=kidOf(chosenId);if(!k||!k.age)return;switchTo(k);showHomeReport(k.age)};
let themeMode=(()=>{try{return localStorage.getItem('lne-theme')||'day'}catch(e){return 'day'}})();
function applyThemeMode(){const dark=themeMode==='night'||(themeMode==='auto'&&!!window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);document.body.classList.toggle('night',dark);document.querySelectorAll('.theme-opt').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===themeMode)))}
function setThemeMode(m){themeMode=m;try{localStorage.setItem('lne-theme',m)}catch(e){}applyThemeMode()}
$('settingsBtn').onclick=()=>$('settingsDialog').showModal();
document.querySelectorAll('.theme-opt').forEach(b=>b.onclick=()=>setThemeMode(b.dataset.theme));
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themeMode==='auto')applyThemeMode()});
applyThemeMode();migrateKids();loadDraftFromActive();updateTop();
