{
const root=document.getElementById('agents-root');
root.innerHTML='<div class="ag-bar"><p id="ag-sum" role="status">Loading the agents…</p><div class="seg" role="group" aria-label="Show"><button type="button" data-f="now" id="ag-f-now">Working now</button><button type="button" data-f="free" id="ag-f-free">Finished</button><button type="button" data-f="all" id="ag-f-all">Everyone</button></div></div><div class="grid" id="ag-people"></div>';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const fl=d=>`<svg viewBox="0 0 24 24" fill="currentColor" stroke="none">${d}</svg>`;
// Plain shapes: no icon hints at a job, every agent can do any task.
const ICONS={
  circle:fl('<circle cx="12" cy="12" r="8"/>'),
  square:fl('<rect x="5" y="5" width="14" height="14" rx="2"/>'),
  triangle:fl('<path d="M12 4l9 16H3z"/>'),
  diamond:fl('<path d="M12 3l8 9-8 9-8-9z"/>'),
  hexagon:fl('<path d="M7.5 4h9l4.5 8-4.5 8h-9L3 12z"/>'),
  star:fl('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  pentagon:fl('<path d="M12 3l9 6.5-3.4 10.5H6.4L3 9.5z"/>'),
  heart:fl('<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z"/>'),
  plus:fl('<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'),
  moon:fl('<path d="M15 3a9 9 0 1 0 6 15A7 7 0 0 1 15 3z"/>'),
  spark:fl('<g stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none"><line x1="12" y1="12" x2="12.00" y2="3.20"/><line x1="12" y1="12" x2="15.91" y2="6.20"/><line x1="12" y1="12" x2="19.04" y2="7.43"/><line x1="12" y1="12" x2="19.60" y2="12.27"/><line x1="12" y1="12" x2="20.09" y2="15.95"/><line x1="12" y1="12" x2="15.09" y2="18.06"/><line x1="12" y1="12" x2="12.30" y2="20.59"/><line x1="12" y1="12" x2="7.86" y2="18.13"/><line x1="12" y1="12" x2="5.12" y2="16.47"/><line x1="12" y1="12" x2="4.20" y2="11.86"/><line x1="12" y1="12" x2="3.91" y2="8.05"/><line x1="12" y1="12" x2="8.76" y2="5.91"/></g>'),
  drop:fl('<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>'),
  ring:sv('<circle cx="12" cy="12" r="7" stroke-width="3.5"/>')
};
const KEYS=Object.keys(ICONS).filter(k=>k!=='spark'); // spark is Claude's own
// One clearly different colour per shape; a team doc's own `color` (#rrggbb) wins.
const COLORS={circle:'#e5484d',square:'#0f766e',triangle:'#c99400',diamond:'#2f9e5b',hexagon:'#0ea5e9',star:'#2f4fc4',pentagon:'#8e4ec6',heart:'#e93d82',spark:'#d97757',plus:'#9a6a3a',moon:'#5b6474',drop:'#6fa012',ring:'#111827'};
const colorFor=(p,key)=>/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:COLORS[key]||'#1b3fc4';
const hash=s=>[...String(s)].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7);
const LIVE=['running','starting'];
let db,tasks=[],team=[],filter='now';
try{filter=localStorage.getItem('hh-agents-filter')||'now'}catch(e){}
const when=v=>{const d=new Date(v);return isNaN(d)?null:d};
const ago=d=>{const m=Math.round((Date.now()-d)/60000);return m<1?'just now':m<60?m+' min ago':m<2880?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
const t0=t=>String(t.endedAt||t.startedAt||'');
function people(){
  const map=new Map();
  team.forEach(m=>m.name&&map.set(m.name,{...m,tasks:[]}));
  tasks.forEach(t=>{const n=t.name||'Unnamed';if(!map.has(n))map.set(n,{name:n,order:999,tasks:[]});map.get(n).tasks.push(t)});
  return [...map.values()].map(p=>{
    p.tasks.sort((a,b)=>t0(b).localeCompare(t0(a)));
    p.cur=p.tasks.find(t=>LIVE.includes(t.status));
    p.done=p.tasks.filter(t=>!LIVE.includes(t.status));
    return p;
  }).sort((a,b)=>(!!b.cur-!!a.cur)||(a.order??999)-(b.order??999)||String(a.name).localeCompare(String(b.name)));
}
const what=t=>t.task||t.role||'';
const taskLine=t=>{const e=when(t.endedAt),bad=t.status==='failed'||t.status==='stopped',w=what(t),r=t.result||t.description||'';
  return `<li>${w?`<b>${esc(w)}</b>`:''}${w&&r?' — ':''}${esc(r)}${bad?` <span class="st">(${esc(t.status)})</span>`:''}${e?`<br><span class="meta">${esc(ago(e))}</span>`:''}</li>`};
function cardHtml(p){
  const key=ICONS[p.icon]?p.icon:KEYS[hash(p.name)%KEYS.length],ico=ICONS[key],col=colorFor(p,key);
  const c=p.cur,s=c&&when(c.startedAt);
  const lastBad=!c&&p.done[0]&&p.done[0].status==='failed';
  const [cls,label]=c?['run','Working']:lastBad?['bad','Free · last task failed']:['','Free'];
  const cur=c?`<div class="now"><p class="lbl">Working on</p><p>${what(c)?`<strong>${esc(what(c))}</strong>`:''}${what(c)&&c.description?' — ':''}${esc(c.description||'')}</p>${s?`<p class="meta">started ${esc(ago(s))}</p>`:''}</div>`:'';
  const d=p.done,last=c?null:d[0],rest=c?d:d.slice(1),first=rest.slice(0,3),more=rest.slice(3);
  const lastHtml=last?`<p class="lbl">Last task</p><ul class="hist">${taskLine(last)}</ul>`:'';
  const hist=rest.length?`<p class="lbl">${c?'Done before':'Earlier'} (${rest.length})</p><ul class="hist">${first.map(taskLine).join('')}</ul>${more.length?`<details><summary>${more.length} more</summary><ul class="hist">${more.map(taskLine).join('')}</ul></details>`:''}`:'';
  const none=!c&&!d.length?'<p class="meta">No tasks yet.</p>':'';
  return `<article class="card${c?'':' done'}"><div class="top"><span class="ico${c?' busy':''}" aria-hidden="true" style="--c:${col}">${ico}${p.crown||key==='spark'?'<span class="crown"><svg viewBox="0 0 24 16"><path d="M2 14 1 3l6 5 5-7 5 7 6-5-1 11z"/></svg></span>':''}</span><h3>${esc(p.name)}</h3><span class="light ${cls}" aria-hidden="true"></span><span class="st">${esc(label)}</span></div>${cur}${lastHtml}${hist}${none}</article>`;
}
function draw(){
  const all=people(),busy=all.filter(p=>p.cur),free=all.filter(p=>!p.cur&&p.done.length);
  const show={now:busy,free,all}[filter]||busy;
  const n={now:busy.length,free:free.length,all:all.length};
  for(const b of root.querySelectorAll('.seg button')){const f=b.dataset.f;b.setAttribute('aria-pressed',f===filter);b.textContent={now:'Working now',free:'Finished',all:'Everyone'}[f]+' ('+n[f]+')'}
  $('ag-people').innerHTML=show.length?show.map(cardHtml).join(''):`<div class="empty">${filter==='now'?'Nobody is working right now.':filter==='free'?'Nobody has finished a task yet.':'No team yet.'}</div>`;
  $('ag-sum').textContent=`${busy.length} working now · ${all.length-busy.length} free · ${tasks.filter(t=>!LIVE.includes(t.status)).length} tasks done`;
}
root.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;filter=b.dataset.f;try{localStorage.setItem('hh-agents-filter',filter)}catch(x){}draw()});
addEventListener('claude:export',e=>e.detail.setRows('#agents-root',tasks.map(t=>({Agent:t.name||'',Task:what(t),Details:t.description||'',Status:t.status||'',Started:t.startedAt||'',Ended:t.endedAt||'',Result:t.result||''}))));
setInterval(()=>draw(),60000);
(async()=>{
  const slow=setTimeout(()=>{$('ag-sum').textContent='The agents can’t be reached yet. Check that you are signed in to Claude.'},10000);
  db=await window.HUB?.db;
  if(!db){clearTimeout(slow);$('ag-sum').textContent='Can’t be reached here. Open this page on claude.ai while signed in.';return}
  const fail=err=>{clearTimeout(slow);$('ag-sum').textContent='The agents could not load ('+(err?.code||'error')+').'};
  db.collection('team').onSnapshot(q=>{team=q.docs.map(d=>({...d.data(),id:d.id}));draw()},fail);
  db.collection('agents').onSnapshot(q=>{if(!q.metadata?.fromCache)clearTimeout(slow);tasks=q.docs.map(d=>({...d.data(),id:d.id}));draw()},fail);
})().catch(()=>{$('ag-sum').textContent='The agents could not load.'});
}
