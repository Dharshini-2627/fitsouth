const $=s=>document.querySelector(s),K='fitsouth';
let S=null,U=null;const DEF=()=>({p:{age:21,wt:65,ht:159,act:1.55,diet:'nonveg',notif:false,goal:'recomp',avoid:[],done:false},logs:{},m:[],fired:{}});
const save=()=>S&&U&&localStorage.setItem(K+'_d_'+U,JSON.stringify(S));
const td=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const L=()=>S.logs[td()]||(S.logs[td()]={meals:{},water:0,wo:false});

const GF={recomp:.85,fat:.8,muscle:1.05},AV={egg:['egg'],fish:['fish'],chicken:['chicken'],dairy:['paneer','curd','buttermilk'],nuts:['peanut','almond']};
// Daily targets: Mifflin-St Jeor, ~15% deficit (never below BMR), protein 1.8 g/kg
const T=()=>{const p=S.p,bmr=10*p.wt+6.25*p.ht-5*p.age-161,tdee=bmr*p.act;
return{kcal:Math.round(Math.max(tdee*(GF[p.goal]||.85),bmr*1.05)/10)*10,pro:Math.round(p.wt*1.8),gl:Math.round(p.wt*36/250)}};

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

function plan(ds=td()){const t=T(),d=Math.floor(Date.parse(ds)/864e5);
const pick=M.map((o,i)=>{const bad=(S.p.avoid||[]).flatMap(k=>AV[k]),hd=S.hide||[],a=o.concat((S.cf||[]).filter(x=>x[0]===i).map(x=>x.slice(1))).filter(x=>(S.p.diet!=='veg'||x[3]==='v')&&!hd.includes(x[0])&&!bad.some(w=>x[0].toLowerCase().includes(w)));return a.length?a[(d+i+((S.sw||{})[ds+i]||0))%a.length]:['Warm water + lemon',5,0,'v']});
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
<div class=card><h2>Your South Indian plan</h2>${P.map((x,i)=>`<label class=meal><input type=checkbox data-a=meal data-i=${i} ${l.meals[i]?'checked':''}><div><small>${x.slot}, ${x.time}</small><div>${x.name}</div><small>${x.f!==1?'Portion ×'+x.f+', ':''}${x.k} kcal, ${x.p}g protein</small><br><button class=g data-a=sw data-i=${i} style="padding:4px 10px;font-size:12px">Swap</button> <button class=g data-a=hide data-i=${i} style="padding:4px 10px;font-size:12px">Don't like</button></div></label>`).join('')}</div>
<div class=card><h2>Water</h2><div class=w><button class=g data-a=w data-v=-1>−</button><span>${l.water}/${t.gl}</span><button data-a=w data-v=1>+</button></div></div>
<div class=card><label class=meal><input type=checkbox data-a=wo ${l.wo?'checked':''}><div><small>Workout, streak ${streak()} day(s)</small><div>${WO[n]}</div></div></label></div>
<div class=card><h2>Today's belly-fat tip</h2><p style="margin:0">${TIPS[n]}</p></div>`}

function lc(v,c){if(v.length<2)return '<p class=m>Log at least 2 days to see this chart.</p>';
const mn=Math.min(...v)-1,mx=Math.max(...v)+1,pt=v.map((y,i)=>[(i/(v.length-1)*280+10).toFixed(0),(90-(y-mn)/(mx-mn)*80).toFixed(0)]);
return `<svg viewBox="0 0 300 100" width=100% role=img><polyline points="${pt.map(p=>p.join(',')).join(' ')}" fill=none stroke="${c}" stroke-width=3 />${pt.map(p=>`<circle cx=${p[0]} cy=${p[1]} r=3 fill="${c}" />`).join('')}</svg><small>${v[0]} → ${v[v.length-1]}</small>`}
const iso=o=>{const d=new Date();d.setDate(d.getDate()+o);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function wk(){const t=T(),days=[...Array(7)].map((_,i)=>iso(i-6));
const k=days.map(ds=>{const l=S.logs[ds];return l?plan(ds).reduce((s,x,i)=>s+(l.meals[i]?x.k:0),0):0});
const mx=Math.max(t.kcal,...k)*1.1,y=v=>110-v/mx*100;
return `<svg viewBox="0 0 300 120" width=100% role=img>${k.map((v,i)=>`<rect x=${i*42+12} y=${y(v)} width=28 height=${v/mx*100} rx=4 fill="${v>t.kcal*1.05?'var(--y)':'var(--a)'}"/><text x=${i*42+26} y=119 font-size=9 text-anchor=middle fill="var(--m)">${days[i].slice(8)}</text>${(S.logs[days[i]]||{}).wo?`<circle cx=${i*42+26} cy=${y(v)-6} r=3 fill="var(--t)"/>`:''}`).join('')}<line x1=0 x2=300 y1=${y(t.kcal)} y2=${y(t.kcal)} stroke="var(--y)" stroke-dasharray="4"/></svg><small>Bars: kcal eaten, last 7 days. Dashed line: your target (${t.kcal}). Dark dot: workout done.</small>`}
function rD(){const days=[...Array(7)].map((_,i)=>iso(i)),Ps=days.map(d=>plan(d)),t=T();
return `<div class=card><h2>Your 7-day South Indian diet chart</h2><p class=m>${S.p.name||'You'}: ${t.kcal} kcal and ${t.pro}g protein a day. Swipe sideways to see all days.</p>
<div style="overflow-x:auto"><table><tr><th>${days.map(d=>`<th style="min-width:150px">${new Date(d+'T12:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}`).join('')}</tr>
${SL.map((s,i)=>`<tr><th>${s[0]}<br><small>${s[1]}</small>${Ps.map(P=>`<td>${P[i].name}<br><small>${P[i].k} kcal, ${P[i].p}g protein</small>`).join('')}</tr>`).join('')}
<tr><th>Total${Ps.map(P=>`<td><b>${P.reduce((s,x)=>s+x.k,0)}</b> kcal<br><small>${P.reduce((s,x)=>s+x.p,0)}g protein</small>`).join('')}</tr></table></div></div>${rM()}`}
function rM(){const cf=S.cf||[],hd=S.hide||[];
return `<div class=card><h2>My foods</h2><p class=m>Add foods you like. They are mixed into your plan and scaled to your calories. On the Today tab, Swap changes a meal for today and Don't like removes it for good.</p>
<label class=f>Meal<select id=fs>${SL.map((s,i)=>`<option value=${i}>${s[0]}</option>`).join('')}</select></label>
<label class=f>Food name<input id=fn maxlength=60 placeholder="e.g. 2 ragi dosa + peanut chutney"></label>
<label class=f>Calories (10 to 1500)<input id=fk type=number min=10 max=1500></label>
<label class=f>Protein in g (0 to 150)<input id=fp type=number min=0 max=150 step=0.5></label>
<label class=f>Type<select id=ft><option value=v>Vegetarian</option><option value=n>Non-veg</option></select></label>
<p><button data-a=addf>Add food</button></p>
${cf.length?`<h2>Added by you</h2>${cf.map((x,i)=>`<div class=meal><div style="flex:1">${x[1]}<br><small>${SL[x[0]][0]}, ${x[2]} kcal, ${x[3]}g protein</small></div><button class=g data-a=delf data-i=${i}>Remove</button></div>`).join('')}`:''}
${hd.length?`<h2>Hidden foods</h2>${hd.map((n,i)=>`<div class=meal><div style="flex:1">${n}</div><button class=g data-a=unhide data-i=${i}>Show again</button></div>`).join('')}`:''}</div>`}
function rF(){const m=S.m,h=S.p.ht,a=m[0],z=m[m.length-1];
return `<div class=card><h2>Log today</h2>
<label class=f>Weight (kg)<input id=iw type=number step=0.1 min=35 max=200 value="${z?z.w:S.p.wt}"></label>
<label class=f>Waist at belly button (cm)<input id=ic type=number step=0.1 min=40 max=150 value="${z?z.c:''}"></label>
<p><button data-a=log>Save measurements</button></p></div>
${z?`<div class=card><h2>Where you are</h2><div class=row><span><b>${z.w}</b> kg</span><span><b>${z.c}</b> cm waist</span><span><b>${(z.c/h).toFixed(2)}</b> waist÷height</span></div>
<small>Change since first log: ${(z.w-a.w).toFixed(1)} kg, ${(z.c-a.c).toFixed(1)} cm waist. Healthy goal: waist under ${(h/2).toFixed(1)} cm (half your height).</small></div>`:''}
<div class=card><h2>Weight (kg)</h2>${lc(m.map(x=>x.w),'var(--a)')}</div>
<div class=card><h2>Waist (cm)</h2>${lc(m.map(x=>x.c),'var(--y)')}</div>
<div class=card><h2>This week</h2>${wk()}</div>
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
<div class=card><h2>Account</h2><p class=m>${U}</p><button class=g data-a=redo>Update my answers</button> <button class=g data-a=out>Log out</button></div>
<div class=card><h2>Backup</h2><p class=m>Save your data to a file, then import it on another phone or after reinstalling.</p>
<button class=g data-a=exp>Export backup</button> <button class=g data-a=imp>Import backup</button>
<input id=impf type=file accept=".json,application/json" hidden></div>`}

function R(){if(!S)return;$('#today').innerHTML=rT();$('#diet').innerHTML=rD();$('#progress').innerHTML=rF();$('#profile').innerHTML=rP();
$('#date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),l=document.createElement('a');
l.href=u;l.download='fitsouth-backup-'+td()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
if(a==='imp'){$('#impf').click();return}
if(a==='out'){logout();return}
if(a==='redo'){S.p.done=false;save();route();return}
if(a==='sw'){const k=td()+b.dataset.i;S.sw=S.sw||{};S.sw[k]=(S.sw[k]||0)+1;save();R();return}
if(a==='hide'){const n=plan()[b.dataset.i].name;if(!confirm('Never show "'+n+'" again?'))return;S.hide=[...(S.hide||[]),n];save();R();return}
if(a==='unhide'){S.hide.splice(+b.dataset.i,1);save();R();return}
if(a==='delf'){S.cf.splice(+b.dataset.i,1);save();R();return}
if(a==='addf'){const n=$('#fn').value.replace(/[<>&"]/g,'').trim(),k=+$('#fk').value,p=+$('#fp').value;
if(n.length<2)return alert('Enter a food name (at least 2 letters).');if(!(k>=10&&k<=1500))return alert('Calories must be 10 to 1500.');if(!(p>=0&&p<=150)||$('#fp').value==='')return alert('Protein must be 0 to 150 g.');
S.cf=[...(S.cf||[]),[+$('#fs').value,n,k,p,$('#ft').value]];save();R();return}
if(a==='w'){const l=L();l.water=Math.max(0,l.water+ +b.dataset.v)}
else if(a==='log'){const w=+$('#iw').value,c=+$('#ic').value;if(!(w>=35&&w<=200)||!(c>=40&&c<=150))return alert('Weight must be 35 to 200 kg and waist 40 to 150 cm.');
const d=td();S.m=S.m.filter(x=>x.d!==d);S.m.push({d,w,c});S.m.sort((x,y)=>x.d<y.d?-1:1);S.p.wt=w}
else if(a==='save'){const g=i=>+$(i).value;if(!g('#pa')||!g('#pw')||!g('#ph'))return alert('Fill age, weight and height.');
S.p={...S.p,age:g('#pa'),wt:g('#pw'),ht:g('#ph'),act:g('#pc'),diet:$('#pd').value}}
else if(a==='notif'){if(!('Notification' in window))return alert('This browser does not support notifications.');
Notification.requestPermission().then(r=>{S.p.notif=r==='granted';save();R();if(S.p.notif)note('Reminders are on ✅','You will get meal, water and workout nudges.')});return}
save();R()});
document.addEventListener('change',e=>{if(e.target.id==='impf'){const f=e.target.files[0];if(!f)return;
f.text().then(t=>{const d=JSON.parse(t);if(!d.p||!d.logs||!d.m)throw 0;if(!confirm('Replace the data on this device with this backup?'))return;S=d;S.p={...DEF().p,...d.p,done:true};S.fired=S.fired||{};save();R();alert('Backup imported.')}).catch(()=>alert('That file is not a valid FitSouth backup.'));return}
const t=e.target,a=t.dataset.a;
if(a==='meal')L().meals[t.dataset.i]=t.checked;else if(a==='wo')L().wo=t.checked;else return;save();R()});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
document.querySelectorAll('.tab').forEach(s=>s.hidden=s.id!==b.dataset.t)});

function note(t,b){(navigator.serviceWorker?navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,icon:'icon-192.png',tag:t})):Promise.reject()).catch(()=>new Notification(t,{body:b}))}
setInterval(()=>{if(!S||!S.p.notif||!('Notification' in window)||Notification.permission!=='granted')return;
const hm=new Date().toTimeString().slice(0,5),t=T();
const ev=[...plan().map(x=>[x.time,x.slot+' time 🍽️',x.name]),['15:00','Water check 💧','Aim for at least '+Math.ceil(t.gl*.6)+' glasses by now.'],['18:30','Workout time 💪',WO[new Date().getDay()]],['21:30','Log your day 📝','Tick your meals and add waist/weight.']];
S.fired=S.fired||{};ev.forEach(([h,a,b])=>{if(h===hm&&S.fired[h]!==td()){S.fired[h]=td();save();note(a,b)}})},20000);

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});


// ---- accounts: stored on this device only ----
const US=()=>JSON.parse(localStorage.getItem('fs_users')||'{}');
const hx=async(a,b)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a+b)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function route(){if(!S)rA('in');else if(!S.p.done)rO();else R();
const on=!!S&&S.p.done;$('#auth').hidden=on;$('main').hidden=!on;document.querySelector('nav').hidden=!on;$('#lo').hidden=!on;scrollTo(0,0)}
function enter(em){U=em;localStorage.setItem('fs_session',em);S=JSON.parse(localStorage.getItem(K+'_d_'+em)||'null')||DEF();S.p={...DEF().p,...S.p};if(!S.p.name)S.p.name=US()[em].name;S.m=S.m||[];S.logs=S.logs||{};S.fired=S.fired||{};save();route()}
function logout(){localStorage.removeItem('fs_session');S=null;U=null;route()}
function rA(m){const up=m==='up';
$('#auth').innerHTML=`<div class=card><h2>${up?'Create your account':'Welcome back'}</h2><form id=af>
${up?'<label class=f>Your name<input id=an required minlength=2 maxlength=40 autocomplete=name></label>':''}
<label class=f>Email<input id=ae type=email required autocomplete=email></label>
<label class=f>Password (at least 6 characters)<input id=ap type=password required minlength=6 autocomplete=${up?'new-password':'current-password'}></label>
${up?'<label class=f>Confirm password<input id=ac type=password required minlength=6 autocomplete=new-password></label>':''}
<p id=ae2 class=m role=alert></p><button>${up?'Sign up':'Log in'}</button> <button type=button class=g id=sw>${up?'I have an account':'New here? Sign up'}</button></form></div>
<p class=m>Accounts are saved on this device only. There is no password recovery, so use Export backup in Profile.</p>`;
$('#sw').onclick=()=>rA(up?'in':'up');
$('#af').onsubmit=async e=>{e.preventDefault();const em=$('#ae').value.trim().toLowerCase(),pw=$('#ap').value,u=US(),er=t=>$('#ae2').textContent=t;
if(!(window.crypto&&crypto.subtle))return er('Open the app over https or localhost.');
if(up){if(u[em])return er('This email already has an account. Log in instead.');if(pw!==$('#ac').value)return er('Passwords do not match.');
const old=!Object.keys(u).length&&localStorage.getItem(K);u[em]={name:$('#an').value.trim(),h:await hx(em,pw)};
localStorage.setItem('fs_users',JSON.stringify(u));if(old)localStorage.setItem(K+'_d_'+em,old);enter(em)}
else{if(!u[em]||u[em].h!==await hx(em,pw))return er('Wrong email or password.');enter(em)}}}
function rO(){const p=S.p,n=(id,l,mi,ma,v,st='1')=>`<label class=f>${l}<input id=${id} type=number min=${mi} max=${ma} step=${st} value="${v==null?'':v}" required></label>`,
ck=(k,l)=>`<label class=meal style="border:0;padding:4px 0"><input type=checkbox name=av value=${k} ${(p.avoid||[]).includes(k)?'checked':''}>${l}</label>`;
$('#auth').innerHTML=`<div class=card><h2>Tell us about you</h2><p class=m>We use this to build your diet chart and daily targets.</p><form id=of>
<label class=f>Name<input id=on value="${p.name||''}" required minlength=2 maxlength=40></label>
${n('oa','Age (14 to 70)',14,70,p.age)}${n('oh','Height in cm (120 to 220)',120,220,p.ht)}${n('ow','Weight in kg (35 to 200)',35,200,p.wt,'0.1')}${n('oc','Waist at belly button in cm (40 to 150)',40,150,(S.m[S.m.length-1]||{}).c,'0.1')}
<label class=f>Main goal<select id=og><option value=recomp>Lose belly fat and build muscle</option><option value=fat>Lose fat faster</option><option value=muscle>Build muscle</option></select></label>
${n('od','Workout days per week (0 to 7)',0,7,p.wd==null?6:p.wd)}${n('os','Sleep hours per night (3 to 12)',3,12,p.sleep||7,'0.5')}
<label class=f>Food<select id=op><option value=nonveg>Non-veg (egg, fish, chicken)</option><option value=veg>Vegetarian</option></select></label>
<label class=f>Foods to avoid or allergic to</label>${ck('egg','Egg')}${ck('fish','Fish')}${ck('chicken','Chicken')}${ck('dairy','Milk products (curd, paneer, buttermilk)')}${ck('nuts','Peanuts and almonds')}
<label class=meal style="border:0"><input type=checkbox id=om required><span class=m>I am not pregnant and have no condition (diabetes, thyroid, heart) that needs a special diet, or my doctor has approved this plan.</span></label>
<p id=oe class=m role=alert></p><button>Build my plan</button></form></div>`;
$('#og').value=p.goal||'recomp';$('#op').value=p.diet;
$('#of').onsubmit=e=>{e.preventDefault();const g=i=>+$(i).value,h=g('#oh'),w=g('#ow'),gl=$('#og').value,er=t=>$('#oe').textContent=t;
if(w/(h/100)**2<18.5&&gl!=='muscle')return er('Your BMI is under 18.5, so a fat-loss plan is not safe. Choose "Build muscle".');
if(g('#oc')>=h)return er('Waist looks too large for your height. Please re-measure.');
const d=g('#od'),t=td();
S.p={...S.p,name:$('#on').value.trim(),age:g('#oa'),ht:h,wt:w,goal:gl,diet:$('#op').value,act:d<=3?1.375:d<=5?1.5:1.55,sleep:g('#os'),wd:d,avoid:[...document.querySelectorAll('[name=av]:checked')].map(x=>x.value),done:true};
S.m=S.m.filter(x=>x.d!==t);S.m.push({d:t,w,c:g('#oc')});S.m.sort((a,b)=>a.d<b.d?-1:1);save();route()}}
{const se=localStorage.getItem('fs_session');if(se&&US()[se])enter(se);else route()}
