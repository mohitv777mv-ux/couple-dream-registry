const KEY='shagun-registry-v2',UPI='aaravmeera@okicici';
const BR=[['Amazon India','AMZ'],['Flipkart','FLK'],['Tanishq Gold','TNQ'],['MakeMyTrip','MMT'],['IKEA India','IKA'],['Croma','CRM']];
const TPL=[['Modern and warm','Your presence and aashirwad mean the world to us. If you’d like to bless our future goals, from our first home to our honeymoon, we’ve set up a small Shagun registry.'],['Formal and traditional','Your gracious presence and blessings are the greatest gifts we could ask for. For those who have kindly enquired, we have created a digital Shagun registry in place of boxed gifts.'],['Griha Pravesh','As we prepare for our new home, a contribution to our Home bucket or a voucher for setting up our space is warmly appreciated, with no obligation at all.']];
const seed=()=>({monthly:45000,rate:8,goals:[
{id:'home',t:'Griha Pravesh & home downpayment',target:1500000,couple:420000,done:false},
{id:'moon',t:'Honeymoon in Bali & Switzerland',target:350000,couple:135000,done:false},
{id:'gold',t:'Sona & gold savings',target:250000,couple:65000,done:false},
{id:'ev',t:'Dream EV fund',target:400000,couple:90000,done:false}],
gifts:[
{id:'a1',type:'shagun',name:'Sharma & Mehta cousins',city:'Mumbai & Delhi',goal:'home',amt:100000,method:'Google Pay',msg:'Big blessings for your new home! Host us for Griha Pravesh chai.',date:'22 Nov 2026',ty:false},
{id:'a2',type:'voucher',name:'Rohan, Kabir & team',city:'Bengaluru',brand:'Tanishq Gold',amt:50000,code:'TNQ-2026-9142',redeemed:false,msg:'Golden years ahead!',date:'24 Nov 2026',ty:true},
{id:'a3',type:'physical',name:'Kavita Masi',city:'Jaipur',item:'Pure silver Ganesh-Lakshmi idol',amt:14500,art:'🪔',msg:'May Ganesha and Lakshmi bless your home.',date:'25 Nov 2026',ty:false},
{id:'a4',type:'shagun',name:'Dr. Vikram & Anjali Nair',city:'Kochi',goal:'moon',amt:11000,method:'PhonePe',msg:'Enjoy a candlelit dinner by Lake Lucerne.',date:'25 Nov 2026',ty:true},
{id:'a5',type:'voucher',name:'Neha & Siddharth Kapoor',city:'Gurugram',brand:'IKEA India',amt:10000,code:'IKA-2026-4408',redeemed:false,msg:'Pick out cozy lamps for your new home!',date:'26 Nov 2026',ty:false}]});
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.goals)||!Array.isArray(S.gifts))S=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const d=id=>document.getElementById(id);
const inr=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Math.round(+n||0));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let gType='shagun',cat='all',wf='all',pend=null,tyId=null,photo='';
const raised=g=>S.gifts.filter(x=>x.type==='shagun'&&x.goal===g.id).reduce((a,x)=>a+x.amt,0);
const gname=id=>(S.goals.find(g=>g.id===id)||{t:'Dream list'}).t;
function toast(m){const t=d('toast');t.textContent=m;t.classList.remove('hide');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.add('hide'),2600)}
function go(v){location.hash=v}
function view(){const v=location.hash==='#couple'?'couple':'guest';d('v-guest').classList.toggle('hide',v!=='guest');d('v-couple').classList.toggle('hide',v!=='couple');['guest','couple'].forEach(x=>d('n-'+x).classList.toggle('on',x===v));if(v==='couple'){ledger();forecast()}}
window.addEventListener('hashchange',view);
function kpis(){const tot=S.gifts.reduce((a,x)=>a+x.amt,0),cs=S.goals.reduce((a,g)=>a+g.couple,0),T=S.goals.reduce((a,g)=>a+g.target,0),F=S.goals.reduce((a,g)=>a+Math.min(g.target,g.couple+raised(g)),0),p=S.gifts.filter(x=>!x.ty).length;
d('kpis').innerHTML=[[inr(tot),'Received from '+S.gifts.length+' guests'],[inr(cs),'Saved by the couple'],[(T?Math.round(F/T*100):0)+'%','Of dream list funded'],[p,'Thank-yous pending']].map(k=>`<div class="k"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}
function goalCard(g,c){const r=raised(g),a=Math.min(100,r/g.target*100),b=Math.min(100-a,g.couple/g.target*100),pct=Math.min(100,Math.round((r+g.couple)/g.target*100));
return `<article class="card ${g.done?'done':''}"><div class="row sp"><h3>${esc(g.t)}</h3><span class="tag">${g.done?'Achieved':pct+'%'}</span></div>
<div class="bar" role="img" aria-label="${pct} percent funded"><i class="s1" style="width:${a}%"></i><i class="s2" style="width:${b}%"></i></div>
<div class="mute">${inr(r)} Shagun + ${inr(g.couple)} saved of ${inr(g.target)}</div>
<div class="row">${c?`<button class="b s" onclick="dep('${g.id}')">Add savings</button><button class="b s" onclick="toggleDone('${g.id}')">${g.done?'Reopen':'Mark achieved'}</button>${g.custom?`<button class="b s" onclick="delGoal('${g.id}')">Delete</button>`:''}`:`<button class="b p s" onclick="bless('${g.id}')">Bless this</button>`}</div></article>`}
function renderGuest(){d('goals').innerHTML=S.goals.map(g=>goalCard(g,0)).join('')||'<p class="mute">No goals yet.</p>';
d('g-goal').innerHTML=S.goals.map(g=>`<option value="${g.id}">${esc(g.t)}</option>`).join('');
d('catf').innerHTML='';
const F=[['all','All gifts'],['shagun','Shagun'],['voucher','Vouchers'],['physical','Physical']];
d('wf').innerHTML=F.map(f=>`<button class="b s ${wf===f[0]?'on':''}" onclick="wf='${f[0]}';renderGuest()">${f[1]}</button>`).join('');
const L=S.gifts.filter(x=>wf==='all'||x.type===wf);
d('wall').innerHTML=L.map(x=>`<article class="bl">${x.type==='physical'?`<div class="art">${x.photo?`<img alt="${esc(x.item)}" src="${x.photo}">`:esc(x.art||'🎁')}</div>`:''}<div class="row sp"><b>${esc(x.name)}</b><span class="tag">${inr(x.amt)}</span></div><div class="mute">${esc(x.city)} · ${x.type==='shagun'?esc(gname(x.goal)):x.type==='voucher'?esc(x.brand)+' voucher':esc(x.item)}</div><div>${esc(x.msg||'Sending our blessings.')}</div></article>`).join('')||'<p class="mute">No blessings here yet. Be the first.</p>'}
function setType(t){gType=t;document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('[data-for]').forEach(e=>e.classList.toggle('hide',e.dataset.for!==t));d('g-goal').parentElement.classList.toggle('hide',t!=='shagun');d('sub').textContent={shagun:'Continue to UPI',voucher:'Generate voucher',physical:'Log physical gift'}[t]}
function bless(id){go('guest');setType('shagun');d('g-goal').value=id;d('give').scrollIntoView({behavior:'smooth'})}
function ins(t){const m=d('g-msg');m.value=(m.value?m.value+' ':'')+t}
function fee(){const a=Math.max(0,+d('g-amt').value||0),card=d('g-method').value.startsWith('RuPay'),cov=card&&d('g-cover').checked,f=card?Math.round(a*.02):0;
d('cover').classList.toggle('hide',!card);d('cover').style.display=card?'flex':'none';
d('f-gift').textContent=inr(a);d('f-fee').textContent=card?inr(f)+(cov?' (you cover)':' (deducted)'):'₹0 (zero fee)';d('f-tot').textContent=inr(a+(cov?f:0))}
function submitGift(e){e.preventDefault();const fm=d('fm');fm.className='msg e';
const name=d('g-name').value.trim(),city=d('g-city').value.trim(),msg=d('g-msg').value.trim();
const base={id:'g'+Date.now(),name,city,msg:msg||'Sending our heartfelt aashirwad!',date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),ty:false};
if(gType==='shagun'){const a=Math.round(+d('g-amt').value);if(!(a>=101)){fm.textContent='Enter a Shagun amount of at least ₹101.';return}
const card=d('g-method').value.startsWith('RuPay'),cov=card&&d('g-cover').checked,f=card?Math.round(a*.02):0;
pend={...base,type:'shagun',goal:d('g-goal').value,amt:cov?a:a-f,method:d('g-method').value,pay:a+(cov?f:0)};
d('qr').innerHTML=qr(`upi://pay?pa=${UPI}&am=${pend.pay}&tn=${pend.goal}`);d('p-goal').textContent=gname(pend.goal);d('p-name').textContent=name;d('p-amt').textContent=inr(pend.pay);d('p-upi').textContent='UPI ID: '+UPI+' · '+pend.method;d('p-st').textContent='';d('p-ok').disabled=false;d('d-pay').showModal();fm.textContent='';return}
if(gType==='voucher'){const b=BR[+d('g-brand').value];const x={...base,type:'voucher',brand:b[0],amt:+d('g-val').value,code:`${b[1]}-2026-${Math.floor(1000+Math.random()*9000)}`,redeemed:false};S.gifts.unshift(x);fm.className='msg o';fm.textContent=`${b[0]} voucher ${x.code} sent for ${inr(x.amt)}.`}
else{const item=d('g-item').value.trim(),v=Math.round(+d('g-pval').value);if(!item||!(v>=100)){fm.textContent='Add the gift name and an estimated value of at least ₹100.';return}
S.gifts.unshift({...base,type:'physical',item,amt:v,art:d('g-art').value,photo});fm.className='msg o';fm.textContent='Gift added to the wall. The couple can now thank you.'}
d('f').reset();photo='';fee();save();all()}
function confirmPay(){if(!pend)return;const {pay,...g}=pend;S.gifts.unshift(g);d('p-st').textContent=`Paid ${inr(pay)}. UTR${Math.floor(1e8+Math.random()*9e8)}. Thank you for blessing Aarav & Meera!`;d('p-ok').disabled=true;pend=null;d('f').reset();setType('shagun');fee();save();all()}
d('g-photo').addEventListener('change',e=>{const f=e.target.files[0];photo='';if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,360/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.7);toast('Photo attached')};im.src=r.result};r.readAsDataURL(f)});
function qr(seed){let h=2166136261;for(const ch of seed){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}const n=21;let r='';
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=(x<7||x>=n-7),fy=(y<7||y>=n-7);let on;
if(fx&&fy&&!(x>=n-7&&y>=n-7)){const lx=x>=n-7?x-(n-7):x,ly=y>=n-7?y-(n-7):y;on=lx==0||lx==6||ly==0||ly==6||(lx>1&&lx<5&&ly>1&&ly<5)}
else if((x<8&&y<8)||(x>=n-8&&y<8)||(x<8&&y>=n-8))on=false;else on=(Math.imul(h^(y*31+x*17),2654435761)>>>0)%10<5;
if(on)r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
return `<svg width="170" height="170" viewBox="-1 -1 23 23" role="img" aria-label="Simulated UPI QR code" style="background:#fff;padding:6px;border-radius:8px"><g fill="#000">${r}</g></svg>`}
function renderTpl(){d('tpl').innerHTML=TPL.map((t,i)=>`<article class="card"><h3>${t[0]}</h3><p class="mute" style="margin:0">${esc(t[1])}</p><div><button class="b s" onclick="cp(${i})">Copy wording</button></div></article>`).join('')}
async function cp(i){await copy(TPL[i][1]);toast('Wording copied')}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}}
function addGoal(e){e.preventDefault();S.goals.push({id:'c'+Date.now(),t:d('ng-t').value.trim(),target:+d('ng-a').value,couple:Math.max(0,+d('ng-s').value||0),done:false,custom:true});e.target.reset();d('ng').classList.add('hide');save();all();toast('Goal added')}
function dep(id){const v=prompt('Savings to add (₹)','15000');const n=Math.round(+v);if(n>0){S.goals.find(g=>g.id===id).couple+=n;save();all();toast(inr(n)+' added')}}
function toggleDone(id){const g=S.goals.find(g=>g.id===id);g.done=!g.done;save();all()}
function delGoal(id){if(confirm('Delete this goal? Shagun already received stays in the ledger.')){S.goals=S.goals.filter(g=>g.id!==id);save();all()}}
function forecast(){const m=d('c-m'),r=d('c-r');if(document.activeElement!==m)m.value=S.monthly;if(document.activeElement!==r)r.value=S.rate;
S.monthly=Math.max(0,+m.value||0);S.rate=Math.max(0,+r.value||0);save();
const gap=S.goals.filter(g=>!g.done).reduce((a,g)=>a+Math.max(0,g.target-g.couple-raised(g)),0),i=S.rate/1200;let c=0,n=0;const pts=[0];
while(c<gap&&n<120&&S.monthly>0){c=c*(1+i)+S.monthly;n++;pts.push(c)}
const ok=gap<=0||c>=gap;d('c-out').className='msg '+(ok?'o':'e');
d('c-out').textContent=gap<=0?'Every open goal is fully funded.':ok?`Remaining gap ${inr(gap)}. Closed in about ${n} months (${new Date(2026,10+n,1).toLocaleDateString('en-IN',{month:'short',year:'numeric'})}).`:`Remaining gap ${inr(gap)}. Not closed within 10 years at this pace.`;
const W=600,H=220,mx=Math.max(gap,c,1),X=k=>40+k/Math.max(pts.length-1,1)*(W-60),Y=v=>H-24-v/mx*(H-44);
d('c-svg').innerHTML=`<line x1="40" x2="${W-20}" y1="${Y(gap)}" y2="${Y(gap)}" stroke="var(--maroon)" stroke-dasharray="5 4"/><text x="44" y="${Math.max(12,Y(gap)-5)}" font-size="11" fill="var(--maroon)">Gap ${inr(gap)}</text><polyline fill="none" stroke="var(--gold)" stroke-width="3" points="${pts.map((v,k)=>X(k)+','+Y(v)).join(' ')}"/><line x1="40" x2="${W-20}" y1="${H-24}" y2="${H-24}" stroke="var(--line)"/><text x="40" y="${H-6}" font-size="11" fill="var(--mute)">Month 0</text><text x="${W-20}" y="${H-6}" font-size="11" text-anchor="end" fill="var(--mute)">Month ${pts.length-1}</text>`}
function ledger(){const q=d('q').value.toLowerCase(),t=d('lt').value;
const L=S.gifts.filter(x=>(t==='all'||(t==='pending'?!x.ty:x.type===t))&&JSON.stringify(x).toLowerCase().includes(q));
d('lb').innerHTML=L.map(x=>`<tr><td><b>${esc(x.name)}</b><div class="mute">${esc(x.city)} · ${esc(x.date)}</div></td><td>${x.type==='shagun'?'Shagun to '+esc(gname(x.goal))+`<div class="mute">${esc(x.method)}</div>`:x.type==='voucher'?esc(x.brand)+` voucher <span class="code">${esc(x.code)}</span>`:esc(x.item)}<div class="mute">${esc(x.msg)}</div></td><td>${inr(x.amt)}</td><td><div class="row"><button class="b s ${x.ty?'g':''}" onclick="openTy('${x.id}')">${x.ty?'Thanked':'Thank'}</button>${x.type==='voucher'?`<button class="b s" onclick="redeem('${x.id}')">${x.redeemed?'Redeemed':'Mark redeemed'}</button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="4" class="mute">No gifts match. Clear the search or filter.</td></tr>'}
function redeem(id){const x=S.gifts.find(g=>g.id===id);x.redeemed=!x.redeemed;save();ledger()}
function openTy(id){tyId=id;d('t-fb').textContent='';tyDraft();d('d-ty').showModal()}
function tyDraft(){const x=S.gifts.find(g=>g.id===tyId);if(!x)return;const w=x.type==='shagun'?`your Shagun of ${inr(x.amt)} toward ${gname(x.goal)}`:x.type==='voucher'?`the ${x.brand} voucher`:`the lovely ${x.item}`,f=x.name.split(/[ &,]/)[0],k=d('t-tone').value;
d('t-txt').value=k==='short'?`Thank you, ${x.name}, for ${w}. Your blessings mean a lot. - Aarav & Meera`:k==='friend'?`Hey ${f}! Thank you so much for ${w}. We’re so happy you celebrated with us. Come see the new place soon! - Aarav & Meera`:`Respected ${x.name}, thank you for ${w} and for your aashirwad. Your presence made our wedding complete. With gratitude, Aarav & Meera`}
async function copyTxt(){await copy(d('t-txt').value);d('t-fb').textContent='Copied.'}
function wa(){window.open('https://wa.me/?text='+encodeURIComponent(d('t-txt').value),'_blank','noopener')}
function markSent(){const x=S.gifts.find(g=>g.id===tyId);if(x){x.ty=true;save();all()}d('d-ty').close();toast('Marked as thanked')}
function csv(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',rows=[['Date','Guest','City','Type','Detail','Value INR','Message','Thanked']].concat(S.gifts.map(x=>[x.date,x.name,x.city,x.type,x.type==='shagun'?gname(x.goal):x.brand||x.item,x.amt,x.msg,x.ty?'Yes':'No']));
const u=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=u;a.download='shagun-registry.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),500);toast('CSV exported')}
function resetAll(){if(confirm('Reset all demo data? Your changes will be lost.')){S=seed();save();all();toast('Demo data restored')}}
function all(){kpis();renderGuest();d('cgoals').innerHTML=S.goals.map(g=>goalCard(g,1)).join('');if(!d('v-couple').classList.contains('hide')){ledger();forecast()}}
d('g-brand').innerHTML=BR.map((b,i)=>`<option value="${i}">${b[0]}</option>`).join('');
d('amts').innerHTML=[1001,2100,5100,11000,21000].map(a=>`<button type="button" class="b s" onclick="d('g-amt').value=${a};fee()">${inr(a)}</button>`).join('');
renderTpl();fee();all();view();
