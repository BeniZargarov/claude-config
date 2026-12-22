{
/* To-do module for the hub. Data: stages/<id> {title, note, order}; tasks/<id> {title, note, stage, order, done, suggested}.
   Claude adds suggestions as tasks with suggested:true; the person accepts or dismisses them. */
const root=document.getElementById('todo-root');
if(root){
root.innerHTML=`<div class="td-top"><p id="td-sum" role="status">Loading your list…</p><div id="td-bar"><i></i></div></div>
<div class="td-scroll"><div id="td-list"></div><p class="td-addstage"><button id="td-addstage" hidden>Add a stage</button></p></div>
<dialog id="td-dlg" aria-labelledby="td-dt"><form id="td-form">
<h2 id="td-dt"></h2>
<label for="td-ft">Name<input id="td-ft" required maxlength="200" dir="auto"></label>
<label for="td-fn">Details<textarea id="td-fn" rows="3" maxlength="1000" dir="auto"></textarea></label>
<label for="td-fs" id="td-fsl">Stage<select id="td-fs"></select></label>
<div class="row"><button type="button" class="danger" id="td-del">Delete</button><button type="button" id="td-cancel">Cancel</button><button class="main">Save</button></div>
</form></dialog>
<div id="td-toast" role="status" hidden><span></span><button id="td-undo">Undo</button></div>`;

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const by=(a,b)=>(a.order-b.order)||(a.id<b.id?-1:1);
let db,stages=null,tasks=null,edit=null,timer,undoFn;

const toast=(msg,fn)=>{clearTimeout(timer);$('td-toast').firstElementChild.textContent=msg;undoFn=fn;$('td-undo').hidden=!fn;$('td-toast').hidden=false;timer=setTimeout(()=>$('td-toast').hidden=true,7000)};
const save=async p=>{try{await p;return true}catch(e){toast('That change was not saved. Try again.');return false}};
const inStage=id=>tasks.filter(t=>t.stage===id).sort(by);
const nextOrder=l=>l.length?Math.max(...l.map(x=>x.order))+1:1;

function row(t,first,last){
  const text=`<b dir="auto">${esc(t.title)}</b>${t.note?`<small dir="auto">${esc(t.note)}</small>`:''}`,id=esc(t.id);
  if(t.suggested)return `<li class="sug"><div><em>Suggested</em>${text}</div><span class="btns"><button id="td-k-${id}" data-a="keep" data-id="${id}">Add to list</button><button id="td-x-${id}" data-a="drop" data-id="${id}">Dismiss</button></span></li>`;
  return `<li class="${t.done?'done':''}"><label for="td-c-${id}"><input type="checkbox" id="td-c-${id}" data-a="tick" data-id="${id}" ${t.done?'checked':''}><span>${text}</span></label><span class="btns"><button id="td-u-${id}" data-a="up" data-id="${id}" aria-label="Move up" ${first?'disabled':''}>↑</button><button id="td-d-${id}" data-a="down" data-id="${id}" aria-label="Move down" ${last?'disabled':''}>↓</button><button id="td-e-${id}" data-a="edit" data-id="${id}">Edit</button></span></li>`;
}
function draw(){
  if(!stages||!tasks)return;
  const S=[...stages].sort(by),real=tasks.filter(t=>!t.suggested),done=real.filter(t=>t.done).length;
  const now=S.find(s=>real.some(t=>t.stage===s.id&&!t.done));
  $('td-sum').textContent=real.length?`${done} of ${real.length} tasks done${now?'. Now: '+now.title:'. All finished!'}`:'No tasks yet. Add a stage to start.';
  $('td-bar').firstElementChild.style.width=(real.length?100*done/real.length:0)+'%';
  $('td-addstage').hidden=false;
  const focus=document.activeElement?.id;
  $('td-list').innerHTML=S.map((s,n)=>{
    const L=inStage(s.id),R=L.filter(t=>!t.suggested),id=esc(s.id);
    return `<section><div class="head"><h2 dir="auto">${n+1}. ${esc(s.title)}</h2>${s===now?'<span class="now">Now</span>':''}<span class="count">${R.filter(t=>t.done).length}/${R.length}</span><span class="btns"><button id="td-su-${id}" data-a="sup" data-id="${id}" aria-label="Move stage up" ${n?'':'disabled'}>↑</button><button id="td-sd-${id}" data-a="sdown" data-id="${id}" aria-label="Move stage down" ${n<S.length-1?'':'disabled'}>↓</button><button id="td-se-${id}" data-a="sedit" data-id="${id}">Edit</button></span></div>${s.note?`<small dir="auto">${esc(s.note)}</small>`:''}<ol>${L.map(t=>row(t,n===0&&t===R[0],n===S.length-1&&t===R[R.length-1])).join('')}</ol><button id="td-a-${id}" data-a="add" data-id="${id}">Add a task</button></section>`}).join('');
  if(focus&&focus.startsWith('td-'))$(focus)?.focus({preventScroll:true});
}
const before=(L,t)=>{const i=L.indexOf(t);return i?(L[i-1].order+t.order)/2:t.order-1};
const after=(L,t)=>{const i=L.indexOf(t);return i<L.length-1?(L[i+1].order+t.order)/2:t.order+1};

function move(t,dir){
  const L=inStage(t.stage),R=L.filter(x=>!x.suggested),o=R[R.indexOf(t)+dir];
  if(o)return save(db.doc('tasks/'+t.id).update({order:dir<0?before(L,o):after(L,o)}));
  const S=[...stages].sort(by),s=S[S.findIndex(x=>x.id===t.stage)+dir];if(!s)return;
  const N=inStage(s.id);
  return save(db.doc('tasks/'+t.id).update({stage:s.id,order:dir<0?nextOrder(N):N.length?N[0].order-1:1}));
}
function moveStage(s,dir){const S=[...stages].sort(by),o=S[S.indexOf(s)+dir];if(o)save(db.doc('stages/'+s.id).update({order:dir<0?before(S,o):after(S,o)}))}

function open(kind,item,stage){
  edit={kind,item};const T=kind==='task';
  $('td-dt').textContent=(item?'Edit ':'New ')+kind;$('td-ft').value=item?.title||'';$('td-fn').value=item?.note||'';
  $('td-fsl').hidden=!T;$('td-fs').innerHTML=[...stages].sort(by).map(s=>`<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('');
  if(T)$('td-fs').value=item?.stage||stage;
  $('td-del').hidden=!item||(!T&&inStage(item.id).length>0);
  $('td-dlg').showModal();$('td-ft').focus();
}
const strip=({id,...d})=>d;
async function remove(kind,x,msg){const path=(kind==='task'?'tasks/':'stages/')+x.id;if(await save(db.doc(path).delete()))toast(msg,()=>save(db.doc(path).set(strip(x))))}

$('td-list').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||!db)return;
  const t=tasks.find(x=>x.id===b.dataset.id),s=stages.find(x=>x.id===b.dataset.id);
  ({tick:()=>save(db.doc('tasks/'+t.id).update({done:b.checked})).then(ok=>ok||draw()),
    up:()=>move(t,-1),down:()=>move(t,1),edit:()=>open('task',t),keep:()=>save(db.doc('tasks/'+t.id).update({suggested:false})),
    drop:()=>remove('task',t,'Suggestion dismissed'),sup:()=>moveStage(s,-1),sdown:()=>moveStage(s,1),sedit:()=>open('stage',s),add:()=>open('task',null,s.id)})[b.dataset.a]();
});
$('td-addstage').onclick=()=>open('stage');
$('td-cancel').onclick=()=>$('td-dlg').close();
$('td-del').onclick=()=>{$('td-dlg').close();remove(edit.kind,edit.item,'Deleted “'+edit.item.title+'”')};
$('td-undo').onclick=()=>{$('td-toast').hidden=true;undoFn?.()};
$('td-form').onsubmit=async e=>{
  e.preventDefault();
  const {kind,item}=edit,T=kind==='task',d={title:$('td-ft').value.trim(),note:$('td-fn').value.trim()};if(!d.title)return;
  if(T){d.stage=$('td-fs').value;if(!item||item.stage!==d.stage)d.order=nextOrder(inStage(d.stage))}
  else if(!item)d.order=nextOrder(stages);
  const ref=db.doc((T?'tasks/':'stages/')+(item?item.id:crypto.randomUUID()));
  if(await save(item?ref.update(d):ref.set(T?{...d,done:false,suggested:false}:d)))$('td-dlg').close();
};
const fail=()=>{if(!stages||!tasks)$('td-sum').textContent='The list could not load. Check that you are signed in to Claude, then reopen the page.'};
(async()=>{
  const slow=setTimeout(fail,10000);
  db=await window.HUB?.db;
  if(!db){clearTimeout(slow);$('td-sum').textContent="Can't be reached here. Open this page on claude.ai while signed in.";return}
  const watch=(c,put)=>db.collection(c).onSnapshot(q=>{put(q.docs.map(d=>({...d.data(),id:d.id})));if(stages&&tasks)clearTimeout(slow);draw()},fail);
  watch('stages',v=>stages=v);watch('tasks',v=>tasks=v);
})().catch(fail);
}
}
