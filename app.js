const $=s=>document.querySelector(s),K='fitsouth';
let S=JSON.parse(localStorage.getItem(K)||'null')||{p:{age:21,wt:65,ht:159,act:1.55,diet:'nonveg',notif:false},logs:{},m:[],fired:{}};
const save=()=>localStorage.setItem(K,JSON.stringify(S));
const td=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const L=()=>S.logs[td()]||(S.logs[td()]={meals:{},water:0,wo:false});

// Daily targets: Mifflin-St Jeor, ~15% deficit (never below BMR), protein 1.8 g/kg
const T=()=>{const p=S.p,bmr=10*p.wt+6.25*p.ht-5*p.age-161,tdee=bmr*p.act;
return{kcal:Math.round(Math.max(tdee*.85,bmr*1.05)/10)*10,pro:Math.round(p.wt*1.8),gl:Math.round(p.wt*36/250)}};

const SL=[['Early morning','06:30'],['Breakfast','07:45'],['Mid-morning','11:00'],['Lunch','13:30'],['Evening snack','17:00'],['Dinner','20:00']];
// [name, kcal, protein g, 'v' veg | 'n' non-veg]
const M=[
[['Warm water + lemon + 5 soaked almonds',45,2,'v'],['Methi (fenugreek) water + 5 soaked almonds',45,2,'v']],
[['3 idli + sambar + 1 tsp coconut chutney',330,10,'v'],['2 egg-white omelette + 2 ragi dosa',340,20,'n'],['2 pesarattu (green moong dosa) + ginger chutney',300,16,'v'],['3 idli + sambar + 2 boiled eggs',420,22,'n'],['Ragi puttu (1 cup) + kadala curry',340,13,'v'],['2 egg dosa + sambar',360,19,'n']],
[['Buttermilk + 1 apple',100,3,'v'],['Sundal (chickpea), 1 cup',170,9,'v'],['Curd 1 cup + cucumber',100,6,'v'],['Coconut water + handful roasted chana',130,6,'v']],
[['1 cup red rice + sambar + keerai poriyal + curd',450,16,'v'],['1 cup rice + fish curry (150g) + keerai + salad',480,34,'n'],['1 cup rice + rajma/kala chana kuzhambu + poriyal',500,22,'v'],['1 cup rice + chicken pepper curry (120g) + beans poriyal',520,38,'n'],['1 cup rice + dal + cabbage poriyal + paneer 80g',520,26,'v']],
[['Roasted chana 30g + green tea (no sugar)',120,7,'v'],['Boiled peanuts, 1 cup',180,9,'v'],['Green gram sprouts salad, 1 cup',130,9,'v'],['3 boiled egg whites + tea (no sugar)',80,11,'n']],
[['2 chapati + dal + vegetable sabzi',400,16,'v'],['Pan-fried fish 150g + sautéed veg + 1 chapati',380,32,'n'],['2 ragi roti + paneer bhurji 80g',420,22,'v'],['Egg curry (2 eggs) + 2 chapati',420,22,'n'],['Veg oats khichdi + 1 cup curd',350,14,'v']]
];
const WO=['Active recovery: 40 min walk + stretching','Lower body: squats, lunges, glute bridges, planks','Upper body: push-ups, dumbbell rows, shoulder press','Core + cardio: planks, leg raises, 25 min brisk walk','Full body strength + 10 min incline walk','HIIT 15 min + core finisher','Glutes & legs (heavy) + 20 min walk'];
const TIPS=['You cannot spot-reduce belly fat. It drops with a steady calorie deficit plus strength training. Track your waist, not just the scale.','Sleep 7 to 8 hours. Short sleep raises cortisol and makes belly fat stubborn.','Walk 10 minutes after lunch and dinner. It flattens blood-sugar spikes.','Skip sweets, bakery snacks and fried items. Keep tea and coffee sugar-free.','Protein at every meal keeps you full and protects muscle while you lose fat.','Fill half your plate with veg or keerai before adding rice.','Building muscle makes the scale stall. Waist size and photos show the real change.'];

function plan(){const t=T(),d=Math.floor(Date.parse(td())/864e5);
const pick=M.map((o,i)=>{const a=S.p.diet==='veg'?o.filter(x=>x[3]==='v'):o;return a[(d+i)%a.length]});
const base=pick.slice(1).reduce((s,x)=>s+x[1],0);
let f=(t.kcal-pick[0][1])/base;f=Math.round(Math.min(1.35,Math.max(.75,f))*20)/20;
return pick.map((x,i)=>{const g=i?f:1;return{slot:SL[i][0],time:SL[i][1],name:x[0],k:Math.round(x[1]*g),p:Math.round(x[2]*g),f:g}})}

function streak(){let c=0,d=new Date();if(!(S.logs[td()]||{}).wo)d.setDate(d.getDate()-1);
for(;;){const k=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);if((S.logs[k]||{}).wo){c++;d.setDate(d.getDate()-1)}else break}return c}

function rT(){const t=T(),P=plan(),l=L(),n=new Date().getDay();let k=0,p=0;
P.forEach((x,i)=>{if(l.meals[i]){k+=x.k;p+=x.p}});
return `<div class=card><h2>Today's target</h2>
<div class=row><span><b>${t.kcal}</b> kcal</span><span><b>${t.pro}g</b> protein</span><span><b>${t.gl}</b> glasses water</span></div>
<div class=bar><i style="width:${Math.min(100,k/t.kcal*100)}%"></i></div>
<small>Eaten so far: ${k} kcal, ${p}g protein</small></div>
${S.p.notif?'':'<div class=card><b>Get daily reminders</b><p class=m>Meal, water and workout nudges. Keep the app open or installed.</p><button data-a=notif>Turn on reminders</button></div>'}
<div class=card><h2>Your South Indian plan</h2>${P.map((x,i)=>`<label class=meal><input type=checkbox data-a=meal data-i=${i} ${l.meals[i]?'checked':''}><div><small>${x.slot}, ${x.time}</small><div>${x.name}</div><small>${x.f!==1?'Portion ×'+x.f+', ':''}${x.k} kcal, ${x.p}g protein</small></div></label>`).join('')}</div>
<div class=card><h2>Water</h2><div class=w><button class=g data-a=w data-v=-1>−</button><span>${l.water}/${t.gl}</span><button data-a=w data-v=1>+</button></div></div>
<div class=card><label class=meal><input type=checkbox data-a=wo ${l.wo?'checked':''}><div><small>Workout, streak ${streak()} day(s)</small><div>${WO[n]}</div></div></label></div>
<div class=card><h2>Today's belly-fat tip</h2><p style="margin:0">${TIPS[n]}</p></div>`}

function rF(){const m=S.m,h=S.p.ht,a=m[0],z=m[m.length-1];
let ch='<p class=m>Log at least 2 days to see your waist chart.</p>';
if(m.length>1){const v=m.map(x=>x.c),mn=Math.min(...v)-1,mx=Math.max(...v)+1,
pts=m.map((x,i)=>`${(i/(m.length-1)*280+10).toFixed(0)},${(90-(x.c-mn)/(mx-mn)*80).toFixed(0)}`).join(' ');
ch=`<svg viewBox="0 0 300 100" width=100%><polyline points="${pts}" fill=none stroke="var(--a)" stroke-width=3 /></svg><small>Waist: ${v[0]} → ${v[v.length-1]} cm</small>`}
return `<div class=card><h2>Log today</h2>
<label class=f>Weight (kg)<input id=iw type=number step=0.1 value="${z?z.w:S.p.wt}"></label>
<label class=f>Waist at belly button (cm)<input id=ic type=number step=0.1 value="${z?z.c:''}"></label>
<p><button data-a=log>Save measurements</button></p></div>
${z?`<div class=card><h2>Where you are</h2><div class=row><span><b>${z.w}</b> kg</span><span><b>${z.c}</b> cm waist</span><span><b>${(z.c/h).toFixed(2)}</b> waist÷height</span></div>
<small>Change since first log: ${(z.w-a.w).toFixed(1)} kg, ${(z.c-a.c).toFixed(1)} cm waist. Healthy goal: waist under ${(h/2).toFixed(1)} cm (half your height).</small></div>`:''}
<div class=card><h2>Waist trend</h2>${ch}</div>
${m.length?`<div class=card><h2>Recent logs</h2><table><tr><th>Date<th>Kg<th>Waist</tr>${m.slice(-7).reverse().map(x=>`<tr><td>${x.d}<td>${x.w}<td>${x.c}</tr>`).join('')}</table></div>`:''}`}

function rP(){const p=S.p,o=(v,t)=>`<option value=${v} ${+p.act===v?'selected':''}>${t}</option>`;
return `<div class=card><h2>Your details</h2>
<label class=f>Age<input id=pa type=number value="${p.age}"></label>
<label class=f>Weight (kg)<input id=pw type=number step=0.1 value="${p.wt}"></label>
<label class=f>Height (cm)<input id=ph type=number value="${p.ht}"></label>
<label class=f>Activity<select id=pc>${o(1.375,'Light (3 days/week)')}${o(1.55,'Daily workout')}${o(1.725,'Daily hard training')}</select></label>
<label class=f>Food<select id=pd><option value=nonveg ${p.diet==='nonveg'?'selected':''}>Non-veg (egg, fish, chicken)</option><option value=veg ${p.diet==='veg'?'selected':''}>Vegetarian</option></select></label>
<p><button data-a=save>Save and rebuild my plan</button></p></div>
<div class=card><h2>Reminders</h2><p class=m>${S.p.notif?'On. They fire while FitSouth is open or installed.':'Off.'}</p><button class=g data-a=notif>${S.p.notif?'Send test reminder':'Turn on reminders'}</button></div>
<div class=card><h2>Backup</h2><p class=m>Save your data to a file, then import it on another phone or after reinstalling.</p>
<button class=g data-a=exp>Export backup</button> <button class=g data-a=imp>Import backup</button>
<input id=impf type=file accept=".json,application/json" hidden></div>`}

function R(){$('#today').innerHTML=rT();$('#progress').innerHTML=rF();$('#profile').innerHTML=rP();
$('#date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),l=document.createElement('a');
l.href=u;l.download='fitsouth-backup-'+td()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
if(a==='imp'){$('#impf').click();return}
if(a==='w'){const l=L();l.water=Math.max(0,l.water+ +b.dataset.v)}
else if(a==='log'){const w=+$('#iw').value,c=+$('#ic').value;if(!w||!c)return alert('Enter both weight and waist.');
const d=td();S.m=S.m.filter(x=>x.d!==d);S.m.push({d,w,c});S.m.sort((x,y)=>x.d<y.d?-1:1);S.p.wt=w}
else if(a==='save'){const g=i=>+$(i).value;if(!g('#pa')||!g('#pw')||!g('#ph'))return alert('Fill age, weight and height.');
S.p={...S.p,age:g('#pa'),wt:g('#pw'),ht:g('#ph'),act:g('#pc'),diet:$('#pd').value}}
else if(a==='notif'){if(!('Notification' in window))return alert('This browser does not support notifications.');
Notification.requestPermission().then(r=>{S.p.notif=r==='granted';save();R();if(S.p.notif)note('Reminders are on ✅','You will get meal, water and workout nudges.')});return}
save();R()});
document.addEventListener('change',e=>{if(e.target.id==='impf'){const f=e.target.files[0];if(!f)return;
f.text().then(t=>{const d=JSON.parse(t);if(!d.p||!d.logs||!d.m)throw 0;if(!confirm('Replace the data on this device with this backup?'))return;S=d;S.fired=S.fired||{};save();R();alert('Backup imported.')}).catch(()=>alert('That file is not a valid FitSouth backup.'));return}
const t=e.target,a=t.dataset.a;
if(a==='meal')L().meals[t.dataset.i]=t.checked;else if(a==='wo')L().wo=t.checked;else return;save();R()});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
document.querySelectorAll('.tab').forEach(s=>s.hidden=s.id!==b.dataset.t)});

function note(t,b){(navigator.serviceWorker?navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',tag:t})):Promise.reject()).catch(()=>new Notification(t,{body:b}))}
setInterval(()=>{if(!S.p.notif||!('Notification' in window)||Notification.permission!=='granted')return;
const hm=new Date().toTimeString().slice(0,5),t=T();
const ev=[...plan().map(x=>[x.time,x.slot+' time 🍽️',x.name]),['15:00','Water check 💧','Aim for at least '+Math.ceil(t.gl*.6)+' glasses by now.'],['18:30','Workout time 💪',WO[new Date().getDay()]],['21:30','Log your day 📝','Tick your meals and add waist/weight.']];
S.fired=S.fired||{};ev.forEach(([h,a,b])=>{if(h===hm&&S.fired[h]!==td()){S.fired[h]=td();save();note(a,b)}})},20000);

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
R();
