import {energyScene} from './energy-scene.js?v=labreview1';
import {mountEnergyPreviews} from './energy-previews.js?v=labreview1';
import {energyTopics} from './energy-topics.js?v=vectors1';
import {Experiment,definitions,defaults,energyInfo,DT} from './physics.js?v=labreview1';
import {translate, getLanguage, getLocale, initLanguage} from './i18n.js?v=locale2';
const $=id=>document.getElementById(id), ids=Object.keys(definitions);
const parameterDigits=step=>step<0.1?2:step<1?1:0;
const fmt=(n,d=2)=>new Intl.NumberFormat(getLocale(),{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let pauseBottom=false;
let current='pendulum',params=defaults(current),losses=false,model,running=false,history=[],lastSample=0,view='bars',toastTimer,accumulator=0;
let journal=[];try{const saved=JSON.parse(localStorage.getItem('energy-lab-journal-v1')||'[]');if(Array.isArray(saved))journal=saved.filter(x=>x&&definitions[x.experiment]&&x.snapshot?.e&&x.params&&typeof x.id==='string').slice(-100);}catch{}
function notify(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500);}
function persist(){try{localStorage.setItem('energy-lab-journal-v1',JSON.stringify(journal));}catch{notify('Не вдалося зберегти записи в браузері. Експортуй CSV.');}$('journalCount').textContent=journal.length;}
const icons={
 pendulum:'<path d="M6 5h24M18 5v3m0 0 11 18"/><path d="M18 8v20" stroke-dasharray="2 3" opacity=".35"/><circle cx="29" cy="27" r="5" fill="currentColor" stroke="none"/>',
 track:'<path d="M2 9q16 39 32 0"/><path d="m6 7 7 10-7 5L1 12Z" fill="currentColor" stroke="none"/>',
 spring:'<path d="M3 5v27M4 18h4l3-7 4 14 4-14 4 14 3-7h5"/><rect x="29" y="12" width="6" height="13" rx="2" fill="currentColor" stroke="none"/>',
 collision:'<rect x="2" y="15" width="12" height="11" rx="2"/><rect x="22" y="15" width="12" height="11" rx="2"/><path d="M6 29h4m16 0h4M16 9l2 4 2-4"/>',
 lamp:'<path d="M13 27c0-6-5-5-5-13a10 10 0 0 1 20 0c0 8-5 7-5 13m-10 0h10m-10 4h10m-8 4h6M18 0v-3M3 4 0 1m33 3 3-3"/><path d="m15 15 3 7 3-7"/>'
};
function icon(id){return `<svg viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;}
const tasks={
 pendulum:[['Удвічі важчий тягарець','Як маса змінює запас енергії та швидкість маятника?',{mass:2},false,'Порівняй з масою 1 кг за тих самих довжини й кута. Енергія подвоюється, а швидкість у відповідній точці та період залишаються тими самими.'],['Куди переходить енергія?','Додай опір і простеж за помаранчевою частиною балансу.',{damping:0.5},true,'Рух згасає, а внутрішня енергія зростає. Сума всіх трьох складових залишається сталою.'],['Відпусти з більшої висоти','Як початковий кут впливає на швидкість унизу?',{angle:75},false,'Без опору більший кут означає більшу початкову висоту: v внизу = √(2gL(1 − cos θ₀)).'] ],
 track:[['Стартуй вище','Чи стане швидкість удвічі більшою, якщо висота подвоїться?',{height:4},false,'Порівняй висоти 2 і 4 м без опору. За v = √(2gh) швидкість зросте у √2 раза.'],['Додай опір','Чи повернеться візок на початкову висоту?',{damping:0.4},true,'На кожному проході частина механічної енергії переходить у внутрішню. Візок підіймається дедалі нижче.'],['Важчий візок','Порівняй рух візків масою 2 та 4 кг.',{mass:4},false,'За однакової висоти й без опору швидкість не залежить від маси. Потенціальна й кінетична енергії пропорційні масі.'] ],
 spring:[['Розтягни удвічі сильніше','Порівняй розтягнення 0,4 і 0,8 м. Як зміниться запас енергії?',{amplitude:0.8},false,'Пружна енергія залежить від квадрата розтягнення: вона зросте в 4 рази.'],['Жорсткіша пружина','Як жорсткість змінює рух і максимальну швидкість?',{stiffness:80},false,'Без опору за однакового розтягнення E₀ = kA²/2, а vmax = A√(k/m). За більшої жорсткості пружини вантаж коливається з більшою частотою.'],['Коливання згасають','Увімкни опір і спостерігай за сумою енергій.',{damping:0.6},true,'Амплітуда зменшується, внутрішня енергія зростає. Механічна енергія та ΔU разом дають початковий запас.'] ],
 collision:[['Обмін швидкостями','Зіштовхни однакові візки пружно.',{mass:1,mass2:1,velocity:3,velocity2:0},false,'Для однакових мас у пружному одновимірному зіткненні візки обмінюються швидкостями.'],['Візки зчепилися','Обери e = 0. Що збережеться після удару?',{restitution:0},true,'Після удару обидва візки рухаються з однаковою швидкістю. Імпульс і повна енергія зберігаються; кінетична енергія зменшується.'],['Важчий другий візок','Порівняй швидкості та енергії після зіткнення.',{mass:1,mass2:3,velocity:3,velocity2:0,restitution:0.5},true,'Легкий візок може відскочити назад. Напрямок швидкості важливий для імпульсу, а кінетична енергія завжди невід’ємна.'] ],
 lamp:[['Світло чи нагрівання?','Порівняй η = 5% та η = 35% за однакової потужності.',{efficiency:5},false,'Обидві лампи витрачають однакову енергію за той самий час. За η = 35% більше енергії переходить у видиме світло.'],['Подвій потужність','Як зміниться час роботи батареї?',{power:80},false,'За E₀ = 1000 Дж збільшення потужності з 40 до 80 Вт скорочує час роботи з 25 до 12,5 с.'],['Більший запас','Чи вплине ємність батареї на потужність світла?',{capacity:2000},false,'За сталої потужності більший запас подовжує роботу. Світлова потужність ηP залишається такою самою.'] ]
};
function energyURL(id='',section=''){
 const url=new URL(location.pathname,location.origin);
 url.searchParams.set('lang',getLanguage());
 if(id)url.searchParams.set('experiment',id);
 url.hash=section;
 return url;
}
function tabs(){
 function link(id,active){
  return `<a class="experiment-tab" href="${esc(energyURL(id).href)}"${active?' aria-current="page"':''}>${icon(id)}<span>${definitions[id].name}</span></a>`;
 }
 if(!$('energyHome').hidden)mountEnergyPreviews($('experimentLinks'),getLanguage(),id=>energyURL(id).href);
 $('experimentTabs').innerHTML=ids.map(id=>link(id,id===current)).join('');
 document.querySelectorAll('[data-home-section]').forEach(a=>{a.href=energyURL('',a.dataset.homeSection);});
 document.querySelector('.site-header .brand').href=energyURL();
 $('moreTheoryButton').href=energyURL('',{pendulum:'energy-transformations',track:'energy-friction',spring:'energy-damping',collision:'energy-collisions',lamp:'energy-power'}[current]);
}
// Sliders retain the last adjustable setting. Reports always use the active physics.
function effective(p,on){
 const result={...p};
 if(!on && 'restitution' in p)result.restitution=1;
 if(!on && 'damping' in p)result.damping=0;
 return result;
}
function entry(r){
 const on=r.losses && !(r.experiment==='collision' && r.params.restitution===1);
 return {...r,losses:on,params:effective(r.params,on)};
}
function selectExperiment(id,p={},l=false){current=id;params={...defaults(id),...p};losses=l&&!(id==='collision'&&params.restitution===1);tabs();renderControls();renderTasks();reset();}
function renderControls(){
 const def=definitions[current];$('experimentTitle').textContent=def.name;$('experimentNumber').textContent=`ДОСЛІД 0${ids.indexOf(current)+1} · ${def.subtitle.toUpperCase()}`;$('currentFormula').textContent=def.formula;$('systemBoundary').textContent=def.system;
 $('scene').setAttribute('aria-label',`${def.name}: анімована модель. Числові значення наведено під нею.`);
 $('modeControls').innerHTML=current==='lamp'?'<div class="mode-toggle"><button data-lamp="35">Світлодіодна</button><button data-lamp="5">Розжарювання</button></div><p class="mode-description">Навчальні приклади η = 35% та 5%.</p>':`<div class="mode-toggle"><button data-losses="0" class="${!losses?'active':''}" aria-pressed="${!losses}">${current==='collision'?'Пружне зіткнення':'Без опору'}</button><button data-losses="1" class="${losses?'active':''}" aria-pressed="${losses}">${current==='collision'?'Непружне зіткнення':'З опором'}</button></div><p class="mode-description">${current==='collision'?(!losses?'e = 1: кінетична енергія зберігається.':'Змінюй e, щоб дослідити перетворення енергії.'):(!losses?'Ідеальна модель: механічна енергія стала.':'Опір перетворює механічну енергію у внутрішню.')}</p>`;
 $('parameterControls').innerHTML=def.params.map(([key,label,unit,min,max,step])=>{const disabled=['damping','restitution'].includes(key)&&!losses;return `<div class="parameter ${disabled?'disabled':''}"><div class="parameter-label"><label for="param-${key}">${label}</label><output id="value-${key}" class="parameter-value" for="param-${key}"></output></div><input type="range" id="param-${key}" data-param="${key}" min="${disabled&&key==='damping'?0:min}" max="${max}" step="${step}" value="${effective(params,losses)[key]}" ${disabled?'disabled':''}><div class="range-extents"><span>${fmt(disabled&&key==='damping'?0:min,parameterDigits(step))} ${unit}</span><span>${fmt(max,parameterDigits(step))} ${unit}</span></div></div>`}).join('');
 if(current==='pendulum'){
   const label=document.createElement('label'), box=document.createElement('input');
   box.type='checkbox';box.id='pauseBottom';box.checked=pauseBottom;
   box.addEventListener('change',()=>pauseBottom=box.checked);
   label.append(box,' ',({uk:'Пауза в нижній точці',en:'Pause at the lowest point',it:'Pausa nel punto più basso',es:'Pausa en el punto más bajo'})[getLanguage()]);
   $('modeControls').append(label);
 }
 updateValues();
 const hint=current==='lamp'?['Світло — лише частина балансу','Зменшення коефіцієнта корисної дії (ККД) не порушує закон збереження енергії: більше енергії переходить у тепло.']:current==='collision'?['Кінетична енергія може зменшитися','Перевір непружне зіткнення: зменшення енергії руху дорівнює приросту внутрішньої енергії.']:['А якщо додати опір?','Увімкни «З опором». Рух поступово згасне, а помаранчева частина балансу зростатиме.'];$('insightTitle').textContent=hint[0];$('insightText').textContent=hint[1];
}
function updateValues(){for(const [key,,unit,,,step] of definitions[current].params){const digits=parameterDigits(step);const val=effective(params,losses)[key];$(`value-${key}`).textContent=`${fmt(val,digits)} ${unit}`;$(`param-${key}`).setAttribute('aria-valuetext',`${fmt(val,digits)} ${unit}`);}if(current==='lamp')document.querySelectorAll('[data-lamp]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.lamp)===params.efficiency);b.setAttribute('aria-pressed',Number(b.dataset.lamp)===params.efficiency?'true':'false');});}
function renderTasks(){$('challengeCards').innerHTML=tasks[current].map((t,i)=>`<article class="challenge-card"><span class="challenge-number">0${i+1} / МІНІДОСЛІД</span><h3>${t[0]}</h3><p>${t[1]}</p><button data-task="${i}">Підготувати дослід <span>↗</span></button><details><summary>Пояснення</summary><p>${t[4]}</p></details></article>`).join('');}
function reset(){running=false;model=new Experiment(current,params,losses);history=[model.snapshot()];lastSample=0;accumulator=0;createEnergyLegend();createLiveData();syncPlay();render();}
function syncPlay(){ $('playIcon').textContent=running?'Ⅱ':model.done?'↺':'▶';$('playLabel').textContent=running?'Пауза':model.done?'Повторити':model.t?'Продовжити':'Почати дослід';$('statusText').textContent=running?'Дослід триває':model.done?'Дослід завершено':model.t?'На паузі':'Готовий до запуску';$('statusBadge').classList.toggle('running',running);$('playButton').setAttribute('aria-pressed',String(running));$('stepButton').disabled=running||model.done;}
function togglePlay(){if(model.done)reset();running=!running;accumulator=0;syncPlay();}
function advance(){
 const crossed=model.step(undefined,running&&current==='pendulum'&&pauseBottom);
 if(crossed){
  running=false;syncPlay();
 }
 if(crossed||model.t-lastSample>=0.1-1e-8||model.done){history.push(model.snapshot());lastSample=model.t;while(history.length>1&&history[0].t<model.t-30)history.shift();}if(model.done){running=false;syncPlay();}}
function createEnergyLegend(){const keys=definitions[current].keys;$('energyLegend').innerHTML=keys.map(k=>`<div class="energy-item"><span class="energy-item-label"><i class="color-dot" style="background:${energyInfo[k][1]}"></i>${k==='thermal'?(current==='lamp'?'Передана теплота':'Приріст внутрішньої енергії'):energyInfo[k][0]}</span><strong id="energy-${k}"></strong><span class="percent" id="percent-${k}"></span></div>`).join('');$('stackedBar').innerHTML=keys.map(k=>`<div id="bar-${k}" style="background:${energyInfo[k][1]}"></div>`).join('');$('chartLegend').innerHTML=keys.map(k=>`<span><i class="color-dot" style="background:${energyInfo[k][1]}"></i>${k==='thermal'?(current==='lamp'?'Теплота Q':'Внутрішня енергія ΔU'):energyInfo[k][0]}</span>`).join('')+'<span><i class="color-dot" style="background:#30263A"></i>Повний баланс</span>';}
function createLiveData(){let items=current==='lamp'?[['t','Час','с'],['remaining','Запас','%'],['power','Потужність','Вт']]:current==='collision'?[['t','Час','с'],['v1','v₁ₓ','м/с'],['v2','v₂ₓ','м/с'],['momentum','Імпульс','кг·м/с']]:[['t','Час','с'],[current==='spring'?'position':'height',current==='spring'?'Зміщення':'Висота','м'],['speed','Швидкість','м/с']];$('liveData').innerHTML=items.map(([k,l,u])=>`<div>${l}<strong><span id="live-${k}">0</span> <small>${u}</small></strong></div>`).join('');}
function energyRender(s){const keys=definitions[current].keys;for(const k of keys){$(`energy-${k}`).innerHTML=`${fmt(s.e[k])} <small>Дж</small>`;$(`percent-${k}`).textContent=fmt(100*s.e[k]/model.initial,1)+'%';$(`bar-${k}`).style.width=100*Math.max(0,s.e[k])/model.initial+'%';}$('stackedBar').setAttribute('aria-label',keys.map(k=>`${energyInfo[k][0]}: ${fmt(s.e[k])} Дж`).join('; '));$('totalEnergy').innerHTML=`${fmt(s.total)} <small>Дж</small>`;const err=Math.abs(s.error)*100;$('numericalError').textContent=err<.001?'Похибка обчислення < 0,001%':`Похибка обчислення ${fmt(err,3)}%`;$('balanceBadge').textContent=err<.1?'✓ Енергія зберігається':'Перевір числову похибку';if(view==='graph')drawGraph(s);}
function drawGraph(s){const W=700,H=210,L=48,R=15,T=18,B=35,min=Math.max(0,s.t-30),max=Math.max(10,s.t),x=t=>L+(t-min)/(max-min)*(W-L-R),y=e=>H-B-e/(model.initial*1.12)*(H-T-B);let svg='';for(let i=0;i<=4;i++){const value=model.initial*i/4,Y=y(value);svg+=`<line x1="${L}" y1="${Y}" x2="${W-R}" y2="${Y}" stroke="#e5dfea"/><text x="${L-8}" y="${Y+3}" text-anchor="end" fill="#9685a3" font-size="9">${fmt(value,value>100?0:1)}</text>`;}for(let i=0;i<=5;i++){const t=min+(max-min)*i/5;svg+=`<text x="${x(t)}" y="${H-13}" text-anchor="middle" fill="#9685a3" font-size="9">${fmt(t,1)}</text>`;}svg+='<text x="12" y="12" fill="#8d7a9a" font-size="9">Дж</text><text x="680" y="202" fill="#8d7a9a" font-size="9">с</text>';const samples=[...history,s];for(const key of [...definitions[current].keys,'total']){let pts=[];samples.forEach((h,i)=>{if(current==='collision'&&i&&samples[i-1].t<model.contactTime&&h.t>=model.contactTime){pts.push(`${x(model.contactTime)},${y(key==='total'?samples[i-1].total:samples[i-1].e[key])}`);pts.push(`${x(model.contactTime)},${y(key==='total'?h.total:h.e[key])}`);}pts.push(`${x(h.t)},${y(key==='total'?h.total:h.e[key])}`);});svg+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${key==='total'?'#30263A':energyInfo[key][1]}" stroke-width="${key==='total'?1.5:2.5}" ${key==='total'?'stroke-dasharray="5 4"':''}/>`;}$('chart').innerHTML=svg;}
function renderScene(){
 const {svg,caption}=energyScene(current,model,fmt);
 $('sceneCaption').textContent=caption;
 $('scene').innerHTML=svg;
}
function render(){const s=model.snapshot();renderScene();energyRender(s);for(const [key,val] of Object.entries({t:s.t,...s.state})){const el=$(`live-${key}`);if(el)el.textContent=fmt(key==='remaining'?val*100:val,key==='remaining'||key==='power'?0:2);}}
function record(){const stamp=new Date();const s=model.snapshot();journal.push({id:globalThis.crypto?.randomUUID?.()||String(Date.now()),date:stamp.toISOString(),experiment:current,params:effective(params,losses),losses,snapshot:s,note:''});if(journal.length>100)journal.shift();persist();notify('Вимір збережено. Відкрий «Мій журнал» для висновку.');}
function showJournal(){renderJournal();openDialog('journalDialog');}
function renderJournal(){$('exportButton').disabled=!journal.length;$('clearJournal').disabled=!journal.length;$('journalEntries').innerHTML=journal.length?journal.map(entry).reverse().map(r=>`<article class="journal-entry"><header><b>${definitions[r.experiment].name} · t = ${fmt(r.snapshot.t)} с</b><button data-delete="${esc(r.id)}" aria-label="Видалити цей вимір">Видалити</button></header><div class="entry-meta">${new Date(r.date).toLocaleString(getLocale())} · ${r.experiment==='lamp'?'Батарея й лампа':r.losses?'Із перетворенням у внутрішню енергію':'Ідеальна модель'}</div><div class="entry-params">${definitions[r.experiment].params.map(([k,l,u])=>`${l}: ${fmt(r.params[k])} ${u}`).join(' · ')}</div><div class="entry-energy">${Object.entries(r.snapshot.e).map(([k,v])=>`<span style="color:${energyInfo[k]?.[1]||'#30263A'}">${r.experiment==='lamp'&&k==='thermal'?'Q':energyInfo[k]?.[2]||esc(k)} = <b>${fmt(v)} Дж</b></span>`).join('')}<span>Σ = <b>${fmt(r.snapshot.total)} Дж</b></span></div><textarea data-note="${esc(r.id)}" placeholder="Моє припущення або висновок…" aria-label="Висновок до виміру ${definitions[r.experiment].name}" maxlength="2000">${esc(r.note||'')}</textarea></article>`).join(''):'<div class="empty-journal">Тут починається твоє дослідження.<br>Запусти дослід і натисни «＋ Записати».</div>';}
function exportCSV(){const safe=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const header=['Дата','Дослід','Опір або непружність','Параметри (СІ)','Час, с',...Object.keys(energyInfo).map(k=>energyInfo[k][0]+', Дж'),'Повний баланс, Дж','Початкова енергія, Дж','Відносна похибка','Висновок'];const rows=journal.map(entry).map(r=>[r.date,translate(definitions[r.experiment].name),translate(r.losses?'так':'ні'),JSON.stringify(r.params),r.snapshot.t,...Object.keys(energyInfo).map(k=>r.snapshot.e[k]??''),r.snapshot.total,r.snapshot.initial,r.snapshot.error,r.note]);const data='\uFEFF'+[header.map(x=>translate(x)),...rows].map(row=>row.map(safe).join(getLanguage()==='en'?',':';')).join('\r\n');const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download=({uk:'zhurnal-enerhii.csv',en:'energy-journal.csv',it:'quaderno-energia.csv',es:'cuaderno-energia.csv'})[getLanguage()];a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Журнал експортовано у CSV.');}
function openDialog(id){running=false;syncPlay();$(id).showModal();}
function share(){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('lang',getLanguage());u.searchParams.set('experiment',current);u.searchParams.set('losses',losses?'1':'0');for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);$('shareUrl').value=u.toString();openDialog('shareDialog');}
$('parameterControls').addEventListener('input',e=>{if(e.target.dataset.param){params[e.target.dataset.param]=Number(e.target.value);
 if(current==='collision'&&losses&&params.restitution===1){losses=false;renderControls();document.querySelector('[data-losses="0"]').focus({preventScroll:true});}
 updateValues();reset();}});
$('modeControls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.losses!==undefined)losses=b.dataset.losses==='1';if(losses&&current==='collision'&&params.restitution===1)params.restitution=defaults('collision').restitution;if(b.dataset.lamp)params.efficiency=Number(b.dataset.lamp);renderControls();reset();});
$('challengeCards').addEventListener('click',e=>{const b=e.target.closest('[data-task]');if(!b)return;const t=tasks[current][Number(b.dataset.task)];params={...defaults(current),...t[2]};losses=t[3];renderControls();reset();$('laboratory').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});notify('Налаштування готові. Зроби припущення й натисни «Почати дослід».');});
$('playButton').addEventListener('click',togglePlay);$('resetButton').addEventListener('click',reset);$('stepButton').addEventListener('click',()=>{for(let i=0;i<12&&!model.done;i++)advance();render();syncPlay();});$('captureButton').addEventListener('click',record);
$('barsTab').addEventListener('click',()=>setView('bars'));$('graphTab').addEventListener('click',()=>setView('graph'));
function setView(v){view=v;$('energyBars').hidden=v!=='bars';$('energyGraph').hidden=v!=='graph';for(const [id,type] of [['barsTab','bars'],['graphTab','graph']]){$(id).classList.toggle('selected',v===type);$(id).setAttribute('aria-pressed',String(v===type));}render();}
$('journalButton').addEventListener('click',showJournal);$('exportButton').addEventListener('click',exportCSV);
$('clearJournal').addEventListener('click',()=>{if(confirm(translate('Видалити всі записи журналу в цьому браузері?'))){journal=[];persist();renderJournal();}});
$('journalEntries').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(b){journal=journal.filter(r=>r.id!==b.dataset.delete);persist();renderJournal();}});
$('journalEntries').addEventListener('input',e=>{const r=journal.find(r=>r.id===e.target.dataset.note);if(r){r.note=e.target.value;persist();}});
$('shareButton').addEventListener('click',share);$('copyShare').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('shareUrl').value);$('shareDialog').close();notify('Посилання скопійовано.');}catch{$('shareUrl').select();notify('Скопіюй виділене посилання вручну.');}});
document.querySelectorAll('.dialog-close,.close-bottom').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
document.addEventListener('keydown',e=>{if($('laboratory').hidden||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,button,summary,a'))return;if(e.code==='Space'){e.preventDefault();togglePlay();}if(e.key.toLowerCase()==='r')reset();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;syncPlay();}});
let previous=0,lastRender=0;function frame(now){const elapsed=previous?Math.min((now-previous)/1000,.08):0;previous=now;if(running){accumulator+=elapsed*Number($('speed').value);while(accumulator>=DT&&running){advance();accumulator-=DT;}if(now-lastRender>30||!running){render();lastRender=now;}}requestAnimationFrame(frame);}
const urlParams=new URLSearchParams(location.search),requested=urlParams.get('experiment');const opensExperiment=ids.includes(requested);
if(opensExperiment){current=requested;params=defaults(current);for(const [key,,,min,max,step] of definitions[current].params){if(urlParams.has(key)){const v=Number(urlParams.get(key));if(Number.isFinite(v))params[key]=Number(Math.min(max,Math.max(min,min+Math.round((v-min)/step)*step)).toFixed(6));}}losses=urlParams.get('losses')==='1';}
$('energyHome').hidden=opensExperiment;$('laboratory').hidden=!opensExperiment;
if(opensExperiment)$('skipEnergy').href='#laboratory';
selectExperiment(current,params,losses);$('journalCount').textContent=journal.length;requestAnimationFrame(frame);

initLanguage(()=>{tabs();$('energyTopics').innerHTML=energyTopics(getLanguage(),id=>energyURL(id).href);renderControls();renderTasks();createEnergyLegend();createLiveData();syncPlay();render();if($('journalDialog').open)renderJournal();});
if(location.hash.startsWith('#energy-'))document.getElementById(location.hash.slice(1))?.scrollIntoView();
