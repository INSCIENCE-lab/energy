const svgDefs='<defs><filter id="softShadow"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#3b234c" flood-opacity=".14"/></filter><linearGradient id="ballFill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9969bc"/><stop offset="1" stop-color="#8303DC"/></linearGradient><linearGradient id="cartFill"><stop stop-color="#8303DC"/><stop offset="1" stop-color="#8303DC"/></linearGradient><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6" fill="#8303DC"/></marker></defs>';
const svgText=(x,y,t,fill='#7e6a8c',size=12,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${Math.max(size,15)}" font-family="NAMU, sans-serif">${t}</text>`;
const heat=(x,y,scale=1)=>`<g stroke="#e36b39" stroke-width="2" fill="none" opacity="${scale}"><path d="M${x-14} ${y}q-8-8 0-16t0-16M${x} ${y-5}q-8-8 0-16t0-16M${x+14} ${y}q-8-8 0-16t0-16"/></g>`;
export function energyScene(current,model,fmt,{prefix='',labels=true}={}){
 const s=model.snapshot(),p=model.p,st=s.state,losses=model.losses;
 let svg=svgDefs,caption='';
 const text=labels?svgText:(x,y,t,fill,size,anchor)=>/^\d+$/.test(t)?svgText(x,y,t,fill,size,anchor):'';

 if(current==='pendulum'){
  const cx=400,cy=65,L=190,bx=cx+L*Math.sin(st.angle),by=cy+L*Math.cos(st.angle),a=p.angle*Math.PI/180,x0=cx+L*Math.sin(a),y0=cy+L*Math.cos(a),xr=cx-L*Math.sin(a);
  svg+=`<ellipse cx="${bx}" cy="294" rx="${18+10*(by-cy)/L}" ry="5" fill="#372346" opacity=".07"/><path d="M${xr} ${y0}A${L} ${L} 0 0 0 ${x0} ${y0}" fill="none" stroke="#d5c9dd" stroke-width="2" stroke-dasharray="4 6"/><line x1="270" y1="255" x2="650" y2="255" stroke="#d6ccdd" stroke-dasharray="4 5"/><line x1="400" y1="65" x2="400" y2="255" stroke="#bdaec7" stroke-dasharray="4 5"/><rect x="359" y="52" width="82" height="12" rx="4" fill="#a090ac"/><rect x="366" y="48" width="68" height="5" rx="2" fill="#cbbfd3"/><line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="#5b4a67" stroke-width="3"/><circle cx="400" cy="65" r="5" fill="#5b4c65"/><circle cx="${bx}" cy="${by}" r="20" fill="url(#ballFill)" filter="url(#softShadow)"/><circle cx="${bx-6}" cy="${by-6}" r="5" fill="#ccb4de" opacity=".6"/>`;
  if(st.height>.03)svg+=`<line x1="654" y1="${by}" x2="654" y2="255" stroke="#6a56bf" stroke-width="1.5"/><path d="M648 ${by}h12M648 255h12" stroke="#6a56bf"/>${text(677,(by+255)/2+4,'h','#6a56bf',16)}`;
  svg+=text(130,85,`L = ${fmt(p.length,1)} м`)+text(400,327,'Найнижча точка: h = 0','#907e9d',11)+text(660,85,`${fmt(p.mass,1)} кг`,'#5b456b',11,'middle');
  if(losses&&s.t>0)svg+=heat(210,210,Math.min(1,s.e.thermal/model.initial*3));
  caption=losses?'Потенціальна ↔ кінетична → внутрішня':'Потенціальна ↔ кінетична';
 }
 if(current==='track'){
  const px=x=>400+x*57,py=h=>300-h*53;let path='';for(let x=-4.6;x<=4.61;x+=.05)path+=(path?'L':'M')+px(x)+' '+py(x*x/5)+' ';svg+=`<path d="${path}L662 325H138Z" fill="#e2d8e9" opacity=".6"/><path d="${path}" fill="none" stroke="#887496" stroke-width="7"/><path d="${path}" fill="none" stroke="#b7a4c5" stroke-width="2"/><line x1="130" y1="300" x2="690" y2="300" stroke="#bcabc8" stroke-dasharray="4 6"/>`;
  const x=px(st.position),y=py(st.height),angle=-Math.atan(st.position/2.5)*180/Math.PI;svg+=`<g transform="translate(${x},${y}) rotate(${angle})"><rect x="-23" y="-31" width="46" height="23" rx="6" fill="url(#cartFill)" filter="url(#softShadow)"/><path d="M-12-25h22" stroke="#ae8ac8" stroke-width="3" stroke-linecap="round"/><circle cx="-14" cy="-6" r="6" fill="#4a3e52"/><circle cx="14" cy="-6" r="6" fill="#4a3e52"/><circle cx="-14" cy="-6" r="2" fill="#ac99b9"/><circle cx="14" cy="-6" r="2" fill="#ac99b9"/></g>`;
  svg+=text(400,340,'Нижня точка: h = 0','#907e9d',11)+text(400,55,`h₀ = ${fmt(p.height,1)} м`,'#6a56bf',11);if(losses&&s.t>0)svg+=heat(730,230,Math.min(1,s.e.thermal/model.initial*3));caption=losses?'Кожен підйом нижчий. Де енергія?':'Без опору — та сама висота';
 }
 if(current==='spring'){
  const x=460+st.position*160;svg+=`<line x1="105" y1="256" x2="710" y2="256" stroke="#9783a5" stroke-width="3"/><rect x="103" y="143" width="17" height="113" rx="3" fill="#ac9ab9"/><path d="M105 148l12 12m-12 2 12 12m-12 2 12 12m-12 2 12 12m-12 2 12 12m-12 2 12 12m-12 2 12 12" stroke="#887496"/><line x1="460" y1="130" x2="460" y2="300" stroke="#755591" stroke-width="2.5" stroke-dasharray="7 6"/>`;let spring='M120 222L140 222';const end=x-32;for(let i=0;i<20;i++){spring+=`L${140+(end-150)*(i+1)/20} ${222+(i%2?-14:14)}`;}spring+=`L${end} 222`;svg+=`<path d="${spring}" fill="none" stroke="#8c7bbd" stroke-width="3" stroke-linejoin="round"/><rect x="${x-32}" y="194" width="64" height="58" rx="7" fill="url(#cartFill)" filter="url(#softShadow)"/>${text(x,164,`${fmt(p.mass,1)} кг`,'#5b456b',12)}<line x1="460" y1="285" x2="${x}" y2="285" stroke="#6a56bf" stroke-width="1.5"/>${text((460+x)/2,311,`x = ${fmt(st.position)} м`,'#6a56bf',11)}${text(460,78,'Рівновага','#8e7b9b',10)}${text(170,78,`k = ${fmt(p.stiffness,0)} Н/м`,'#8c7bbd',11)}`;if(losses&&s.t>0)svg+=heat(680,220,Math.min(1,s.e.thermal/model.initial*3));if(labels){
    // Separate scales for force and velocity. The signs set the directions.
    for(const [v,y,name,color] of [[-p.stiffness*st.position,124,'Fₓ','#a53b14'],[st.velocity,351,'vₓ','#105b88']]){
      const rel=v/(name==='Fₓ'?p.stiffness*p.amplitude:Math.sqrt(p.stiffness/p.mass)*p.amplitude);
      if(Math.abs(rel)<.004)continue;
      const dx=90*rel,head=Math.sign(dx)*Math.min(Math.abs(dx)*.5,10);
      svg+=`<path d="M${x} ${y}h${dx}m${-head} -6l${head} 6l${-head} 6" stroke="${color}" fill="none" stroke-width="4"/>${text(x+dx+Math.sign(dx)*27,y+7,name,color,13)}`;
    }
  }
  caption=losses?'Пружна ↔ кінетична → внутрішня':'Пружна ↔ кінетична';
 }
 if(current==='collision'){
  const min=Math.min(-2.5,st.x1-.5),max=Math.max(2.5,st.x2+.5),scale=Math.min(70,560/(max-min)),px=x=>400+(x-(max+min)/2)*scale;svg+=`<line x1="85" y1="258" x2="715" y2="258" stroke="#a995b7" stroke-width="3"/>`;
  for(const [i,x,v,m,c] of [[1,st.x1,st.v1,p.mass,'#8303DC'],[2,st.x2,st.v2,p.mass2,'#8c7bc0']]){const X=px(x),w=scale*.5;svg+=`<rect x="${X-w/2}" y="210" width="${w}" height="33" rx="5" fill="${c}" filter="url(#softShadow)"/><circle cx="${X-w*.28}" cy="249" r="7" fill="#584863"/><circle cx="${X+w*.28}" cy="249" r="7" fill="#584863"/>${text(X,230,String(i),'white',12)}${text(i===1?206:594,301,`${fmt(m,1)} кг`,c,11)}`;if(Math.abs(v)>.005)svg+=`<line x1="${X}" y1="185" x2="${X+v*17}" y2="185" stroke="#8303DC" stroke-width="2" marker-end="url(#arrow)"/>`;svg+=text(i===1?206:594,137,`v${i===1?'₁':'₂'}ₓ = ${fmt(v,1)} м/с`,c,10);}
  if(st.hit&&s.e.thermal>0)svg+=heat(400,115,.85);svg+=text(400,52,st.hit?'Після зіткнення':'До зіткнення','#856e95',11);caption=losses?`Непружне зіткнення · e = ${fmt(p.restitution,2)}`:'Пружне зіткнення · e = 1';
 }
 if(current==='lamp'){
  const active=s.t>0&&st.remaining>0;svg+=`<path d="M235 139V100Q235 87 250 87H550Q565 87 565 102V139M235 235V285Q235 298 250 298H550Q565 298 565 283V220" stroke="#aa97b7" stroke-width="4" fill="none"/><rect x="211" y="130" width="48" height="112" rx="9" fill="#e5ddea" stroke="#866e97" stroke-width="2"/><rect x="217" y="${235-97*st.remaining}" width="36" height="${97*st.remaining}" rx="4" fill="#8c7bc0"/><rect x="225" y="120" width="20" height="10" rx="3" fill="#866e97"/>${text(235,166,'+','#fff',20)}${text(235,219,'−','#fff',20)}${text(235,341,`${fmt(st.remaining*100,0)}% запасу`,'#8c7bc0',12)}`;
  if(active){svg+=`<circle cx="565" cy="167" r="65" fill="#efd88b" opacity=".18"/><circle cx="565" cy="167" r="50" fill="#efda92" opacity=".3"/>`;for(let i=0;i<8;i++){const a=i*Math.PI/4;svg+=`<line x1="${565+48*Math.cos(a)}" y1="${167+48*Math.sin(a)}" x2="${565+58*Math.cos(a)}" y2="${167+58*Math.sin(a)}" stroke="#d6b75e" stroke-width="2"/>`;}}
  svg+=`<path d="M549 210c0-20-20-17-20-43a36 36 0 1 1 72 0c0 26-20 23-20 43Z" fill="${active?'#f4dfa1':'#eae2f0'}" stroke="#b3a572" stroke-width="2"/><path d="m551 173 14 23 14-23" fill="none" stroke="#c7a954" stroke-width="2"/><rect x="548" y="210" width="34" height="19" rx="3" fill="#9a8aa6"/><path d="M551 216h28m-28 7h28" stroke="#c3b5cd"/>${text(400,48,active?'Лампа світить':model.done?'Батарея розрядилася':'Готова до ввімкнення','#8f7c9d',11)}${text(400,172,`P = ${fmt(st.power,0)} Вт`,'#79618a',14)}${text(400,130,`Pₙ = ${fmt(p.power,0)} Вт`,'#79618a',12)}${text(400,221,`η = ${fmt(p.efficiency,0)}%`,'#786324',12)}`;
  if(active){svg+=heat(680,187,.7);const progress=(s.t*.3)%1;svg+=`<circle cx="${250+progress*300}" cy="87" r="4" fill="#a99c53"/>`;} caption='Хімічна → електрична → світло + тепло';
 }
 if(prefix)svg=svg.replace(/id="([^"]+)"|url\(#([^)]+)\)/g,(_,id,ref)=>id?`id="${prefix}${id}"`:`url(#${prefix}${ref})`);
 return {svg,caption};
}
