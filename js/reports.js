function previewReportProof(event){
  reportFile=event.target.files?.[0]||null;
  const img=document.getElementById('report-preview');
  if(reportFile){img.src=URL.createObjectURL(reportFile);img.classList.remove('app-hidden');}
  else img.classList.add('app-hidden');
}

const RANK_TITLES={10:'Главный камень',9:'Заместитель главного камня',8:'Ювелир',7:'Брекчия',6:'Бригадир',5:'Обсидиан',4:'Гранит',3:'Гравий',2:'Щебёнка',1:'Песочек'};
const BASE_DOPRANKS=['Рекрутер','Директор обсидианов','Заместитель директора обсидианов','Капитан гранитов','Заместитель капитана гранитов'];
const CONTRACT_RULES = {
  goods:{label:'Товары с самолёта',norm:160,part:32,pay:213000,openCost:16000},
  atelier:{label:'Ателье',norm:105,pay:196000,openCost:10000},
  metallurgy:{label:'Металлургия',openCost:16000,metals:{
    'Олово':{norm:65,part:13,pay:237200},
    'Золото':{norm:25,part:5,pay:265000},
    'Железо':{norm:580,part:116,pay:158000},
    'Медь':{norm:170,part:34,pay:217500},
    'Серебро':{norm:350,part:70,pay:197700}
  }}
};
const LOCAL_RUNS_KEY='stone_family_contract_runs_v2';
const LOCAL_COMPLETIONS_KEY='stone_family_contract_completions_v2';
function contractNorm(direction,metal){
  const c=CONTRACT_RULES[direction];return direction==='metallurgy'?(c.metals[metal]||c.metals['Олово']).norm:c.norm;
}
function contractPart(direction,metal){
  const c=CONTRACT_RULES[direction];return direction==='metallurgy'?(c.metals[metal]||c.metals['Олово']).part:c.part||0;
}
async function getActiveContract(direction){
  if(sb){
    const {data,error}=await sb.from('contract_runs').select('*').eq('direction',direction).in('status',['pending_activation','active']).maybeSingle();
    if(error)throw error;return data;
  }
  return (JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]')).find(x=>x.direction===direction&&['pending_activation','active'].includes(x.status))||null;
}
async function populateReportHelpers(){
  const sel=document.getElementById('report-helpers');if(!sel)return;
  let people=[];
  if(sb){
    const {data,error}=await sb.from('profiles').select('display_name,game_static,rank,status').order('display_name');
    if(error)throw error;people=data||[];
  }else people=(state.participants||[]).filter(p=>p.status==='Активен').map(p=>({display_name:p.name,game_static:p.static,rank:p.rank,status:p.status}));
  sel.innerHTML=people.filter(p=>String(p.game_static)!==String(currentProfile?.game_static)&&p.status!=='ЧС').map(p=>`<option value="${escapeHtml(p.game_static)}">${escapeHtml(p.display_name)} · ${escapeHtml(p.game_static)}</option>`).join('');
}
async function refreshContractStatus(){
  const dir=document.getElementById('report-direction')?.value,box=document.getElementById('report-contract-status');
  if(!dir||!box)return;
  try{
    const run=await getActiveContract(dir);
    if(!run){box.innerHTML='<b>Контракт не активирован</b><span>Чтобы начать работу, сначала отправьте отчёт «Активировал».</span>';return;}
    const norm=Number(run.norm||contractNorm(dir,run.metal_type)),rawProgress=Number(run.progress||0),progress=Math.min(rawProgress,norm),pct=Math.min(100,norm?progress/norm*100:0);
    const metal=run.metal_type?` · ${escapeHtml(run.metal_type)}`:'';
    box.innerHTML=`<b>Активный контракт${metal}</b><span>${run.status==='pending_activation'?'Активация ожидает проверки':`${progress} / ${norm} выполнено`}</span><div class="contract-progress"><i style="width:${pct}%"></i></div><span>Начат ${new Date(run.created_at||Date.now()).toLocaleDateString('ru-RU')}. Прогресс сохраняется до закрытия.</span>`;
  }catch(e){box.innerHTML=`<b>Не удалось загрузить контракт</b><span>${escapeHtml(e.message)}</span>`;}
}
async function updateReportActions(){
  const dir=document.getElementById('report-direction').value,act=document.getElementById('report-action');
  const run=await getActiveContract(dir).catch(()=>null);
  const metalGroup=document.getElementById('report-metal-group'),qtyGroup=document.getElementById('report-quantity-group'),helpersGroup=document.getElementById('report-helpers-group');
  const metal=document.getElementById('report-metal').value, hint=document.getElementById('report-metal-hint');
  const allowed=dir==='goods'?['activate','loaded','deliver']:dir==='metallurgy'?['activate','deliver']:['activate','deliver'];
  [...act.options].forEach(o=>{o.hidden=!allowed.includes(o.value);});
  if(!allowed.includes(act.value))act.value='activate';
  if(run&&act.value==='activate')act.value='deliver';
  if(!run&&act.value!=='activate')act.value='activate';
  if(run?.status==='pending_activation')act.disabled=true;else act.disabled=false;
  if(run?.status==='active')act.querySelector('option[value="activate"]').hidden=true;
  else act.querySelector('option[value="activate"]').hidden=false;
  const action=act.value;
  metalGroup.style.display=dir==='metallurgy'&&action==='activate'?'block':'none';
  qtyGroup.style.display=dir==='atelier'&&action==='deliver'?'block':'none';
  helpersGroup.style.display=dir==='goods'&&action==='loaded'?'block':'none';
  if(dir==='metallurgy'){
    const m=CONTRACT_RULES.metallurgy.metals[metal];
    hint.textContent=`Норма контракта: ${m.norm}. На одного участника: ${m.part}.`;
  }
  await refreshContractStatus();
}
async function submitReport(){
  if(!currentProfile)return;
  const direction=document.getElementById('report-direction').value,action=document.getElementById('report-action').value;
  const selectedMetal=document.getElementById('report-metal').value;
  const activeRun=await getActiveContract(direction);
  const metalType=activeRun?.metal_type||selectedMetal;
  const quantity=direction==='atelier'&&action==='deliver'?Math.max(0,Math.floor(Number(document.getElementById('report-quantity').value)||0)):direction==='goods'&&action==='deliver'?32:direction==='metallurgy'&&action==='deliver'?contractPart(direction,metalType):0;
  const helperStatics=direction==='goods'&&action==='loaded'?[...document.getElementById('report-helpers').selectedOptions].map(o=>o.value):[];
  if(!reportFile){toast('Прикрепите скриншот');return;}
  if(!['image/jpeg','image/png','image/webp'].includes(reportFile.type)||reportFile.size>10*1024*1024){toast('Поддерживаются JPG, PNG или WEBP до 10 МБ');return;}
  if(direction==='atelier'&&action==='deliver'&&quantity<1){toast('Укажите количество от 1 штуки');return;}
  const btn=document.getElementById('report-submit-btn');btn.disabled=true;btn.textContent='Отправка...';
  try{
    const id=crypto.randomUUID();let proofPath='',proofData='';
    if(sb){
      const path=`${currentProfile.id}/${id}-${reportFile.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
      const {error:upErr}=await sb.storage.from('report-proofs').upload(path,reportFile,{upsert:false,contentType:reportFile.type});
      if(upErr)throw upErr;proofPath=path;
      const {data,error}=await sb.rpc('create_contract_report',{p_direction:direction,p_action:action,p_proof_path:proofPath,p_quantity:quantity,p_metal_type:direction==='metallurgy'?metalType:null,p_helper_statics:helperStatics});
      if(error)throw error;
    }else{
      const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]');
      let run=runs.find(x=>x.direction===direction&&['pending_activation','active'].includes(x.status));
      if(action==='activate'){
        if(run)throw new Error('Этот контракт уже активирован и ещё не закрыт.');
        const norm=contractNorm(direction,metalType);
        run={id:crypto.randomUUID(),direction,metal_type:direction==='metallurgy'?metalType:null,norm,progress:0,status:'pending_activation',created_at:new Date().toISOString()};
        runs.push(run);localStorage.setItem(LOCAL_RUNS_KEY,JSON.stringify(runs));
      }else{
        if(!run||run.status!=='active')throw new Error('Нет активного контракта. Дождитесь одобрения активации.');
        if(action==='loaded'&&JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]').some(r=>r.run_id===run.id&&r.action==='loaded'&&r.status!=='rejected'))throw new Error('Погрузка по этому контракту уже заявлена.');
        if(action==='deliver'){
          const existing=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]').filter(r=>r.run_id===run.id&&r.action==='deliver'&&r.status!=='rejected');
          if(direction!=='atelier'&&existing.some(r=>r.user_id===currentProfile.id))throw new Error('Для этого контракта каждый участник может сдать только одну долю.');
          const reserved=existing.reduce((n,r)=>n+(Number(r.quantity)||0),0);
          if(direction!=='atelier'&&existing.length>=5)throw new Error('В контракте уже набрано пять долей участников.');
          const fixedPart=direction==='atelier'?0:contractPart(direction,run.metal_type);
          const maxAllowed=direction==='atelier'?run.norm:Math.ceil(run.norm/fixedPart)*fixedPart;
          if(reserved+quantity>maxAllowed)throw new Error(`Количество превышает допустимую норму контракта.`);
        }

        
      }
      proofData=await fileToDataUrl(reportFile);
      const rows=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]');
      rows.push({id,user_id:currentProfile.id,game_static:currentProfile.game_static,display_name:currentProfile.display_name,direction,action,quantity,metal_type:direction==='metallurgy'?metalType:null,helper_statics:helperStatics,run_id:run.id,proof_data:proofData,status:'pending',created_at:new Date().toISOString()});
      localStorage.setItem('stone_family_local_reports',JSON.stringify(rows));
    }
    reportFile=null;document.getElementById('report-proof').value='';document.getElementById('report-preview').classList.add('app-hidden');
    document.getElementById('report-quantity').value='1';[...document.getElementById('report-helpers').options].forEach(o=>o.selected=false);
    toast('Отчёт отправлен на проверку');await renderMyReports();await renderWeeklyReports();await refreshContractStatus();
  }catch(e){toast('Ошибка отправки: '+(e.message||'неизвестная ошибка'));}
  finally{btn.disabled=false;btn.textContent='Отправить на проверку';}
}
async function fileToDataUrl(file){
  try{
    const bitmap=await createImageBitmap(file),scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
    let data=canvas.toDataURL('image/webp',0.76);
    if(data.length>2600000)data=canvas.toDataURL('image/webp',0.58);
    return data;
  }catch(e){
    return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
  }
}
async function getReports(){
  if(sb){const {data,error}=await sb.from('reports').select('*').order('created_at',{ascending:false});if(error)throw error;return data||[];}
  return JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]');
}
async function proofLink(report){
  if(report.proof_data)return report.proof_data;
  if(sb&&report.proof_path){const {data,error}=await sb.storage.from('report-proofs').createSignedUrl(report.proof_path,3600);if(!error)return data.signedUrl;}
  return '';
}
function directionLabel(v){return ({goods:'Товары с самолёта',metallurgy:'Металлургия',atelier:'Ателье'})[v]||v;}
function actionLabel(v){return ({activate:'Активировал',loaded:'Погрузил',deliver:'Доставил'})[v]||v;}
function statusLabel(v){return ({pending:'На проверке',approved:'Принят',rejected:'Отклонён'})[v]||v;}
async function renderMyReports(){
  const el=document.getElementById('my-reports-list');if(!el||!currentProfile)return;
  try{
    const rows=(await getReports()).filter(r=>r.user_id===currentProfile.id);
    el.innerHTML=rows.length?await Promise.all(rows.map(async r=>`<div class="report-row"><b>${directionLabel(r.direction)} — ${actionLabel(r.action)}</b><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span><div class="help">${new Date(r.created_at||Date.now()).toLocaleString('ru-RU')}</div>${r.quantity?`<div class="help">Количество: ${Number(r.quantity)}${r.direction==='atelier'?' комплектов':r.direction==='goods'?' коробок':' ед.'}</div>`:''}${r.metal_type?`<div class="help">Металл: ${escapeHtml(r.metal_type)}</div>`:''}${r.helper_statics?.length?`<div class="help">Помощники: ${r.helper_statics.map(escapeHtml).join(', ')}</div>`:''}${r.review_note?`<div class="help">Причина/комментарий: ${escapeHtml(r.review_note)}</div>`:''}<img class="report-proof" src="${await proofLink(r)}" alt="Доказательство"></div>`)).then(x=>x.join('')):'<p class="empty">За текущий период отчётов нет.</p>';
    const archiveEl=document.getElementById('my-report-archives');
    if(archiveEl&&!sb){const archive=getLocalReportArchives();const weekly=archive.weekly||[],monthly=archive.monthly||[];archiveEl.innerHTML=(monthly.length?'<h3>Месячные архивы</h3>'+monthly.map(m=>`<details class="report-row"><summary>${escapeHtml(m.monthLabel||m.month)} · ${(m.weeks||[]).length} недель</summary>${(m.weeks||[]).flatMap(w=>w.reports||[]).map(x=>`<div class="help">${escapeHtml(x.display_name)} · ${directionLabel(x.direction)} · ${actionLabel(x.action)}</div>`).join('')}</details>`).join(''):'')+(weekly.length?'<h3>Недельные архивы</h3>'+weekly.map(w=>`<details class="report-row"><summary>Неделя ${escapeHtml(w.week_start)} · ${(w.reports||[]).length} отчётов</summary>${(w.reports||[]).filter(x=>String(x.user_id)===String(currentProfile.id)).map(x=>`<div class="help">${escapeHtml(x.display_name)} · ${directionLabel(x.direction)} · ${actionLabel(x.action)}</div>`).join('')}</details>`).join(''):'');}
    if(archiveEl&&sb){const {data:archive,error:archiveError}=await sb.rpc('my_report_archives');if(archiveError)throw archiveError;const weekly=archive?.weekly||[],monthly=archive?.monthly||[];archiveEl.innerHTML=(monthly.length?'<h3>Месячные архивы</h3>'+monthly.map(m=>`<details class="report-row"><summary><b>${new Date(m.month_start+'T00:00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}</b> · ${(m.weeks||[]).length} недель</summary>${(m.weeks||[]).map(w=>`<div class="help">Неделя ${new Date(w.week_start+'T00:00:00').toLocaleDateString('ru-RU')} · ${(w.reports||[]).length} отчётов</div>${(w.reports||[]).map(x=>`<div class="help">${escapeHtml(x.display_name||'Участник')} · ${directionLabel(x.direction)} · ${actionLabel(x.action)} · ${new Date(x.created_at||0).toLocaleDateString('ru-RU')}</div>`).join('')}`).join('')}</details>`).join(''):'')+(weekly.length?'<h3>Недельные архивы</h3>'+weekly.map(w=>`<details class="report-row"><summary><b>Неделя с ${new Date(w.week_start+'T00:00:00').toLocaleDateString('ru-RU')}</b> · ${(w.reports||[]).length} отчётов</summary>${(w.reports||[]).map(x=>`<div class="help">${escapeHtml(x.display_name||'Участник')} · ${directionLabel(x.direction)} · ${actionLabel(x.action)} · ${new Date(x.created_at||0).toLocaleDateString('ru-RU')}</div>`).join('')}</details>`).join(''):'');}
    else if(archiveEl)archiveEl.innerHTML='';
  }catch(e){el.textContent='Не удалось загрузить отчёты: '+e.message;}
}
async function renderApprovals(){
  const el=document.getElementById('approval-list');if(!el||!currentProfile||!['admin','deputy'].includes(currentProfile.role))return;
  try{
    const rows=await getReports();cachedReports=rows;
    const pending=rows.filter(r=>r.status==='pending');
    const pendingBadge=document.getElementById('pending-report-count');if(pendingBadge)pendingBadge.textContent=pending.length?pending.length:'';
    const navBadge=document.getElementById('pending-nav-badge');if(navBadge)navBadge.textContent=pending.length?pending.length:'';
    el.innerHTML=pending.length?await Promise.all(pending.map(async r=>`<div class="report-row"><b>${escapeHtml(r.display_name)} (${escapeHtml(r.game_static)})</b> — ${directionLabel(r.direction)} / ${actionLabel(r.action)}<div class="help">${new Date(r.created_at||Date.now()).toLocaleString('ru-RU')}</div>${r.quantity?`<div class="help">Количество: ${Number(r.quantity)}${r.direction==='atelier'?' комплектов':r.direction==='goods'?' коробок':' ед.'}</div>`:''}${r.metal_type?`<div class="help">Металл: ${escapeHtml(r.metal_type)}</div>`:''}${r.helper_statics?.length?`<div class="help">Помощники: ${r.helper_statics.map(escapeHtml).join(', ')}</div>`:''}<img class="report-proof" src="${await proofLink(r)}" alt="Скриншот"><div class="review-actions"><button class="btn btn-green" onclick="reviewReport('${r.id}','approved')">Принять</button><button class="btn btn-danger" onclick="reviewReport('${r.id}','rejected')">Отклонить</button><button class="btn btn-outline" onclick="deleteReport('${r.id}')">Удалить</button></div></div>`)).then(x=>x.join('')):'<p class="empty">Нет отчётов на проверке</p>';
    await renderActiveContracts();
    await renderCompletedContracts();
  }catch(e){el.textContent='Ошибка загрузки: '+e.message;}
}

function buildLocalCompletion(run,rows){
  const cfg=CONTRACT_RULES[run.direction],approved=rows.filter(x=>x.run_id===run.id&&x.status==='approved');
  const deliveries=approved.filter(x=>x.action==='deliver');
  const contributions=deliveries.map(x=>({static:x.game_static,name:x.display_name,amount:Number(x.quantity)||0,loadBonus:0}));
  if(run.direction==='goods'){
    const load=approved.find(x=>x.action==='loaded');
    if(load){
      const ids=[...new Set([load.game_static,...(load.helper_statics||[])])];
      const bonus=40000/Math.max(1,ids.length);
      ids.forEach(st=>{let person=contributions.find(c=>String(c.static)===String(st));if(!person){const p=state.participants.find(x=>String(x.static)===String(st));person={static:st,name:p?.name||st,amount:0,loadBonus:0};contributions.push(person);}person.loadBonus=bonus;});
    }
  }
  const metal=run.metal_type,metalCfg=run.direction==='metallurgy'?cfg.metals[metal]:null;
  return {id:run.id,direction:run.direction,metalType:metal,norm:Number(run.norm),pay:run.direction==='metallurgy'?metalCfg.pay:cfg.pay||cfg.totalPay,share:Number(state.settings.shares[({goods:'Товары',atelier:'Ателье',metallurgy:'Металлургия'})[run.direction]]??0.8),equalSplit:run.direction!=='atelier',participantCount:deliveries.length,closed_at:new Date().toISOString(),contributions};
}
function processLocalReview(r,status,note,rows){
  const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]'),run=r.run_id?runs.find(x=>x.id===r.run_id):null;
  r.status=status;r.review_note=note;r.reviewed_at=new Date().toISOString();r.reviewed_by=currentProfile.id;
  if(!run){localStorage.setItem('stone_family_local_reports',JSON.stringify(rows));return;}
  if(status==='rejected'&&r.action==='activate'){run.status='cancelled';}
  if(status==='approved'){
    if(r.action==='activate')run.status='active';
    if(r.action==='deliver')run.progress=rows.filter(x=>x.run_id===run.id&&x.status==='approved'&&x.action==='deliver').reduce((n,x)=>n+(Number(x.quantity)||0),0);
    if(run.progress>=run.norm){
      run.progress=run.norm;
      if(run.status!=='closed'){
        run.status='closed';run.closed_at=new Date().toISOString();
      }
      const completed=JSON.parse(localStorage.getItem(LOCAL_COMPLETIONS_KEY)||'[]');
      const completion=buildLocalCompletion(run,rows);
      const index=completed.findIndex(x=>String(x.id)===String(run.id));
      if(index>=0)completed[index]=completion;else completed.push(completion);
      localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(completed));
    }
  }
  localStorage.setItem(LOCAL_RUNS_KEY,JSON.stringify(runs));
  localStorage.setItem('stone_family_local_reports',JSON.stringify(rows));
}
async function getActiveContractsForStaff(){
  if(sb){
    const {data,error}=await sb.from('contract_runs').select('*').in('status',['pending_activation','active']).order('created_at',{ascending:true});
    if(error)throw error;
    return (data||[]).map(run=>({...run,progress:Number(run.progress||0)}));
  }
  const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]');
  return runs.filter(x=>['pending_activation','active'].includes(x.status));
}

async function renderCompletedContracts(){
  const el=document.getElementById('completed-contracts-list');if(!el)return;
  const rows=getCompletedContracts();
  el.innerHTML=rows.length?rows.slice().reverse().map(c=>`<div class="report-row"><div class="flex-between"><b>${directionLabel(c.direction)}${c.metalType?' · '+escapeHtml(c.metalType):''}</b><button class="btn btn-outline" onclick="editContractCompletion('${c.id}')">Изменить запись</button></div><div class="help">Норма ${c.norm} · Фонд ${Math.round(Number(c.pay||0)*Number(c.share||0.8)).toLocaleString('ru-RU')} $ · Закрыт ${new Date(c.closed_at||Date.now()).toLocaleDateString('ru-RU')}</div>${(c.contributions||[]).map(x=>`<div class="help">${escapeHtml(x.name)} (${escapeHtml(x.static)}) — ${x.amount} ед. · погрузка ${Math.round(Number(x.loadBonus||0)).toLocaleString('ru-RU')} $</div>`).join('')}</div>`).join(''):'<p class="empty">Закрытых контрактов пока нет</p>';
}
async function editContractCompletion(id){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  const rows=getCompletedContracts(),current=rows.find(x=>String(x.id)===String(id));if(!current)return;
  const raw=prompt('Отредактируйте запись в формате JSON. Не меняйте поле id.',JSON.stringify(current,null,2));
  if(raw===null)return;
  let next;try{next=JSON.parse(raw);}catch(e){return toast('Некорректный JSON');}
  if(next.id!==current.id||!Array.isArray(next.contributions)||!Number.isFinite(Number(next.norm))||Number(next.norm)<=0||!Number.isFinite(Number(next.pay))||!Number.isFinite(Number(next.share)))return toast('Проверьте id, норму, фонд и список участников.');
  try{
    if(sb){const {error}=await sb.rpc('edit_contract_completion',{p_completion:next});if(error)throw error;await loadRemoteCalculatorState();}
    else{const all=rows.map(x=>x.id===id?next:x);localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(all));}
    toast('Запись обновлена');await renderCompletedContracts();refreshAll();await renderMyProfile();
  }catch(e){toast('Не удалось изменить запись: '+e.message);}
}
async function renderActiveContracts(targetId='active-contracts-list'){
  const el=document.getElementById(targetId);if(!el)return;
  try{
    const runs=await getActiveContractsForStaff();
    el.innerHTML=runs.length?runs.map(r=>{const progress=Math.min(Number(r.progress||0),Number(r.norm)),pct=Math.min(100,progress/Math.max(1,Number(r.norm))*100);return `<div class="report-row"><div class="flex-between"><b>${directionLabel(r.direction)}${r.metal_type?' · '+escapeHtml(r.metal_type):''}</b><span class="status-pill status-${r.status==='active'?'approved':'pending'}">${r.status==='active'?'Активен':'Ожидает активации'}</span></div><b>${progress} / ${Number(r.norm)}</b><div class="contract-progress"><i style="width:${pct}%"></i></div><small class="help">Начат ${new Date(r.created_at).toLocaleDateString('ru-RU')}</small></div>`;}).join(''):'<p class="empty">Сейчас нет активных контрактов</p>';
  }catch(e){el.textContent='Не удалось загрузить активные контракты: '+e.message;}
}
function reportLocalDate(value){
  const d=new Date(value||Date.now());
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function weekdayShort(dateString){
  const d=new Date(`${dateString}T12:00:00`);
  return ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][d.getDay()];
}
function syncApprovedReportsIntoWeek(rows, activeRuns=[]){
  if(!Array.isArray(state.directions))state.directions=[];
  const start=parseLocalDate(state.settings.startDate);if(!Number.isFinite(start.getTime()))return;
  const end=new Date(start);end.setDate(end.getDate()+7);
  const approved=(rows||[]).filter(r=>r.status==='approved'&&r.run_id);
  // Open runs are independent of calendar weeks: retain every approved step until closure.
  const activeIds=new Set((activeRuns||[]).filter(x=>['active','pending_activation'].includes(x.status)).map(x=>String(x.id)));
  const thisWeekRunIds=new Set(approved.filter(r=>{const d=new Date(r.created_at||0);return d>=start&&d<end;}).map(r=>String(r.run_id)));
  activeIds.forEach(id=>thisWeekRunIds.add(id));
  const relevant=approved.filter(r=>thisWeekRunIds.has(String(r.run_id))).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  // Repair legacy duplicate direction containers created by repeated add/remove/sync cycles.
  const byType=new Map();
  state.directions.forEach(dir=>{if(!byType.has(dir.type)){byType.set(dir.type,dir);return;}const target=byType.get(dir.type);(dir.days||[]).forEach(day=>{const duplicate=day.autoContractRunId&&(target.days||[]).some(x=>String(x.autoContractRunId)===String(day.autoContractRunId));if(!duplicate)target.days.push(day);});(dir.participants||[]).forEach(entry=>{if(!entry.autoSourceReportId||(target.participants||[]).every(x=>String(x.autoSourceReportId||'')!==String(entry.autoSourceReportId)))target.participants.push(entry);});});
  state.directions=[...byType.values()];
  // Rebuild only report-derived loader rows once per sync; preserve staff-entered rows.
  state.directions.forEach(existingDir => (existingDir.days || []).forEach(existingDay => {
    existingDay.loadingParticipants = (Array.isArray(existingDay.loadingParticipants) ? existingDay.loadingParticipants : []).filter(x => !x.autoSourceReportId);
  }));
  const typeMap={goods:'Товары',metallurgy:'Металлургия',atelier:'Ателье'};
  const openCosts={goods:16000,metallurgy:16000,atelier:10000};
  const runAnchors=new Map();
  relevant.forEach(r=>{
    const d=new Date(r.created_at||0);const key=String(r.run_id);const old=runAnchors.get(key);
    if(!old||d<old.date)runAnchors.set(key,{date:d,dateKey:reportLocalDate(r.created_at)});
  });
  relevant.forEach(r=>{
    const type=typeMap[r.direction];if(!type)return;
    let dir=state.directions.find(x=>x.type===type);
    if(!dir){
      const weekDays=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);const iso=reportLocalDate(d.toISOString());return {id:`auto-week-${r.direction}-${state.settings.startDate}-${i}`,name:weekdayShort(iso),date:d.toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'}),responsible:'',costs:0,metalType:r.metal_type||'Олово',loadingParticipants:[],autoWeekSlot:true};});
      dir={id:`auto-${r.direction}-${state.settings.startDate}`,type,days:weekDays,participants:[]};state.directions.push(dir);
    }
    if(!Array.isArray(dir.days))dir.days=[];if(!Array.isArray(dir.participants))dir.participants=[];
    const anchor=runAnchors.get(String(r.run_id));if(!anchor)return;
    const runIsOpen=activeIds.has(String(r.run_id));
    const today=reportLocalDate((typeof getAppNow==='function'?getAppNow():new Date()).toISOString());
    // Open contracts roll forward to today's slot with their accumulated participant rows.
    // Closed contracts remain on the date on which their final accepted report was recorded.
    const lastRunReport=relevant.filter(x=>String(x.run_id)===String(r.run_id)).at(-1);
    // Active contracts always live on today's calendar date, even after week rollover
    // or when an administrator changes the configured week boundary.
    let date=runIsOpen?today:(lastRunReport?reportLocalDate(lastRunReport.created_at):anchor.dateKey);
    let day=dir.days.find(d=>String(d.autoContractRunId||'')===String(r.run_id));
    const dateLabel=new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'});
    // Reuse the calendar slot for this date instead of adding a second card for the same day.
    if(!day)day=dir.days.find(d=>d.autoWeekSlot&&String(d.date)===dateLabel);
    if(!day){
      day={id:`auto-${String(r.run_id).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,34)}-${state.settings.startDate}`,name:weekdayShort(date),date:dateLabel,responsible:'',costs:0,metalType:r.metal_type||'Олово',loadingParticipants:[]};
      dir.days.unshift(day);
    }
    day.autoWeekSlot=false;day.autoContractRunId=r.run_id;day.autoDate=date;day.name=weekdayShort(date);day.date=dateLabel;
    if(!Array.isArray(day.loadingParticipants))day.loadingParticipants=[];
    if(r.action==='activate'){
      if(!day.responsible||day.responsible===day.autoSourceResponsible){day.responsible=r.display_name||'';day.autoSourceResponsible=r.display_name||'';}
      const activationDate=new Date(r.created_at||0);if(activationDate>=start&&activationDate<end&&!Number(day.costs))day.costs=openCosts[r.direction]||0;
      if(r.metal_type)day.metalType=r.metal_type;
    }
    if(r.action==='deliver'){
      let entry=dir.participants.find(e=>String(e.autoSourceReportId||'')===String(r.id));
      if(!entry){entry={dayId:String(day.id),name:r.display_name||'',static:String(r.game_static||''),amount:Number(r.quantity)||0,autoSourceQuantity:Number(r.quantity)||0,autoSourceName:r.display_name||'',flight:false,autoSourceReportId:r.id,autoSource:'report'};dir.participants.push(entry);}
      else{
        entry.dayId=String(day.id);
        if(Number(entry.autoSourceQuantity)!==Number(r.quantity||0)){entry.amount=Number(r.quantity)||0;entry.autoSourceQuantity=Number(r.quantity)||0;}
        entry.static=String(r.game_static||entry.static||'');
        if(entry.name===entry.autoSourceName&&entry.autoSourceName!==String(r.display_name||'')){entry.name=r.display_name||'';entry.autoSourceName=r.display_name||'';}
      }
    }
    if(r.action==='loaded'&&r.direction==='goods'){
      const ids=[...new Set([String(r.game_static||''),...(r.helper_statics||[]).map(String)].filter(Boolean))];
      ids.forEach(st=>{
        const person=(state.participants||[]).find(p=>String(p.static)===st);
        const name=person?.name||(st===String(r.game_static)?r.display_name:st);
        const key=`${r.id}:${st}`;
        let entry=day.loadingParticipants.find(e=>String(e.autoSourceReportId||'')===key);
        if(!entry)day.loadingParticipants.push({name,static:st,autoSourceName:name,autoSourceReportId:key,autoSource:'loading'});
        else{entry.static=st;if(entry.name===entry.autoSourceName&&entry.autoSourceName!==name){entry.name=name;entry.autoSourceName=name;}}
      });
    }
  });
  const validDeliveryIds=new Set(relevant.filter(r=>r.action==='deliver').map(r=>String(r.id)));
  const validRunIds=thisWeekRunIds;
  state.directions.forEach(dir=>{
    dir.participants=(dir.participants||[]).filter(e=>!e.autoSourceReportId||validDeliveryIds.has(String(e.autoSourceReportId)));
    (dir.days||[]).forEach(day=>{
      if(!Array.isArray(day.loadingParticipants))day.loadingParticipants=[];
      const deliveredStatics=new Set((dir.participants||[]).filter(e=>String(e.dayId)===String(day.id)&&e.static).map(e=>String(e.static)));
      const deliveredNames=new Set((dir.participants||[]).filter(e=>String(e.dayId)===String(day.id)).map(e=>String(e.name)));
      (dir.participants||[]).filter(e=>String(e.dayId)===String(day.id)).forEach(e=>{
        const loaded=(day.loadingParticipants||[]).some(x=>(x.static&&e.static&&String(x.static)===String(e.static))||(!x.static&&x.name===e.name));
        if(e.autoSource==='report'&&!e.flightManualOverride)e.flight=Boolean(loaded);
      });
      day.loadingParticipants=day.loadingParticipants.filter(x=>{
        const wasDelivered=(x.static&&deliveredStatics.has(String(x.static)))||(!x.static&&deliveredNames.has(String(x.name)));
        return !wasDelivered;
      });
    });
    dir.days=(dir.days||[]).filter(d=>d.autoWeekSlot||!d.autoContractRunId||validRunIds.has(String(d.autoContractRunId)));
  });
  state.directions=state.directions.filter(d=>d.days?.length||d.participants?.length);
  save();
}

async function renderWeeklyReports(){
  const el=document.getElementById('week-reports-list');if(!currentProfile)return;
  if(!['admin','deputy'].includes(currentProfile.role)){el.innerHTML='<p class="empty">Раздел доступен руководству.</p>';return;}
  try{
    const all=await getReports();const activeRuns=await getActiveContractsForStaff();syncApprovedReportsIntoWeek(all,activeRuns);if(typeof renderDirections==='function')renderDirections();if(!el)return;const start=parseLocalDate(state.settings.startDate);const end=new Date(start);end.setDate(end.getDate()+7);
    const rows=all.filter(r=>{const d=new Date(r.created_at||0);return d>=start&&d<end;}).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    const directions=['goods','atelier','metallurgy'];
    el.innerHTML=rows.length?directions.map(dir=>{const group=rows.filter(r=>r.direction===dir);if(!group.length)return '';return `<section class="week-direction-group"><h3>${directionLabel(dir)} <span class="help">${group.length} записей</span></h3>${group.map(r=>`<div class="report-row"><div class="flex-between"><b>${escapeHtml(r.display_name)} · ${actionLabel(r.action)}</b><span class="status-pill status-${r.status}">${statusLabel(r.status)}</span></div><div class="help">${new Date(r.created_at||Date.now()).toLocaleString('ru-RU')}${r.metal_type?' · '+escapeHtml(r.metal_type):''} · Статик ${escapeHtml(r.game_static)}</div><div class="help">Количество: ${Number(r.quantity||0)} · Контракт: ${escapeHtml(String(r.run_id||'—').slice(0,8))}</div>${r.action==='deliver'&&r.direction==='atelier'?`<button class="btn btn-outline" onclick="editReportQuantity('${r.id}',${Number(r.quantity||0)})">Изменить количество</button>`:''}${r.action==='loaded'?`<div class="help">Помощники: ${(r.helper_statics||[]).map(escapeHtml).join(', ')||'Не выбраны'}</div><button class="btn btn-outline" onclick="editReportHelpers('${r.id}','${escapeHtml((r.helper_statics||[]).join(', '))}')">Изменить помощников</button>`:''}</div>`).join('')}</section>`;}).join(''):'<p class="empty">За эту неделю отчётов пока нет.</p>';
  }catch(e){el.textContent='Не удалось загрузить отчёты недели: '+e.message;}
}

async function editReportQuantity(id,current){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  const value=prompt('Новое количество в отчёте:',String(current));if(value===null)return;
  const quantity=Math.floor(Number(value));if(!Number.isInteger(quantity)||quantity<0)return toast('Введите целое неотрицательное количество.');
  try{
    if(sb){const {error}=await sb.rpc('edit_contract_report',{p_report_id:id,p_quantity:quantity});if(error)throw error;await loadRemoteCalculatorState();}
    else{
      const rows=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]');const r=rows.find(x=>String(x.id)===String(id));if(!r)throw new Error('Отчёт не найден');r.quantity=quantity;
      (state.directions||[]).forEach(d=>(d.participants||[]).forEach(e=>{if(String(e.autoSourceReportId||'')===String(id))e.amount=quantity;}));save();
      const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]'),run=runs.find(x=>x.id===r.run_id);if(run){run.progress=rows.filter(x=>x.run_id===run.id&&x.status==='approved'&&x.action==='deliver').reduce((n,x)=>n+Number(x.quantity||0),0);const completed=JSON.parse(localStorage.getItem(LOCAL_COMPLETIONS_KEY)||'[]').filter(x=>String(x.id)!==String(run.id));if(run.progress>=run.norm){run.progress=run.norm;run.status='closed';run.closed_at=run.closed_at||new Date().toISOString();completed.push(buildLocalCompletion(run,rows));}else{run.status='active';run.closed_at=null;}localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(completed));localStorage.setItem(LOCAL_RUNS_KEY,JSON.stringify(runs));}
      localStorage.setItem('stone_family_local_reports',JSON.stringify(rows));
    }
    await renderWeeklyReports();await renderApprovals();refreshAll();await renderMyProfile();toast('Запись рабочей недели обновлена.');
  }catch(e){toast('Не удалось изменить отчёт: '+friendlyAuthError(e));}
}
async function editReportHelpers(id,current){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  const value=prompt('Укажите статики помощников через запятую. Оставьте поле пустым, если автор грузил один:',current||'');if(value===null)return;
  const helpers=[...new Set(value.split(',').map(x=>x.trim()).filter(Boolean))];
  if(helpers.some(x=>!/^[0-9]{1,12}$/.test(x)))return toast('Статики должны содержать только цифры.');
  try{
    if(sb){const {error}=await sb.rpc('edit_contract_loading',{p_report_id:id,p_helper_statics:helpers});if(error)throw error;await loadRemoteCalculatorState();}
    else{const rows=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]');const r=rows.find(x=>String(x.id)===String(id));if(!r)throw new Error('Отчёт не найден');r.helper_statics=helpers;localStorage.setItem('stone_family_local_reports',JSON.stringify(rows));const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]'),run=runs.find(x=>x.id===r.run_id);if(run?.status==='closed'){const completed=JSON.parse(localStorage.getItem(LOCAL_COMPLETIONS_KEY)||'[]');const i=completed.findIndex(x=>String(x.id)===String(run.id));if(i>=0)completed[i]=buildLocalCompletion(run,rows);localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(completed));}}
    cachedReports=await getReports();await renderWeeklyReports();await renderApprovals();refreshAll();await renderMyProfile();toast('Список помощников обновлён.');
  }catch(e){toast('Не удалось изменить помощников: '+friendlyAuthError(e));}
}
async function deleteReport(id){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  showConfirm('Удалить отчёт?','Запись будет удалена из истории и пересчитает прогресс контракта. Если контракт уже был закрыт, премиальный результат будет пересчитан.','Удалить',async()=>{
    try{
      if(sb){const report=cachedReports.find(x=>String(x.id)===String(id));const {error}=await sb.rpc('delete_contract_report',{p_report_id:id});if(error)throw error;if(report?.proof_path){const {error:storageError}=await sb.storage.from('report-proofs').remove([report.proof_path]);if(storageError)toast('Отчёт удалён, но файл скриншота не удалось удалить: '+storageError.message);}await loadRemoteCalculatorState();}
      else{
        const rows=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]'),r=rows.find(x=>String(x.id)===String(id));if(!r)throw new Error('Отчёт не найден');
        let remaining=rows.filter(x=>String(x.id)!==String(id));
        const runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]'),run=r.run_id&&runs.find(x=>String(x.id)===String(r.run_id));
        if(run){const completed=JSON.parse(localStorage.getItem(LOCAL_COMPLETIONS_KEY)||'[]').filter(x=>String(x.id)!==String(run.id));if(r.action==='activate'){remaining=remaining.filter(x=>String(x.run_id)!==String(run.id));run.status='cancelled';run.progress=0;run.closed_at=null;}else{run.progress=remaining.filter(x=>x.run_id===run.id&&x.status==='approved'&&x.action==='deliver').reduce((n,x)=>n+Number(x.quantity||0),0);if(run.progress>=run.norm){run.progress=run.norm;run.status='closed';run.closed_at=run.closed_at||new Date().toISOString();completed.push(buildLocalCompletion(run,remaining));}else{run.status='active';run.closed_at=null;}}localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(completed));localStorage.setItem(LOCAL_RUNS_KEY,JSON.stringify(runs));}
        localStorage.setItem('stone_family_local_reports',JSON.stringify(remaining));
      }
      await renderApprovals();await renderMyReports();await renderWeeklyReports();await renderMyProfile();refreshAll();toast('Отчёт удалён, данные пересчитаны.');
    }catch(e){toast('Не удалось удалить отчёт: '+friendlyAuthError(e));}
  });
}
async function reviewReport(id,status){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  let note='';
  if(status==='rejected'){note=prompt('Укажите обязательную причину отклонения:')||'';if(!note.trim())return toast('Для отклонения необходимо указать причину.');}
  try{
    if(sb){const {error}=await sb.rpc('review_report',{p_report_id:id,p_status:status,p_note:note});if(error)throw error;await loadRemoteCalculatorState();}
    else{
      const rows=JSON.parse(localStorage.getItem('stone_family_local_reports')||'[]'),r=rows.find(x=>x.id===id);if(!r)throw new Error('Отчёт не найден');
      processLocalReview(r,status,note,rows);
      if(r.action==='activate'&&status==='approved')toast('Активация принята. Контракт открыт.');
    }
    toast(status==='approved'?'Отчёт принят. Прогресс обновлён.':'Отчёт отклонён');await renderApprovals();await renderWeeklyReports();await renderMyReports();await renderMyProfile();await renderActiveContracts();await refreshContractStatus();
    if(typeof refreshAll==='function')refreshAll();
  }catch(e){toast('Не удалось изменить статус: '+e.message);}
}

async function renderMyProfile(){
  if(!currentProfile)return;
  const p=currentProfile;
  document.getElementById('me-name').textContent=p.display_name||'Участник';
  document.getElementById('me-static').textContent=p.game_static||'—';
  const rosterPerson=(state.participants||[]).find(x=>String(x.static)===String(p.game_static));
  const rankNumber=Number(rosterPerson?.rank??p.rank??1);document.getElementById('me-rank').textContent=`${rankNumber} · ${RANK_TITLES[rankNumber]||'Без названия'}`;
  const dop=document.getElementById('me-doprank');if(dop)dop.textContent=p.doprank||'—';
  const permissionRow=document.getElementById('me-permissions-row');if(permissionRow){permissionRow.style.display=['admin','deputy'].includes(p.role)?'block':'none';document.getElementById('me-role').textContent=p.is_super_admin?'Главный администратор':roleLabel(p.role);}
  document.getElementById('me-status').textContent=p.status||'Активен';
  const avatar=document.getElementById('me-avatar');if(avatar)avatar.style.display='none';
  await renderActiveContracts('profile-active-contracts');
  try{
    const rows=(await getReports()).filter(r=>r.user_id===p.id);
    const person=state.participants.find(x=>String(x.static)===String(p.game_static));
    const payout=person?calcParticipantEarnings(person).final:0;
    document.getElementById('me-week-money').textContent=Math.round(payout).toLocaleString('ru-RU')+' $';
    if(sb){
      const {data:summary,error:sumErr}=await sb.rpc('my_contract_payout_summary');
      if(sumErr)throw sumErr;
      document.getElementById('me-week-money').textContent=Math.round(Number(summary?.week||0)).toLocaleString('ru-RU')+' $';
      document.getElementById('me-lifetime-money').textContent=Math.round(Number(summary?.lifetime||0)).toLocaleString('ru-RU')+' $';
    }else{
      let lifetime=payout;
      (state.history||[]).forEach(h=>{lifetime+=calculateSnapshotPayout(h,p.game_static);});
      document.getElementById('me-lifetime-money').textContent=Math.round(lifetime).toLocaleString('ru-RU')+' $';
    }
  }catch(e){}
  // Управление ролями расположено в таблице участников.
}
async function renderRoleManagement(){
  // Роли и ранги теперь управляются прямо в таблице участников.
  const card=document.getElementById('role-management-card');if(card)card.style.display='none';
  const ranks=document.getElementById('custom-doprank-list');
  if(ranks)ranks.innerHTML=(state.customRanks||[]).map((x,i)=>`<div class="report-row flex-between"><b>${escapeHtml(x)}</b><button class="btn btn-danger" onclick="deleteCustomDoprank(${i})">Удалить</button></div>`).join('')||'<p class="empty">Пользовательских ролей пока нет</p>';
}
async function reloadRosterFromProfiles(){
  if(sb){
    const {data,error}=await sb.from('profiles').select('id,display_name,game_static,role,rank,doprank,status,is_super_admin').order('display_name');
    if(error)throw error;
    const registered=new Set((data||[]).map(x=>String(x.game_static)));
    state.participants=(state.participants||[]).filter(p=>['Твинк','ЧС'].includes(p.status)||registered.has(String(p.static))||p.manual);
    (data||[]).forEach(p=>{let row=state.participants.find(x=>String(x.static)===String(p.game_static));if(!row){row={name:p.display_name,static:p.game_static,bonus:0,reason:''};state.participants.push(row);}Object.assign(row,{user_id:p.id,account_role:p.role,is_super_admin:!!p.is_super_admin,name:p.display_name,rank:p.rank,status:p.status,doprank:p.doprank||''});});
    localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
  }else syncLocalProfilesToRoster();
  refreshAll();
}
async function changeUserRole(id,role){
  if(!currentProfile?.is_super_admin)return toast('Назначать администратора и заместителей может только главный администратор.');
  if(String(id)===String(currentProfile.id))return toast('Нельзя менять собственную роль.');
  if(!id)return toast('У этой записи нет связанного аккаунта.');
  try{
    if(sb){const {error}=await sb.rpc('set_member_role',{p_user_id:id,p_role:role});if(error)throw error;}
    else{const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}'),u=(raw.users||[]).find(x=>x.profile?.id===id);if(!u)throw new Error('Пользователь не найден');u.profile.role=role;localStorage.setItem(LOCAL_AUTH_KEY,JSON.stringify(raw));}
    await reloadRosterFromProfiles();toast('Роль аккаунта обновлена.');
  }catch(e){toast('Не удалось изменить роль: '+friendlyAuthError(e));}
}
async function changeUserRank(id,staticId,value){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  const rank=Number(value);if(!Number.isInteger(rank)||rank<1||rank>10)return toast('Ранг должен быть от 1 до 10');
  try{
    if(sb&&id){const {error}=await sb.rpc('set_member_rank',{p_static:staticId,p_rank:rank});if(error)throw error;}
    else{const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}'),u=(raw.users||[]).find(x=>String(x.profile?.game_static)===String(staticId));if(u)u.profile.rank=rank;localStorage.setItem(LOCAL_AUTH_KEY,JSON.stringify(raw));const person=state.participants.find(x=>String(x.static)===String(staticId));if(person)person.rank=rank;save();}
    await reloadRosterFromProfiles();toast('Основной ранг обновлён.');
  }catch(e){toast('Не удалось изменить ранг: '+friendlyAuthError(e));}
}
async function changeUserDoprank(id,staticId,doprank){
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  try{
    if(sb&&id){const {error}=await sb.rpc('set_member_doprank',{p_static:staticId,p_doprank:doprank});if(error)throw error;}
    else{const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}'),u=(raw.users||[]).find(x=>String(x.profile?.game_static)===String(staticId));if(u)u.profile.doprank=doprank;localStorage.setItem(LOCAL_AUTH_KEY,JSON.stringify(raw));const person=state.participants.find(x=>String(x.static)===String(staticId));if(person)person.doprank=doprank;save();}
    await reloadRosterFromProfiles();toast('Роль участника обновлена.');
  }catch(e){toast('Не удалось изменить роль: '+friendlyAuthError(e));}
}
function toggleRoleManager(){if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');const panel=document.getElementById('custom-doprank-management');panel?.classList.toggle('app-hidden');renderRoleManagement();}
function addCustomDoprank(){
  if(!['admin','deputy'].includes(currentProfile?.role))return;
  const input=document.getElementById('new-custom-doprank'),name=(input?.value||'').trim();
  if(!name)return toast('Введите название должности');
  if([...BASE_DOPRANKS,...(state.customRanks||[])].some(x=>x.toLowerCase()===name.toLowerCase()))return toast('Такая должность уже существует');
  state.customRanks=[...(state.customRanks||[]),name];if(input)input.value='';save();renderRoleManagement();renderParticipants();toast('Роль добавлена');
}
function deleteCustomDoprank(i){
  if(!['admin','deputy'].includes(currentProfile?.role))return;
  const name=state.customRanks?.[i];if(!name)return;
  showConfirm('Удалить должность?',`Должность «${name}» будет удалена из списка. Назначенные участникам значения нужно будет заменить.`,'Удалить',()=>{state.customRanks.splice(i,1);state.participants.forEach(p=>{if(p.doprank===name)p.doprank='';});save();renderRoleManagement();renderParticipants();});
}
async function loadRemoteCalculatorState(){
  const {data,error}=await sb.from('app_state').select('state').eq('id',1).maybeSingle();
  if(error){toast('Supabase: '+error.message);return;}
  if(data?.state){state=normalizeState(data.state);localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
  else if(currentProfile.role==='admin'){
    const {error:upErr}=await sb.rpc('save_calculator_state',{p_state:state});
    if(upErr)toast('Не удалось создать состояние калькулятора: '+upErr.message);
  }
  remoteStateLoaded=true;refreshAll();
}
let remoteSaveTimer=null;
async function saveRemoteCalculatorState(){
  if(!sb||!remoteStateLoaded||!['admin','deputy'].includes(currentProfile?.role))return;
  clearTimeout(remoteSaveTimer);
  remoteSaveTimer=setTimeout(async()=>{
    const {error}=await sb.rpc('save_calculator_state',{p_state:state});
    if(error)toast('Ошибка синхронизации: '+error.message);
  },650);
}
